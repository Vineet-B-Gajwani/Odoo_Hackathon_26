// ──────────────────────── Dashboard Stats ────────────────────────
export const dashboardStats = [
  { label: 'Assets Available', value: 284, change: '+12', trend: 'up', icon: 'Package' },
  { label: 'Assets Allocated', value: 156, change: '+8', trend: 'up', icon: 'UserCheck' },
  { label: 'Under Maintenance', value: 23, change: '-3', trend: 'down', icon: 'Wrench' },
  { label: 'Upcoming Returns', value: 18, change: '+5', trend: 'up', icon: 'CalendarClock' },
  { label: 'Active Bookings', value: 42, change: '+7', trend: 'up', icon: 'BookOpen' },
  { label: 'Pending Transfers', value: 9, change: '-2', trend: 'down', icon: 'ArrowLeftRight' },
];

// ──────────────────────── Assets ────────────────────────
export const assets = [
  { id: 'AST-001', name: 'MacBook Pro 16"', category: 'Laptops', department: 'Engineering', status: 'allocated', assignedTo: 'Sarah Chen', purchaseDate: '2024-01-15', value: 2499, serialNumber: 'SN-MBP-2024-001', location: 'Building A, Floor 3', condition: 'Excellent', warranty: '2027-01-15', image: null },
  { id: 'AST-002', name: 'Dell UltraSharp 27" Monitor', category: 'Monitors', department: 'Design', status: 'available', assignedTo: null, purchaseDate: '2024-02-20', value: 629, serialNumber: 'SN-DLL-2024-002', location: 'Storage Room B', condition: 'Good', warranty: '2027-02-20', image: null },
  { id: 'AST-003', name: 'Herman Miller Aeron Chair', category: 'Furniture', department: 'HR', status: 'allocated', assignedTo: 'Michael Torres', purchaseDate: '2023-08-10', value: 1395, serialNumber: 'SN-HMA-2023-003', location: 'Building B, Floor 1', condition: 'Good', warranty: '2035-08-10', image: null },
  { id: 'AST-004', name: 'iPhone 15 Pro', category: 'Mobile Devices', department: 'Sales', status: 'allocated', assignedTo: 'Emily Watson', purchaseDate: '2024-03-01', value: 999, serialNumber: 'SN-IPH-2024-004', location: 'Remote', condition: 'Excellent', warranty: '2026-03-01', image: null },
  { id: 'AST-005', name: 'Cisco IP Phone 8845', category: 'Phones', department: 'Support', status: 'maintenance', assignedTo: null, purchaseDate: '2023-05-22', value: 350, serialNumber: 'SN-CIS-2023-005', location: 'IT Lab', condition: 'Fair', warranty: '2026-05-22', image: null },
  { id: 'AST-006', name: 'ThinkPad X1 Carbon', category: 'Laptops', department: 'Finance', status: 'allocated', assignedTo: 'David Kim', purchaseDate: '2024-01-28', value: 1849, serialNumber: 'SN-TPD-2024-006', location: 'Building A, Floor 2', condition: 'Excellent', warranty: '2027-01-28', image: null },
  { id: 'AST-007', name: 'Epson EcoTank Printer', category: 'Printers', department: 'Operations', status: 'available', assignedTo: null, purchaseDate: '2023-11-15', value: 449, serialNumber: 'SN-EPS-2023-007', location: 'Print Room, Floor 1', condition: 'Good', warranty: '2025-11-15', image: null },
  { id: 'AST-008', name: 'iPad Pro 12.9"', category: 'Tablets', department: 'Marketing', status: 'allocated', assignedTo: 'Lisa Park', purchaseDate: '2024-04-10', value: 1099, serialNumber: 'SN-IPD-2024-008', location: 'Remote', condition: 'Excellent', warranty: '2026-04-10', image: null },
  { id: 'AST-009', name: 'Standing Desk - Electric', category: 'Furniture', department: 'Engineering', status: 'available', assignedTo: null, purchaseDate: '2024-02-05', value: 799, serialNumber: 'SN-DSK-2024-009', location: 'Storage Room A', condition: 'New', warranty: '2029-02-05', image: null },
  { id: 'AST-010', name: 'Sony WH-1000XM5', category: 'Accessories', department: 'Design', status: 'allocated', assignedTo: 'Alex Rivera', purchaseDate: '2024-05-18', value: 349, serialNumber: 'SN-SNY-2024-010', location: 'Building A, Floor 3', condition: 'Excellent', warranty: '2026-05-18', image: null },
  { id: 'AST-011', name: 'HP LaserJet Pro', category: 'Printers', department: 'Legal', status: 'maintenance', assignedTo: null, purchaseDate: '2023-03-20', value: 529, serialNumber: 'SN-HPL-2023-011', location: 'IT Lab', condition: 'Fair', warranty: '2025-03-20', image: null },
  { id: 'AST-012', name: 'Dell Latitude 5540', category: 'Laptops', department: 'Support', status: 'allocated', assignedTo: 'Rachel Green', purchaseDate: '2024-06-01', value: 1299, serialNumber: 'SN-DLL-2024-012', location: 'Building C, Floor 1', condition: 'Excellent', warranty: '2027-06-01', image: null },
  { id: 'AST-013', name: 'Conference Room Projector', category: 'AV Equipment', department: 'Operations', status: 'available', assignedTo: null, purchaseDate: '2023-09-15', value: 1899, serialNumber: 'SN-PRJ-2023-013', location: 'Conference Room A', condition: 'Good', warranty: '2026-09-15', image: null },
  { id: 'AST-014', name: 'Surface Pro 9', category: 'Tablets', department: 'Sales', status: 'retired', assignedTo: null, purchaseDate: '2022-12-10', value: 1599, serialNumber: 'SN-SFP-2022-014', location: 'Storage Room C', condition: 'Poor', warranty: '2024-12-10', image: null },
  { id: 'AST-015', name: 'Logitech MX Master 3S', category: 'Accessories', department: 'Engineering', status: 'allocated', assignedTo: 'Tom Harris', purchaseDate: '2024-07-01', value: 99, serialNumber: 'SN-LGT-2024-015', location: 'Building A, Floor 3', condition: 'New', warranty: '2026-07-01', image: null },
];

