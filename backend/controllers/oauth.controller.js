const axios = require('axios');
const prisma = require('../config/db');
const { generateToken } = require('../services/auth.service'); // Need to check if this is exported, if not I will use jwt.sign directly or update auth.service
const jwt = require('jsonwebtoken');

// OAuth Config
const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const GOOGLE_CALLBACK_URL = process.env.GOOGLE_CALLBACK_URL || 'http://localhost:5000/api/auth/google/callback';

const GITHUB_CLIENT_ID = process.env.GITHUB_CLIENT_ID;
const GITHUB_CLIENT_SECRET = process.env.GITHUB_CLIENT_SECRET;
const GITHUB_CALLBACK_URL = process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback';

/**
 * Helper to generate JWT Token
 */
const signToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

/**
 * Handle OAuth login or registration
 */
const handleOAuthUser = async (email, name, providerId, providerType) => {
  let user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    // If user exists but doesn't have provider ID, link it
    if (providerType === 'google' && !user.googleId) {
      user = await prisma.user.update({ where: { email }, data: { googleId: providerId } });
    } else if (providerType === 'github' && !user.githubId) {
      user = await prisma.user.update({ where: { email }, data: { githubId: providerId } });
    }
  } else {
    // Create new user
    user = await prisma.user.create({
      data: {
        email,
        name,
        role: 'EMPLOYEE',
        status: 'ACTIVE',
        googleId: providerType === 'google' ? providerId : null,
        githubId: providerType === 'github' ? providerId : null,
      },
    });
  }

  const token = signToken(user.id, user.role);
  return { user, token };
};

// ─────────────────────────── GOOGLE OAUTH ───────────────────────────

const googleLogin = (req, res) => {
  const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${GOOGLE_CALLBACK_URL}&response_type=code&scope=profile email`;
  res.redirect(url);
};

const googleCallback = async (req, res) => {
  const { code } = req.query;
  try {
    const tokenResponse = await axios.post('https://oauth2.googleapis.com/token', {
      client_id: GOOGLE_CLIENT_ID,
      client_secret: GOOGLE_CLIENT_SECRET,
      code,
      redirect_uri: GOOGLE_CALLBACK_URL,
      grant_type: 'authorization_code',
    });

    const { access_token } = tokenResponse.data;

    const userResponse = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const { id, email, name } = userResponse.data;
    const { token } = await handleOAuthUser(email, name, id, 'google');

    // In a real app, redirect to frontend with token in URL or cookie
    const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/success?token=${token}`);
  } catch (error) {
    console.error('Google OAuth Error:', error.response?.data || error.message);
    const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/error`);
  }
};

// ─────────────────────────── GITHUB OAUTH ───────────────────────────

const githubLogin = (req, res) => {
  const url = `https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&redirect_uri=${GITHUB_CALLBACK_URL}&scope=user:email`;
  res.redirect(url);
};

const githubCallback = async (req, res) => {
  const { code } = req.query;
  try {
    const tokenResponse = await axios.post(
      'https://github.com/login/oauth/access_token',
      {
        client_id: GITHUB_CLIENT_ID,
        client_secret: GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: GITHUB_CALLBACK_URL,
      },
      { headers: { Accept: 'application/json' } }
    );

    const { access_token } = tokenResponse.data;

    const userResponse = await axios.get('https://api.github.com/user', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const emailsResponse = await axios.get('https://api.github.com/user/emails', {
      headers: { Authorization: `Bearer ${access_token}` },
    });

    const primaryEmailObj = emailsResponse.data.find(e => e.primary) || emailsResponse.data[0];
    const email = primaryEmailObj.email;
    const id = String(userResponse.data.id);
    const name = userResponse.data.name || userResponse.data.login;

    const { token } = await handleOAuthUser(email, name, id, 'github');

    const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/success?token=${token}`);
  } catch (error) {
    console.error('GitHub OAuth Error:', error.response?.data || error.message);
    const frontendUrl = process.env.CORS_ORIGIN || 'http://localhost:3000';
    res.redirect(`${frontendUrl}/auth/error`);
  }
};

module.exports = {
  googleLogin,
  googleCallback,
  githubLogin,
  githubCallback,
};
