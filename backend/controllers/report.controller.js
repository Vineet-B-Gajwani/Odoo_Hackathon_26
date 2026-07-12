const prisma = require('../config/db');
const ApiResponse = require('../utils/ApiResponse');
const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');

// Helper to apply filters
const applyFilters = (where, query) => {
  if (query.department) where.departmentId = query.department;
  if (query.category) where.categoryId = query.category;
  if (query.status) where.status = query.status;
  if (query.startDate && query.endDate) {
    where.createdAt = {
      gte: new Date(query.startDate),
      lte: new Date(query.endDate)
    };
  }
};

/**
 * GET /api/reports/utilization
 */
const getAssetUtilizationReport = async (req, res, next) => {
  try {
    const where = {};
    applyFilters(where, req.query);

    const assets = await prisma.asset.findMany({
      where,
      include: {
        category: { select: { name: true } },
        department: { select: { name: true } }
      }
    });

    const reportData = assets.map(a => ({
      assetTag: a.assetTag,
      name: a.name,
      status: a.status,
      category: a.category?.name || 'N/A',
      department: a.department?.name || 'N/A',
      purchaseCost: a.purchaseCost,
      condition: a.condition
    }));

    ApiResponse.success(res, reportData, 'Asset Utilization Report');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/department
 */
const getDepartmentSummaryReport = async (req, res, next) => {
  try {
    const departments = await prisma.department.findMany({
      include: {
        head: { select: { name: true } },
        _count: { select: { assets: true, users: true } }
      }
    });

    const reportData = departments.map(d => ({
      name: d.name,
      head: d.head?.name || 'N/A',
      budget: d.budget,
      totalAssets: d._count.assets,
      totalUsers: d._count.users
    }));

    ApiResponse.success(res, reportData, 'Department Summary Report');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/maintenance
 */
const getMaintenanceSummaryReport = async (req, res, next) => {
  try {
    const where = {};
    if (req.query.status) where.status = req.query.status;
    if (req.query.startDate && req.query.endDate) {
      where.createdAt = {
        gte: new Date(req.query.startDate),
        lte: new Date(req.query.endDate)
      };
    }

    const maintenance = await prisma.maintenance.findMany({
      where,
      include: {
        asset: { select: { name: true, assetTag: true } },
        technician: { select: { name: true } }
      }
    });

    const reportData = maintenance.map(m => ({
      assetName: m.asset?.name,
      assetTag: m.asset?.assetTag,
      status: m.status,
      priority: m.priority,
      technician: m.technician?.name || 'Unassigned',
      estimatedCost: m.estimatedCost,
      actualCost: m.actualCost,
      createdAt: m.createdAt
    }));

    ApiResponse.success(res, reportData, 'Maintenance Summary Report');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/booking
 */
const getBookingSummaryReport = async (req, res, next) => {
  try {
    const bookings = await prisma.booking.findMany({
      include: {
        asset: { select: { name: true, assetTag: true } },
        bookedBy: { select: { name: true } }
      }
    });

    const reportData = bookings.map(b => ({
      assetName: b.asset?.name,
      assetTag: b.asset?.assetTag,
      bookedBy: b.bookedBy?.name,
      startDate: b.startDate,
      endDate: b.endDate,
      status: b.status,
      purpose: b.purpose
    }));

    ApiResponse.success(res, reportData, 'Booking Summary Report');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/audit
 */
const getAuditSummaryReport = async (req, res, next) => {
  try {
    const audits = await prisma.audit.findMany({
      include: {
        assignedAuditor: { select: { name: true } },
        _count: { select: { items: true } }
      }
    });

    const reportData = audits.map(a => ({
      cycleName: a.cycleName,
      status: a.status,
      startDate: a.startDate,
      endDate: a.endDate,
      auditor: a.assignedAuditor?.name,
      totalItems: a._count.items
    }));

    ApiResponse.success(res, reportData, 'Audit Summary Report');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/export/csv
 */
const exportCsv = async (req, res, next) => {
  try {
    const { type } = req.query; // type can be 'utilization', 'department', etc.
    let data = [];
    
    if (type === 'utilization') {
      const assets = await prisma.asset.findMany({ include: { category: true, department: true } });
      data = assets.map(a => ({ Tag: a.assetTag, Name: a.name, Status: a.status, Category: a.category?.name, Dept: a.department?.name }));
    } else {
      // Default fallback
      data = [{ message: 'No valid type provided for export' }];
    }

    const json2csvParser = new Parser();
    const csv = json2csvParser.parse(data);

    res.header('Content-Type', 'text/csv');
    res.attachment(`${type || 'report'}.csv`);
    return res.send(csv);
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/reports/export/pdf
 */
const exportPdf = async (req, res, next) => {
  try {
    const { type } = req.query;
    
    const doc = new PDFDocument();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=${type || 'report'}.pdf`);
    
    doc.pipe(res);
    
    doc.fontSize(20).text(`${type ? type.toUpperCase() : 'General'} Report`, { align: 'center' });
    doc.moveDown();
    
    if (type === 'utilization') {
      const assets = await prisma.asset.findMany({ include: { category: true, department: true } });
      assets.forEach(a => {
        doc.fontSize(12).text(`Tag: ${a.assetTag} | Name: ${a.name} | Status: ${a.status}`);
      });
    } else {
      doc.fontSize(12).text('Report data placeholder.');
    }
    
    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAssetUtilizationReport,
  getDepartmentSummaryReport,
  getMaintenanceSummaryReport,
  getBookingSummaryReport,
  getAuditSummaryReport,
  exportCsv,
  exportPdf
};