// ──────────────────────── Departments ────────────────────────
export const departments = [
  { id: 1, name: 'Engineering', head: 'Sarah Chen', employeeCount: 45, assetCount: 128, budget: 450000, color: '#2563EB' },
  { id: 2, name: 'Design', head: 'Alex Rivera', employeeCount: 18, assetCount: 52, budget: 180000, color: '#7C3AED' },
  { id: 3, name: 'Marketing', head: 'Lisa Park', employeeCount: 22, assetCount: 38, budget: 220000, color: '#EC4899' },
  { id: 4, name: 'Sales', head: 'Emily Watson', employeeCount: 35, assetCount: 65, budget: 320000, color: '#F59E0B' },
  { id: 5, name: 'HR', head: 'Michael Torres', employeeCount: 12, assetCount: 24, budget: 120000, color: '#10B981' },
  { id: 6, name: 'Finance', head: 'David Kim', employeeCount: 15, assetCount: 32, budget: 150000, color: '#6366F1' },
  { id: 7, name: 'Operations', head: 'James Anderson', employeeCount: 28, assetCount: 85, budget: 380000, color: '#EF4444' },
  { id: 8, name: 'Support', head: 'Rachel Green', employeeCount: 20, assetCount: 42, budget: 160000, color: '#14B8A6' },
  { id: 9, name: 'Legal', head: 'Patricia Moore', employeeCount: 8, assetCount: 16, budget: 90000, color: '#8B5CF6' },
];

