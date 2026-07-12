const prisma = require('../config/db');
const ApiError = require('../utils/ApiError');
const generateAssetTag = require('../utils/generateAssetTag');
const { PAGINATION } = require('../config/constants');

/**
 * Register a new asset.
 * Auto-generates an asset tag and creates an initial history entry.
 */
const registerAsset = async (data, userId) => {
  const assetTag = await generateAssetTag();

  // Verify category exists
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) {
    throw ApiError.notFound('Category not found');
  }

  // Verify department if provided
  if (data.departmentId) {
    const department = await prisma.department.findUnique({ where: { id: data.departmentId } });
    if (!department) {
      throw ApiError.notFound('Department not found');
    }
  }

  const asset = await prisma.asset.create({
    data: {
      assetTag,
      name: data.name,
      serialNumber: data.serialNumber,
      purchaseDate: new Date(data.purchaseDate),
      purchaseCost: parseFloat(data.purchaseCost),
      condition: data.condition || 'NEW',
      location: data.location || null,
      status: data.status || 'AVAILABLE',
      warranty: data.warranty ? new Date(data.warranty) : null,
      vendor: data.vendor || null,
      description: data.description || null,
      image: data.image || null,
      categoryId: data.categoryId,
      departmentId: data.departmentId || null,
      assignedToId: data.assignedToId || null,
    },
    include: {
      category: { select: { id: true, name: true } },
      department: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });

  // Create initial history entry
  await prisma.assetHistory.create({
    data: {
      action: 'Registered',
      description: `Asset "${asset.name}" added to inventory`,
      assetId: asset.id,
      performedBy: userId || null,
    },
  });

  return transformAsset(asset);
};

/**
 * Get all assets with pagination, search, and filtering.
 */
const getAllAssets = async (query = {}) => {
  const page = parseInt(query.page) || PAGINATION.DEFAULT_PAGE;
  const limit = Math.min(parseInt(query.limit) || PAGINATION.DEFAULT_LIMIT, PAGINATION.MAX_LIMIT);
  const skip = (page - 1) * limit;

  const where = {};

  // Search across name, assetTag, serialNumber
  if (query.search) {
    where.OR = [
      { name: { contains: query.search, mode: 'insensitive' } },
      { assetTag: { contains: query.search, mode: 'insensitive' } },
      { serialNumber: { contains: query.search, mode: 'insensitive' } },
    ];
  }

  if (query.status) {
    where.status = query.status.toUpperCase();
  }

  if (query.categoryId) {
    where.categoryId = query.categoryId;
  }

  if (query.category) {
    where.category = { name: query.category };
  }

  if (query.departmentId) {
    where.departmentId = query.departmentId;
  }

  if (query.department) {
    where.department = { name: query.department };
  }

  if (query.condition) {
    where.condition = query.condition.toUpperCase();
  }

  // Sorting
  const sortField = query.sortBy || 'createdAt';
  const sortOrder = query.sortOrder || 'desc';
  const orderBy = { [sortField]: sortOrder };

  const [assets, total] = await Promise.all([
    prisma.asset.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: {
        category: { select: { id: true, name: true } },
        department: { select: { id: true, name: true } },
        assignedTo: { select: { id: true, name: true } },
      },
    }),
    prisma.asset.count({ where }),
  ]);

  return {
    assets: assets.map(transformAsset),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get asset details by ID, including history and relations.
 */
const getAssetById = async (id) => {
  const asset = await prisma.asset.findUnique({
    where: { id },
    include: {
      category: { select: { id: true, name: true } },
      department: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true, email: true } },
      history: {
        orderBy: { createdAt: 'desc' },
        take: 20,
        include: {
          user: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }

  return transformAssetDetail(asset);
};

/**
 * Update an asset by ID.
 */
const updateAsset = async (id, data, userId) => {
  const asset = await prisma.asset.findUnique({ where: { id } });
  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }

  // Check serial number uniqueness if changing
  if (data.serialNumber && data.serialNumber !== asset.serialNumber) {
    const existing = await prisma.asset.findUnique({
      where: { serialNumber: data.serialNumber },
    });
    if (existing) {
      throw ApiError.conflict('An asset with this serial number already exists');
    }
  }

  const updateData = {};
  if (data.name !== undefined) updateData.name = data.name;
  if (data.serialNumber !== undefined) updateData.serialNumber = data.serialNumber;
  if (data.purchaseDate !== undefined) updateData.purchaseDate = new Date(data.purchaseDate);
  if (data.purchaseCost !== undefined) updateData.purchaseCost = parseFloat(data.purchaseCost);
  if (data.condition !== undefined) updateData.condition = data.condition;
  if (data.location !== undefined) updateData.location = data.location;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.warranty !== undefined) updateData.warranty = data.warranty ? new Date(data.warranty) : null;
  if (data.vendor !== undefined) updateData.vendor = data.vendor;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.image !== undefined) updateData.image = data.image;
  if (data.categoryId !== undefined) updateData.categoryId = data.categoryId;
  if (data.departmentId !== undefined) updateData.departmentId = data.departmentId || null;
  if (data.assignedToId !== undefined) updateData.assignedToId = data.assignedToId || null;

  const updated = await prisma.asset.update({
    where: { id },
    data: updateData,
    include: {
      category: { select: { id: true, name: true } },
      department: { select: { id: true, name: true } },
      assignedTo: { select: { id: true, name: true } },
    },
  });

  // Log the update in history
  await prisma.assetHistory.create({
    data: {
      action: 'Updated',
      description: `Asset details updated`,
      assetId: id,
      performedBy: userId || null,
    },
  });

  return transformAsset(updated);
};

