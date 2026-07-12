# AssetFlow API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

### Roles
| Role | Value |
|------|-------|
| Admin | `ADMIN` |
| Asset Manager | `ASSET_MANAGER` |
| Department Head | `DEPARTMENT_HEAD` |
| Employee | `EMPLOYEE` |

---

## Health Check

### `GET /api/health`
Returns API status. No authentication required.

**Response:**
```json
{ "success": true, "message": "AssetFlow API is running", "timestamp": "2024-08-12T10:00:00.000Z" }
```

---

## Auth

### `POST /api/auth/login`
Authenticate and receive a JWT token.

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `email` | string | ✓ | Valid email |
| `password` | string | ✓ | Min 6 chars |

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOi...",
    "user": { "id": "...", "name": "James Anderson", "email": "admin@assetflow.com", "role": "ADMIN", "department": { "id": "...", "name": "Operations" } }
  }
}
```

### `GET /api/auth/me`
Get the currently authenticated user's profile.

**Auth:** Required  
**Response:** User object (same shape as login response user)

---

## Users

### `GET /api/users`
List all users with pagination and filtering.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`, `DEPARTMENT_HEAD`

| Query Param | Type | Description |
|------------|------|-------------|
| `page` | number | Page number (default: 1) |
| `limit` | number | Items per page (default: 10, max: 100) |
| `search` | string | Search by name or email |
| `department` | string | Filter by department name |
| `departmentId` | string | Filter by department ID |
| `role` | string | Filter by role |
| `status` | string | Filter by status |

### `GET /api/users/:id`
Get a single user by ID.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`, `DEPARTMENT_HEAD`

### `POST /api/users`
Create a new user.

**Auth:** Required — `ADMIN`

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | ✓ | Non-empty |
| `email` | string | ✓ | Valid email, unique |
| `password` | string | ✓ | Min 6 chars |
| `role` | string | ✗ | One of: ADMIN, ASSET_MANAGER, DEPARTMENT_HEAD, EMPLOYEE |
| `status` | string | ✗ | ACTIVE or INACTIVE |
| `phone` | string | ✗ | |
| `departmentId` | string | ✗ | Valid MongoDB ObjectId |
| `joinDate` | string | ✗ | ISO 8601 date |

### `PUT /api/users/:id`
Update a user.

**Auth:** Required — `ADMIN`

### `DELETE /api/users/:id`
Delete a user. Unassigns their assets and removes them as department head.

**Auth:** Required — `ADMIN`

---

## Departments

### `GET /api/departments`
List all departments with computed employee and asset counts.

**Auth:** Required

### `GET /api/departments/:id`
Get department details including users list.

**Auth:** Required

### `POST /api/departments`
Create a new department.

**Auth:** Required — `ADMIN`

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| `name` | string | ✓ | Non-empty, unique |
| `budget` | number | ✗ | >= 0 |
| `color` | string | ✗ | Hex color (e.g., #2563EB) |
| `headId` | string | ✗ | Valid MongoDB ObjectId |

### `PUT /api/departments/:id`
Update a department.

**Auth:** Required — `ADMIN`

### `DELETE /api/departments/:id`
Delete a department. Fails if department has users or assets.

**Auth:** Required — `ADMIN`

### `PATCH /api/departments/:id/head`
Assign a department head.

**Auth:** Required — `ADMIN`

| Field | Type | Required |
|-------|------|----------|
| `userId` | string | ✓ |

---

## Categories

### `GET /api/categories`
List all categories with asset counts.

**Auth:** Required

### `GET /api/categories/:id`
Get category details.

**Auth:** Required

### `POST /api/categories`
Create a new category.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`

| Field | Type | Required |
|-------|------|----------|
| `name` | string | ✓ |
| `description` | string | ✗ |
| `icon` | string | ✗ |
| `color` | string | ✗ |

### `PUT /api/categories/:id`
Update a category.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`

### `DELETE /api/categories/:id`
Delete a category. Fails if category has assets.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`

---

## Assets

### `GET /api/assets`
List all assets with pagination, search, and filtering.

**Auth:** Required

| Query Param | Type | Description |
|------------|------|-------------|
| `page` | number | Page number |
| `limit` | number | Items per page |
| `search` | string | Search name, asset tag, serial number |
| `status` | string | AVAILABLE, ALLOCATED, MAINTENANCE, RETIRED |
| `categoryId` | string | Filter by category ID |
| `category` | string | Filter by category name |
| `departmentId` | string | Filter by department ID |
| `department` | string | Filter by department name |
| `condition` | string | Filter by condition |
| `sortBy` | string | Sort field (default: createdAt) |
| `sortOrder` | string | asc or desc |