// ──────────────────────── Employees ────────────────────────
export const employees = [
  { id: 1, name: 'Sarah Chen', email: 'sarah.chen@assetflow.com', department: 'Engineering', role: 'VP of Engineering', status: 'active', assetsAssigned: 4, joinDate: '2021-03-15', phone: '+1 (555) 100-1001' },
  { id: 2, name: 'Alex Rivera', email: 'alex.rivera@assetflow.com', department: 'Design', role: 'Design Lead', status: 'active', assetsAssigned: 3, joinDate: '2021-06-20', phone: '+1 (555) 100-1002' },
  { id: 3, name: 'Michael Torres', email: 'michael.torres@assetflow.com', department: 'HR', role: 'HR Director', status: 'active', assetsAssigned: 2, joinDate: '2020-11-01', phone: '+1 (555) 100-1003' },
  { id: 4, name: 'Emily Watson', email: 'emily.watson@assetflow.com', department: 'Sales', role: 'Sales Manager', status: 'active', assetsAssigned: 3, joinDate: '2022-01-10', phone: '+1 (555) 100-1004' },
  { id: 5, name: 'David Kim', email: 'david.kim@assetflow.com', department: 'Finance', role: 'CFO', status: 'active', assetsAssigned: 2, joinDate: '2020-05-15', phone: '+1 (555) 100-1005' },
  { id: 6, name: 'Lisa Park', email: 'lisa.park@assetflow.com', department: 'Marketing', role: 'Marketing Lead', status: 'active', assetsAssigned: 3, joinDate: '2022-04-01', phone: '+1 (555) 100-1006' },
  { id: 7, name: 'Tom Harris', email: 'tom.harris@assetflow.com', department: 'Engineering', role: 'Senior Developer', status: 'active', assetsAssigned: 5, joinDate: '2021-09-15', phone: '+1 (555) 100-1007' },
  { id: 8, name: 'Rachel Green', email: 'rachel.green@assetflow.com', department: 'Support', role: 'Support Lead', status: 'active', assetsAssigned: 2, joinDate: '2022-07-20', phone: '+1 (555) 100-1008' },
  { id: 9, name: 'Patricia Moore', email: 'patricia.moore@assetflow.com', department: 'Legal', role: 'Legal Counsel', status: 'active', assetsAssigned: 2, joinDate: '2023-01-05', phone: '+1 (555) 100-1009' },
  { id: 10, name: 'Kevin White', email: 'kevin.white@assetflow.com', department: 'Engineering', role: 'DevOps Engineer', status: 'active', assetsAssigned: 4, joinDate: '2022-08-10', phone: '+1 (555) 100-1010' },
  { id: 11, name: 'Sophia Patel', email: 'sophia.patel@assetflow.com', department: 'Design', role: 'UX Designer', status: 'inactive', assetsAssigned: 0, joinDate: '2023-02-28', phone: '+1 (555) 100-1011' },
  { id: 12, name: 'Daniel Lee', email: 'daniel.lee@assetflow.com', department: 'Sales', role: 'Account Executive', status: 'active', assetsAssigned: 2, joinDate: '2023-06-15', phone: '+1 (555) 100-1012' },
];

// ──────────────────────── Categories ────────────────────────
export const categories = [
  { id: 1, name: 'Laptops', icon: 'Laptop', count: 68, description: 'Portable computing devices', color: '#2563EB' },
  { id: 2, name: 'Monitors', icon: 'Monitor', count: 45, description: 'Display screens and monitors', color: '#7C3AED' },
  { id: 3, name: 'Mobile Devices', icon: 'Smartphone', count: 34, description: 'Phones and mobile devices', color: '#EC4899' },
  { id: 4, name: 'Tablets', icon: 'Tablet', count: 22, description: 'Tablet devices', color: '#F59E0B' },
  { id: 5, name: 'Printers', icon: 'Printer', count: 15, description: 'Printers and scanners', color: '#10B981' },
  { id: 6, name: 'Furniture', icon: 'Armchair', count: 95, description: 'Office furniture and desks', color: '#6366F1' },
  { id: 7, name: 'AV Equipment', icon: 'Video', count: 18, description: 'Audio/visual equipment', color: '#EF4444' },
  { id: 8, name: 'Accessories', icon: 'Mouse', count: 120, description: 'Peripherals and accessories', color: '#14B8A6' },
  { id: 9, name: 'Phones', icon: 'Phone', count: 28, description: 'Desk phones and headsets', color: '#8B5CF6' },
  { id: 10, name: 'Networking', icon: 'Wifi', count: 38, description: 'Routers, switches, and cables', color: '#F97316' },
];