/**
 * Delete an asset by ID.
 */
const deleteAsset = async (id) => {
  const asset = await prisma.asset.findUnique({ where: { id } });
  if (!asset) {
    throw ApiError.notFound('Asset not found');
  }

  // AssetHistory has onDelete: Cascade, so it will be deleted automatically
  await prisma.asset.delete({ where: { id } });
  return { id };
};

/**
 * Transform asset for list view (matches frontend's expected shape).
 */
function transformAsset(asset) {
  return {
    id: asset.assetTag,
    _id: asset.id,
    assetTag: asset.assetTag,
    name: asset.name,
    serialNumber: asset.serialNumber,
    category: asset.category?.name || null,
    categoryId: asset.categoryId,
    department: asset.department?.name || null,
    departmentId: asset.departmentId,
    assignedTo: asset.assignedTo?.name || null,
    assignedToId: asset.assignedToId,
    status: asset.status.toLowerCase(),
    purchaseDate: asset.purchaseDate,
    value: asset.purchaseCost,
    purchaseCost: asset.purchaseCost,
    condition: asset.condition.charAt(0) + asset.condition.slice(1).toLowerCase(),
    location: asset.location,
    warranty: asset.warranty,
    vendor: asset.vendor,
    description: asset.description,
    image: asset.image,
    createdAt: asset.createdAt,
  };
}

/**
 * Transform asset for detail view (includes history and relations).
 */
function transformAssetDetail(asset) {
  const base = transformAsset(asset);
  return {
    ...base,
    assignedToDetail: asset.assignedTo || null,
    history: (asset.history || []).map((h) => ({
      id: h.id,
      action: h.action,
      description: h.description,
      date: h.createdAt,
      user: h.user?.name || 'System',
      type: h.action.toLowerCase().includes('alloc')
        ? 'allocation'
        : h.action.toLowerCase().includes('maint')
        ? 'maintenance'
        : h.action.toLowerCase().includes('register')
        ? 'registered'
        : 'update',
    })),
  };
}

module.exports = {
  registerAsset,
  getAllAssets,
  getAssetById,
  updateAsset,
  deleteAsset,
};
