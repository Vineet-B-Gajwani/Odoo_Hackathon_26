const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Register a new user
 * Hashes password and creates a new user.
 */
const register = async (data) => {
  const existingUser = await prisma.user.findUnique({ where: { email: data.email } });
  if (existingUser) {
    throw ApiError.conflict('Email already in use');
  }

  const hashedPassword = await hashPassword(data.password);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role || 'EMPLOYEE',
      status: 'ACTIVE',
      departmentId: data.departmentId || null,
      phone: data.phone || null,
    },
  });

  const token = jwt.sign(
    { userId: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  const { password: _, ...userWithoutPassword } = user;
  return { token, user: userWithoutPassword };
};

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

module.exports = { register, login, getProfile, hashPassword };