// ──────────────────────── Allocations ────────────────────────
export const allocations = [
  { id: 1, assetId: 'AST-001', assetName: 'MacBook Pro 16"', employee: 'Sarah Chen', department: 'Engineering', allocatedDate: '2024-01-20', expectedReturn: '2025-01-20', status: 'active' },
  { id: 2, assetId: 'AST-003', assetName: 'Herman Miller Aeron Chair', employee: 'Michael Torres', department: 'HR', allocatedDate: '2023-08-15', expectedReturn: null, status: 'active' },
  { id: 3, assetId: 'AST-004', assetName: 'iPhone 15 Pro', employee: 'Emily Watson', department: 'Sales', allocatedDate: '2024-03-05', expectedReturn: '2025-03-05', status: 'active' },
  { id: 4, assetId: 'AST-006', assetName: 'ThinkPad X1 Carbon', employee: 'David Kim', department: 'Finance', allocatedDate: '2024-02-01', expectedReturn: '2025-02-01', status: 'active' },
  { id: 5, assetId: 'AST-008', assetName: 'iPad Pro 12.9"', employee: 'Lisa Park', department: 'Marketing', allocatedDate: '2024-04-15', expectedReturn: '2024-10-15', status: 'overdue' },
  { id: 6, assetId: 'AST-010', assetName: 'Sony WH-1000XM5', employee: 'Alex Rivera', department: 'Design', allocatedDate: '2024-05-20', expectedReturn: '2025-05-20', status: 'active' },
  { id: 7, assetId: 'AST-012', assetName: 'Dell Latitude 5540', employee: 'Rachel Green', department: 'Support', allocatedDate: '2024-06-05', expectedReturn: '2025-06-05', status: 'active' },
  { id: 8, assetId: 'AST-015', assetName: 'Logitech MX Master 3S', employee: 'Tom Harris', department: 'Engineering', allocatedDate: '2024-07-05', expectedReturn: null, status: 'active' },
];

// ──────────────────────── Transfers ────────────────────────
export const transfers = [
  { id: 1, assetId: 'AST-002', assetName: 'Dell UltraSharp 27" Monitor', from: 'Design', to: 'Engineering', requestedBy: 'Sarah Chen', requestDate: '2024-08-01', status: 'pending', reason: 'Team expansion requires additional monitors' },
  { id: 2, assetId: 'AST-007', assetName: 'Epson EcoTank Printer', from: 'Operations', to: 'Marketing', requestedBy: 'Lisa Park', requestDate: '2024-07-28', status: 'approved', reason: 'Marketing team needs dedicated printer for materials', approvedDate: '2024-07-30' },
  { id: 3, assetId: 'AST-009', assetName: 'Standing Desk - Electric', from: 'Engineering', to: 'Design', requestedBy: 'Alex Rivera', requestDate: '2024-07-25', status: 'rejected', reason: 'Ergonomic desk needed for design team', rejectedDate: '2024-07-27', rejectionReason: 'Engineering needs the desk for new hire' },
  { id: 4, assetId: 'AST-013', assetName: 'Conference Room Projector', from: 'Operations', to: 'Sales', requestedBy: 'Emily Watson', requestDate: '2024-08-05', status: 'pending', reason: 'Client presentations require dedicated projector' },
  { id: 5, assetId: 'AST-009', assetName: 'Standing Desk - Electric', from: 'Engineering', to: 'HR', requestedBy: 'Michael Torres', requestDate: '2024-08-10', status: 'pending', reason: 'Accessibility requirement for new employee' },
];

