const departmentService = require('../services/department.service');
const ApiResponse = require('../utils/ApiResponse');

/**
 * POST /api/departments
 */
const createDepartment = async (req, res, next) => {
  try {
    const department = await departmentService.createDepartment(req.body);
    ApiResponse.created(res, department, 'Department created successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/departments
 */
const getAllDepartments = async (req, res, next) => {
  try {
    const departments = await departmentService.getAllDepartments();
    ApiResponse.success(res, departments, 'Departments retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/departments/:id
 */
const getDepartmentById = async (req, res, next) => {
  try {
    const department = await departmentService.getDepartmentById(req.params.id);
    ApiResponse.success(res, department, 'Department retrieved');
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/departments/:id
 */
const updateDepartment = async (req, res, next) => {
  try {
    const department = await departmentService.updateDepartment(req.params.id, req.body);
    ApiResponse.success(res, department, 'Department updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/departments/:id
 */
const deleteDepartment = async (req, res, next) => {
  try {
    await departmentService.deleteDepartment(req.params.id);
    ApiResponse.success(res, null, 'Department deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/departments/:id/head
 */
const assignHead = async (req, res, next) => {
  try {
    const department = await departmentService.assignHead(req.params.id, req.body.userId);
    ApiResponse.success(res, department, 'Department head assigned successfully');
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createDepartment,
  getAllDepartments,
  getDepartmentById,
  updateDepartment,
  deleteDepartment,
  assignHead,
};
