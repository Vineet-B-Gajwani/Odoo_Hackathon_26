const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Authenticate a user with email and password.
 * Returns a JWT token and user profile on success.
 */
const login = async (email, password) => {
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      department: { select: { id: true, name: true } },
    },
  });

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (user.status === 'INACTIVE') {
    throw ApiError.unauthorized('Account is deactivated. Contact your administrator.');
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  // Strip password from response
  const { password: _, ...userWithoutPassword } = user;

  return { token, user: userWithoutPassword };
};

/**
 * Get the currently authenticated user's profile.
 */
const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      department: { select: { id: true, name: true } },
    },
  });

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Hash a plaintext password.
 */
const hashPassword = async (password) => {
  return bcrypt.hash(password, 12);
};

module.exports = { login, getProfile, hashPassword };