// ──────────────────────── Bookings ────────────────────────
export const bookings = [
  { id: 1, assetId: 'AST-013', assetName: 'Conference Room Projector', bookedBy: 'Emily Watson', department: 'Sales', startDate: '2024-08-15', endDate: '2024-08-15', startTime: '09:00', endTime: '12:00', purpose: 'Q3 Client Presentation', status: 'approved' },
  { id: 2, assetId: 'AST-013', assetName: 'Conference Room Projector', bookedBy: 'Lisa Park', department: 'Marketing', startDate: '2024-08-16', endDate: '2024-08-16', startTime: '14:00', endTime: '16:00', purpose: 'Marketing Strategy Review', status: 'approved' },
  { id: 3, assetId: 'AST-007', assetName: 'Epson EcoTank Printer', bookedBy: 'Patricia Moore', department: 'Legal', startDate: '2024-08-18', endDate: '2024-08-19', startTime: '08:00', endTime: '18:00', purpose: 'Contract printing batch', status: 'pending' },
  { id: 4, assetId: 'AST-013', assetName: 'Conference Room Projector', bookedBy: 'David Kim', department: 'Finance', startDate: '2024-08-20', endDate: '2024-08-20', startTime: '10:00', endTime: '11:30', purpose: 'Budget Review Meeting', status: 'approved' },
  { id: 5, assetId: 'AST-009', assetName: 'Standing Desk - Electric', bookedBy: 'Tom Harris', department: 'Engineering', startDate: '2024-08-22', endDate: '2024-08-26', startTime: '08:00', endTime: '18:00', purpose: 'Sprint week setup', status: 'pending' },
];

// ──────────────────────── Maintenance ────────────────────────
export const maintenanceRecords = [
  { id: 1, assetId: 'AST-005', assetName: 'Cisco IP Phone 8845', type: 'Repair', priority: 'high', status: 'in-progress', reportedBy: 'Rachel Green', reportedDate: '2024-07-20', assignedTo: 'IT Support Team', description: 'Phone display flickering intermittently', estimatedCost: 150 },
  { id: 2, assetId: 'AST-011', assetName: 'HP LaserJet Pro', type: 'Repair', priority: 'medium', status: 'pending', reportedBy: 'Patricia Moore', reportedDate: '2024-08-01', assignedTo: null, description: 'Paper jam issue, roller needs replacement', estimatedCost: 200 },
  { id: 3, assetId: 'AST-001', assetName: 'MacBook Pro 16"', type: 'Preventive', priority: 'low', status: 'approved', reportedBy: 'Sarah Chen', reportedDate: '2024-08-05', assignedTo: 'IT Support Team', description: 'Annual hardware inspection and cleaning', estimatedCost: 75 },
  { id: 4, assetId: 'AST-014', assetName: 'Surface Pro 9', type: 'Repair', priority: 'low', status: 'resolved', reportedBy: 'Daniel Lee', reportedDate: '2024-06-10', assignedTo: 'IT Support Team', description: 'Battery not holding charge - replaced', estimatedCost: 350, resolvedDate: '2024-06-25' },
  { id: 5, assetId: 'AST-007', assetName: 'Epson EcoTank Printer', type: 'Preventive', priority: 'medium', status: 'pending', reportedBy: 'James Anderson', reportedDate: '2024-08-08', assignedTo: null, description: 'Quarterly maintenance - ink system check', estimatedCost: 50 },
  { id: 6, assetId: 'AST-003', assetName: 'Herman Miller Aeron Chair', type: 'Repair', priority: 'high', status: 'rejected', reportedBy: 'Michael Torres', reportedDate: '2024-07-15', assignedTo: null, description: 'Armrest adjustment mechanism stuck', estimatedCost: 120, rejectionReason: 'Under manufacturer warranty - contact vendor' },
];

