const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const { hashPassword } = require('./auth.service');
const { PAGINATION } = require('../config/constants');

/**
 * Create a new user (employee).
 */
const createUser = async (data) => {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    throw ApiError.conflict('A user with this email already exists');
  }

  const hashedPassword = await hashPassword(data.password);

  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password: hashedPassword,
      role: data.role || 'EMPLOYEE',
      status: data.status || 'ACTIVE',
      phone: data.phone || null,
      avatar: data.avatar || null,
      joinDate: data.joinDate ? new Date(data.joinDate) : new Date(),
      departmentId: data.departmentId || null,
    },
    include: {
      department: { select: { id: true, name: true } },
    },
  });

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Get all users with pagination, search, and filters.
 */
const getAllUsers = async (query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = {};

  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { email: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  if (query.department) {
    where.department = { name: query.department };
  }

  if (query.departmentId) {
    where.departmentId = query.departmentId;
  }

  if (query.role) {
    where.role = query.role;
  }

  if (query.status) {
    where.status = query.status;
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        phone: true,
        avatar: true,
        joinDate: true,
        departmentId: true,
        department: { select: { id: true, name: true } },
        _count: { select: { assignedAssets: true } },
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  // Transform to match frontend expected shape
  const transformed = users.map((user) => ({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status.toLowerCase(),
    phone: user.phone,
    avatar: user.avatar,
    joinDate: user.joinDate,
    department: user.department?.name || null,
    departmentId: user.departmentId,
    assetsAssigned: user._count.assignedAssets,
  }));

  return {
    users: transformed,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get a single user by ID.
 */
const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      department: { select: { id: true, name: true } },
      assignedAssets: {
        select: {
          id: true,
          assetTag: true,
          name: true,
          status: true,
        },
      },
    },
  });

  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const { password: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Update a user by ID.
 */
const updateUser = async (id, data) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // If email is being changed, check for conflicts
  if (data.email && data.email !== user.email) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw ApiError.conflict('A user with this email already exists');
    }
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.email !== undefined) updateData.email = data.email;
  if (data.role !== undefined) updateData.role = data.role;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.phone !== undefined) updateData.phone = data.phone;
  if (data.avatar !== undefined) updateData.avatar = data.avatar;
  if (data.departmentId !== undefined) updateData.departmentId = data.departmentId || null;
  if (data.joinDate !== undefined) updateData.joinDate = new Date(data.joinDate);

  // Hash password if being updated
  if (data.password) {
    updateData.password = await hashPassword(data.password);
  }

  const updated = await prisma.user.update({
    where: { id },
    data: updateData,
    include: {
      department: { select: { id: true, name: true } },
    },
  });

  const { password: _, ...userWithoutPassword } = updated;
  return userWithoutPassword;
};

/**
 * Delete a user by ID.
 */
const deleteUser = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  // Unassign assets before deleting
  await prisma.asset.updateMany({
    where: { assignedToId: id },
    data: { assignedToId: null, status: 'AVAILABLE' },
  });

  // Remove as department head
  await prisma.department.updateMany({
    where: { headId: id },
    data: { headId: null },
  });

  await prisma.user.delete({ where: { id } });
  return { id };
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
