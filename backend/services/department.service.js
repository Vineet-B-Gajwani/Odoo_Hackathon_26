const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Create a new department.
 */
const createDepartment = async (data) => {
  const existing = await prisma.department.findUnique({ where: { name: data.name } });
  if (existing) {
    throw ApiError.conflict('A department with this name already exists');
  }

  const department = await prisma.department.create({
    data: {
      name: data.name,
      headId: data.headId || null,
      budget: parseFloat(data.budget) || 0,
      color: data.color || '#2563EB',
      status: data.status || 'ACTIVE',
    },
    include: {
      head: { select: { id: true, name: true } },
    },
  });

  return transformDepartment(department);
};

/**
 * Get all departments with computed counts.
 */
const getAllDepartments = async () => {
  const departments = await prisma.department.findMany({
    orderBy: { name: 'asc' },
    include: {
      head: { select: { id: true, name: true } },
      _count: {
        select: {
          users: true,
          assets: true,
        },
      },
    },
  });

  return departments.map(transformDepartment);
};

/**
 * Get a single department by ID with details.
 */
const getDepartmentById = async (id) => {
  const department = await prisma.department.findUnique({
    where: { id },
    include: {
      head: { select: { id: true, name: true, email: true } },
      _count: {
        select: {
          users: true,
          assets: true,
        },
      },
      users: {
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
        },
        take: 20,
      },
    },
  });

  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  return transformDepartment(department);
};

/**
 * Update a department by ID.
 */
const updateDepartment = async (id, data) => {
  const department = await prisma.department.findUnique({ where: { id } });
  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  // Check name uniqueness if changing
  if (data.name && data.name !== department.name) {
    const existing = await prisma.department.findUnique({ where: { name: data.name } });
    if (existing) {
      throw ApiError.conflict('A department with this name already exists');
    }
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.budget !== undefined) updateData.budget = parseFloat(data.budget);
  if (data.color !== undefined) updateData.color = data.color;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.headId !== undefined) updateData.headId = data.headId || null;

  const updated = await prisma.department.update({
    where: { id },
    data: updateData,
    include: {
      head: { select: { id: true, name: true } },
      _count: { select: { users: true, assets: true } },
    },
  });

  return transformDepartment(updated);
};

/**
 * Delete a department by ID.
 */
const deleteDepartment = async (id) => {
  const department = await prisma.department.findUnique({
    where: { id },
    include: { _count: { select: { users: true, assets: true } } },
  });

  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  if (department._count.users > 0 || department._count.assets > 0) {
    throw ApiError.badRequest(
      'Cannot delete department with assigned users or assets. Reassign them first.'
    );
  }

  await prisma.department.delete({ where: { id } });
  return { id };
};

/**
 * Assign a department head.
 */
const assignHead = async (departmentId, userId) => {
  const department = await prisma.department.findUnique({ where: { id: departmentId } });
  if (!department) {
    throw ApiError.notFound('Department not found');
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  const updated = await prisma.department.update({
    where: { id: departmentId },
    data: { headId: userId },
    include: {
      head: { select: { id: true, name: true } },
      _count: { select: { users: true, assets: true } },
    },
  });

  return transformDepartment(updated);
};

/**
 * Transform a Prisma department into the frontend-expected shape.
 */
function transformDepartment(dept) {
  return {
    id: dept.id,
    name: dept.name,
    head: dept.head?.name || null,
    headId: dept.headId,
    employeeCount: dept._count?.users || 0,
    assetCount: dept._count?.assets || 0,
    budget: dept.budget,
    color: dept.color,
    status: dept.status,
    users: dept.users || undefined,
    createdAt: dept.createdAt,
  };
}

module.exports = {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  assignHead,
};