// ──────────────────────── Audits ────────────────────────
export const audits = [
  { id: 1, name: 'Q3 2024 IT Asset Audit', department: 'Engineering', auditor: 'James Anderson', startDate: '2024-07-01', endDate: '2024-07-15', status: 'completed', progress: 100, totalAssets: 128, verified: 125, discrepancies: 3 },
  { id: 2, name: 'Q3 2024 Furniture Audit', department: 'All', auditor: 'Michael Torres', startDate: '2024-07-10', endDate: '2024-08-10', status: 'in-progress', progress: 65, totalAssets: 95, verified: 62, discrepancies: 1 },
  { id: 3, name: 'Mobile Device Compliance', department: 'Sales', auditor: 'Kevin White', startDate: '2024-08-01', endDate: '2024-08-15', status: 'in-progress', progress: 30, totalAssets: 34, verified: 10, discrepancies: 0 },
  { id: 4, name: 'Annual Security Audit', department: 'All', auditor: 'External Firm', startDate: '2024-09-01', endDate: '2024-09-30', status: 'pending', progress: 0, totalAssets: 463, verified: 0, discrepancies: 0 },
  { id: 5, name: 'Q2 2024 Full Audit', department: 'All', auditor: 'James Anderson', startDate: '2024-04-01', endDate: '2024-04-30', status: 'completed', progress: 100, totalAssets: 445, verified: 440, discrepancies: 5 },
];

// ──────────────────────── Notifications ────────────────────────
export const notifications = [
  { id: 1, title: 'Asset Return Overdue', message: 'iPad Pro 12.9" assigned to Lisa Park is overdue for return.', type: 'warning', read: false, timestamp: '2024-08-12T09:30:00', category: 'assets' },
  { id: 2, title: 'Maintenance Completed', message: 'Surface Pro 9 repair has been completed successfully.', type: 'success', read: false, timestamp: '2024-08-12T08:15:00', category: 'maintenance' },
  { id: 3, title: 'Transfer Request', message: 'New transfer request for Dell UltraSharp Monitor from Design to Engineering.', type: 'info', read: false, timestamp: '2024-08-11T16:45:00', category: 'transfers' },
  { id: 4, title: 'Booking Approved', message: 'Your booking for Conference Room Projector on Aug 15 has been approved.', type: 'success', read: true, timestamp: '2024-08-11T14:20:00', category: 'bookings' },
  { id: 5, title: 'New Asset Registered', message: 'MacBook Pro 14" has been added to the asset inventory.', type: 'info', read: true, timestamp: '2024-08-10T11:00:00', category: 'assets' },
  { id: 6, title: 'Audit Starting Soon', message: 'Annual Security Audit scheduled to begin on Sep 1, 2024.', type: 'info', read: true, timestamp: '2024-08-10T09:00:00', category: 'audits' },
  { id: 7, title: 'Maintenance Request Rejected', message: 'Herman Miller chair repair request rejected - under warranty.', type: 'error', read: true, timestamp: '2024-08-09T15:30:00', category: 'maintenance' },
  { id: 8, title: 'Low Stock Alert', message: 'Logitech MX Master 3S inventory is running low (2 remaining).', type: 'warning', read: true, timestamp: '2024-08-09T10:00:00', category: 'assets' },
];

