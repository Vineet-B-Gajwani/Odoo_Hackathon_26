const prisma = require('../config/db');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/audits
 */
const createAudit = async (req, res, next) => {
  try {
    const { cycleName, startDate, endDate, assignedAuditorId, assetIds } = req.body;

    const audit = await prisma.audit.create({
      data: {
        cycleName,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        assignedAuditorId
      }
    });

    if (assetIds && assetIds.length > 0) {
      const items = assetIds.map(assetId => ({
        auditId: audit.id,
        assetId,
        status: 'MISSING' // Default status before verification
      }));
      await prisma.auditItem.createMany({ data: items });
    }

    // Create Notification for the assigned auditor
    await prisma.notification.create({
      data: {
        userId: assignedAuditorId,
        type: 'AUDIT',
        title: 'New Audit Assigned',
        message: `You have been assigned to audit cycle: ${cycleName}`
      }
    });

    ApiResponse.created(res, audit, 'Audit cycle created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/audits
 */
const getAudits = async (req, res, next) => {
  try {
    const audits = await prisma.audit.findMany({
      include: {
        assignedAuditor: { select: { name: true } },
        _count: { select: { items: true } }
      }
    });
    ApiResponse.success(res, audits, 'Audits retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/audits/:id
 */
const getAuditDetails = async (req, res, next) => {
  try {
    const audit = await prisma.audit.findUnique({
      where: { id: req.params.id },
      include: {
        assignedAuditor: { select: { name: true, email: true } },
        items: {
          include: {
            asset: { select: { name: true, assetTag: true, location: true } }
          }
        }
      }
    });

    if (!audit) {
      return ApiResponse.error(res, 'Audit not found', 404);
    }

    ApiResponse.success(res, audit, 'Audit details retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/audits/:id/verify
 */
const verifyAsset = async (req, res, next) => {
  try {
    const { id: auditId } = req.params;
    const { assetId, status, actualLocation, notes } = req.body;

    // status can be VERIFIED, MISSING, LOST
    let item = await prisma.auditItem.findFirst({
      where: { auditId, assetId }
    });

    if (!item) {
      // If asset wasn't initially part of audit, add it
      item = await prisma.auditItem.create({
        data: {
          auditId,
          assetId,
          status,
          actualLocation,
          notes
        }
      });
    } else {
      item = await prisma.auditItem.update({
        where: { id: item.id },
        data: { status, actualLocation, notes }
      });
    }

    // Business Logic: If status is LOST, update Asset status
    if (status === 'LOST') {
      await prisma.asset.update({
        where: { id: assetId },
        data: { status: 'RETIRED' } // Or add LOST to AssetStatus enum in future, using RETIRED for now
      });
    }

    ApiResponse.success(res, item, 'Asset verified successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/audits/:id/close
 */
const closeAudit = async (req, res, next) => {
  try {
    const { id } = req.params;

    const items = await prisma.auditItem.findMany({
      where: { auditId: id },
      include: { asset: { select: { name: true, assetTag: true } } }
    });

    const discrepancyReport = {
      totalItems: items.length,
      verified: items.filter(i => i.status === 'VERIFIED').length,
      missing: items.filter(i => i.status === 'MISSING').length,
      lost: items.filter(i => i.status === 'LOST').length,
      lostAssets: items.filter(i => i.status === 'LOST').map(i => i.asset.assetTag)
    };

    const audit = await prisma.audit.update({
      where: { id },
      data: {
        status: 'CLOSED',
        endDate: new Date(),
        discrepancyReport
      }
    });

    ApiResponse.success(res, audit, 'Audit closed and discrepancy report generated');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createAudit,
  getAudits,
  getAuditDetails,
  verifyAsset,
  closeAudit
};