### `GET /api/assets/:id`
Get full asset details including history timeline.

**Auth:** Required

### `POST /api/assets`
Register a new asset. Supports multipart/form-data for image upload.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | ✓ | |
| `serialNumber` | string | ✓ | Must be unique |
| `purchaseDate` | string | ✓ | ISO 8601 date |
| `purchaseCost` | number | ✓ | >= 0 |
| `categoryId` | string | ✓ | Valid category ID |
| `condition` | string | ✗ | NEW, EXCELLENT, GOOD, FAIR, POOR |
| `status` | string | ✗ | Defaults to AVAILABLE |
| `location` | string | ✗ | |
| `departmentId` | string | ✗ | |
| `assignedToId` | string | ✗ | |
| `warranty` | string | ✗ | ISO 8601 date |
| `vendor` | string | ✗ | |
| `description` | string | ✗ | |
| `image` | file | ✗ | Image file (JPEG, PNG, WebP, GIF). Max 5MB |

**Note:** Asset tag is auto-generated (AST-001, AST-002, etc.)

### `PUT /api/assets/:id`
Update an asset.

**Auth:** Required — `ADMIN`, `ASSET_MANAGER`

### `DELETE /api/assets/:id`
Delete an asset and all its history.

**Auth:** Required — `ADMIN`

---

## File Upload

### `POST /api/upload`
Upload a single image file.

**Auth:** Required  
**Content-Type:** `multipart/form-data`

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `file` | file | ✓ | Image file. Max 5MB |

**Response:**
```json
{
  "success": true,
  "data": {
    "filename": "file-1723456789-123456789.jpg",
    "originalName": "photo.jpg",
    "mimetype": "image/jpeg",
    "size": 245678,
    "url": "/uploads/file-1723456789-123456789.jpg"
  }
}
```

---

## Dashboard

### `GET /api/dashboard/stats`
Get real-time dashboard statistics.

**Auth:** Required

**Response includes:**
- `stats` — Array of stat cards (total assets, available, allocated, maintenance, employees, departments)
- `assetDistributionData` — Assets grouped by category (for pie chart)
- `assetsByDepartmentData` — Assets grouped by department (for bar chart)
- `activityTimeline` — Recent asset history entries

---

## 10. Analytics (New)
**Base Path:** `/api/analytics`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/dashboard` | Get comprehensive dashboard analytics (KPIs, Monthly Trends, Distribution) | Any |

---

## 11. Reports & Export (New)
**Base Path:** `/api/reports`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/utilization` | Asset utilization report | Admin, Manager |
| GET | `/department` | Department summary report | Admin, Manager, Head |
| GET | `/maintenance` | Maintenance summary report | Admin, Manager |
| GET | `/booking` | Booking summary report | Admin, Manager |
| GET | `/audit` | Audit summary report | Admin, Manager |
| GET | `/export/csv` | Export report as CSV | Admin, Manager |
| GET | `/export/pdf` | Export report as PDF | Admin, Manager |

*(Supports query filters: `?department=ID&category=ID&status=STATUS&startDate=DATE&endDate=DATE`)*

---

## 12. Notifications (New)
**Base Path:** `/api/notifications`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/` | Get all notifications for current user | Any |
| GET | `/unread` | Get unread notifications for current user | Any |
| POST | `/` | Create notification (Internal/System use) | Any |
| PATCH | `/:id/read` | Mark a notification as read | Any |
| PATCH | `/read-all` | Mark all notifications as read | Any |

---

## 13. Audit Module (New)
**Base Path:** `/api/audits`

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/` | Create a new audit cycle | Admin, Manager |
| GET | `/` | Get all audit cycles | Admin, Manager |
| GET | `/:id` | Get specific audit details | Admin, Manager |
| POST | `/:id/verify` | Verify an asset in the audit cycle | Admin, Manager |
| PATCH | `/:id/close` | Close an audit and generate discrepancy report | Admin, Manager |

---

## Error Response Format

All errors follow this format:
```json
{
  "success": false,
  "status": "fail",
  "message": "Human-readable error message"
}
```

Validation errors include field-level details:
```json
{
  "success": false,
  "status": "fail",
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Valid email is required" },
    { "field": "password", "message": "Password must be at least 6 characters" }
  ]
}
```

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request / Validation Error |
| 401 | Unauthorized (missing/invalid token) |
| 403 | Forbidden (insufficient role) |
| 404 | Not Found |
| 409 | Conflict (duplicate) |
| 500 | Internal Server Error |