// ──────────────────────── Activity Timeline ────────────────────────
export const activityTimeline = [
  { id: 1, action: 'Asset Allocated', description: 'MacBook Pro 16" allocated to Sarah Chen', user: 'James Anderson', timestamp: '2024-08-12T10:30:00', type: 'allocation' },
  { id: 2, action: 'Maintenance Reported', description: 'HP LaserJet Pro reported for paper jam issue', user: 'Patricia Moore', timestamp: '2024-08-12T09:15:00', type: 'maintenance' },
  { id: 3, action: 'Transfer Approved', description: 'Epson Printer transfer from Operations to Marketing approved', user: 'James Anderson', timestamp: '2024-08-11T16:00:00', type: 'transfer' },
  { id: 4, action: 'Booking Created', description: 'Projector booked for Budget Review Meeting on Aug 20', user: 'David Kim', timestamp: '2024-08-11T14:45:00', type: 'booking' },
  { id: 5, action: 'Asset Registered', description: 'New Standing Desk added to inventory', user: 'Kevin White', timestamp: '2024-08-11T11:30:00', type: 'asset' },
  { id: 6, action: 'Audit Completed', description: 'Q3 IT Asset Audit completed with 3 discrepancies', user: 'James Anderson', timestamp: '2024-08-10T17:00:00', type: 'audit' },
  { id: 7, action: 'Maintenance Resolved', description: 'Surface Pro 9 battery replacement completed', user: 'IT Support Team', timestamp: '2024-08-10T15:30:00', type: 'maintenance' },
  { id: 8, action: 'Employee Onboarded', description: 'New employee Daniel Lee joined Sales department', user: 'Michael Torres', timestamp: '2024-08-10T09:00:00', type: 'employee' },
];

// ──────────────────────── Chart Data ────────────────────────
export const assetDistributionData = [
  { name: 'Laptops', value: 68, color: '#2563EB' },
  { name: 'Monitors', value: 45, color: '#7C3AED' },
  { name: 'Mobile', value: 34, color: '#EC4899' },
  { name: 'Furniture', value: 95, color: '#F59E0B' },
  { name: 'Accessories', value: 120, color: '#10B981' },
  { name: 'Other', value: 101, color: '#6366F1' },
];

export const assetsByDepartmentData = [
  { department: 'Engineering', assets: 128 },
  { department: 'Operations', assets: 85 },
  { department: 'Sales', assets: 65 },
  { department: 'Design', assets: 52 },
  { department: 'Support', assets: 42 },
  { department: 'Marketing', assets: 38 },
  { department: 'Finance', assets: 32 },
  { department: 'HR', assets: 24 },
  { department: 'Legal', assets: 16 },
];

export const maintenanceTrendsData = [
  { month: 'Jan', reported: 8, resolved: 6 },
  { month: 'Feb', reported: 12, resolved: 10 },
  { month: 'Mar', reported: 6, resolved: 8 },
  { month: 'Apr', reported: 15, resolved: 12 },
  { month: 'May', reported: 10, resolved: 14 },
  { month: 'Jun', reported: 9, resolved: 7 },
  { month: 'Jul', reported: 14, resolved: 11 },
  { month: 'Aug', reported: 7, resolved: 5 },
];

export const resourceUtilizationData = [
  { month: 'Jan', utilization: 72 },
  { month: 'Feb', utilization: 78 },
  { month: 'Mar', utilization: 75 },
  { month: 'Apr', utilization: 82 },
  { month: 'May', utilization: 85 },
  { month: 'Jun', utilization: 80 },
  { month: 'Jul', utilization: 88 },
  { month: 'Aug', utilization: 84 },
];

export const monthlyAllocationData = [
  { month: 'Jan', allocated: 24, returned: 8 },
  { month: 'Feb', allocated: 18, returned: 12 },
  { month: 'Mar', allocated: 30, returned: 15 },
  { month: 'Apr', allocated: 22, returned: 10 },
  { month: 'May', allocated: 28, returned: 20 },
  { month: 'Jun', allocated: 15, returned: 18 },
  { month: 'Jul', allocated: 32, returned: 14 },
  { month: 'Aug', allocated: 20, returned: 8 },
];
