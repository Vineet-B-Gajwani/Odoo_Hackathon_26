const authService = require('../services/auth.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/auth/register
 * Register a new user.
 */
const register = async (req, res, next) => {
  try {
    const result = await authService.register(req.body);
    ApiResponse.created(res, result, 'User registered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate user and return JWT token.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    ApiResponse.success(res, result, 'Login successful');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Get currently authenticated user's profile.
 */
const getMe = async (req, res, next) => {
  try {
    const user = await authService.getProfile(req.user.id);
    ApiResponse.success(res, user, 'Profile retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/logout
 * Logout the user.
 */
const logout = async (req, res, next) => {
  try {
    // In a stateless JWT setup, the client simply discards the token.
    // If we wanted to blacklist tokens, we'd add it to a Redis cache or DB here.
    ApiResponse.success(res, null, 'Logged out successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = { register, login, getMe, logout };
