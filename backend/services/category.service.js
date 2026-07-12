const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');

/**
 * Create a new asset category.
 */
const createCategory = async (data) => {
  const existing = await prisma.category.findUnique({ where: { name: data.name } });
  if (existing) {
    throw ApiError.conflict('A category with this name already exists');
  }

  const category = await prisma.category.create({
    data: {
      name: data.name,
      description: data.description || null,
      icon: data.icon || 'Package',
      color: data.color || '#2563EB',
    },
  });

  return transformCategory(category, 0);
};

/**
 * Get all categories with asset counts.
 */
const getAllCategories = async () => {
  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    include: {
      _count: { select: { assets: true } },
    },
  });

  return categories.map((cat) => transformCategory(cat, cat._count.assets));
};

/**
 * Get a single category by ID.
 */
const getCategoryById = async (id) => {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      _count: { select: { assets: true } },
      assets: {
        select: {
          id: true,
          assetTag: true,
          name: true,
          status: true,
        },
        take: 20,
      },
    },
  });

  if (!category) {
    throw ApiError.notFound('Category not found');
  }

  return transformCategory(category, category._count.assets);
};

/**
 * Update a category by ID.
 */
const updateCategory = async (id, data) => {
  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) {
    throw ApiError.notFound('Category not found');
  }

  if (data.name && data.name !== category.name) {
    const existing = await prisma.category.findUnique({ where: { name: data.name } });
    if (existing) {
      throw ApiError.conflict('A category with this name already exists');
    }
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.icon !== undefined) updateData.icon = data.icon;
  if (data.color !== undefined) updateData.color = data.color;

  const updated = await prisma.category.update({
    where: { id },
    data: updateData,
    include: { _count: { select: { assets: true } } },
  });

  return transformCategory(updated, updated._count.assets);
};

/**
 * Delete a category by ID.
 */
const deleteCategory = async (id) => {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { assets: true } } },
  });

  if (!category) {
    throw ApiError.notFound('Category not found');
  }

  if (category._count.assets > 0) {
    throw ApiError.badRequest(
      'Cannot delete category with assigned assets. Reassign them first.'
    );
  }

  await prisma.category.delete({ where: { id } });
  return { id };
};

/**
 * Transform a Prisma category into the frontend-expected shape.
 */
function transformCategory(cat, count) {
  return {
    id: cat.id,
    name: cat.name,
    description: cat.description,
    icon: cat.icon,
    color: cat.color,
    count,
    assets: cat.assets || undefined,
    createdAt: cat.createdAt,
  };
}

module.exports = {
  createCategory,
  getAllCategories,
  getCategoryById,
  updateCategory,
  deleteCategory,
};
