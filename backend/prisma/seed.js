const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const { faker } = require('@faker-js/faker');

const prisma = new PrismaClient();

// ─────────────────────────── Configuration ───────────────────────────

const DEPARTMENT_CONFIGS = [
  { name: 'Engineering', color: '#2563EB' },
  { name: 'Design', color: '#7C3AED' },
  { name: 'Marketing', color: '#EC4899' },
  { name: 'Sales', color: '#F59E0B' },
  { name: 'HR', color: '#10B981' },
  { name: 'Finance', color: '#6366F1' },
  { name: 'Operations', color: '#EF4444' },
  { name: 'Support', color: '#14B8A6' },
  { name: 'Legal', color: '#8B5CF6' },
];

const CATEGORY_CONFIGS = [
  { name: 'Laptops', icon: 'Laptop', description: 'Portable computing devices', color: '#2563EB' },
  { name: 'Monitors', icon: 'Monitor', description: 'Display screens and monitors', color: '#7C3AED' },
  { name: 'Mobile Devices', icon: 'Smartphone', description: 'Phones and mobile devices', color: '#EC4899' },
  { name: 'Tablets', icon: 'Tablet', description: 'Tablet devices', color: '#F59E0B' },
  { name: 'Printers', icon: 'Printer', description: 'Printers and scanners', color: '#10B981' },
  { name: 'Furniture', icon: 'Armchair', description: 'Office furniture and desks', color: '#6366F1' },
  { name: 'AV Equipment', icon: 'Video', description: 'Audio/visual equipment', color: '#EF4444' },
  { name: 'Accessories', icon: 'Mouse', description: 'Peripherals and accessories', color: '#14B8A6' },
  { name: 'Phones', icon: 'Phone', description: 'Desk phones and headsets', color: '#8B5CF6' },
  { name: 'Networking', icon: 'Wifi', description: 'Routers, switches, and cables', color: '#F97316' },
];

const ASSET_NAMES_BY_CATEGORY = {
  Laptops: ['MacBook Pro 16"', 'MacBook Pro 14"', 'MacBook Air M3', 'ThinkPad X1 Carbon', 'Dell Latitude 5540', 'Dell XPS 15', 'HP EliteBook 840', 'Surface Laptop 5'],
  Monitors: ['Dell UltraSharp 27"', 'LG 34" Ultrawide', 'Samsung 32" 4K', 'ASUS ProArt 27"', 'BenQ PD2725U', 'HP Z27k G3'],
  'Mobile Devices': ['iPhone 15 Pro', 'iPhone 15 Pro Max', 'Samsung Galaxy S24', 'Google Pixel 8 Pro', 'iPhone 14'],
  Tablets: ['iPad Pro 12.9"', 'iPad Air M2', 'Surface Pro 9', 'Samsung Galaxy Tab S9'],
  Printers: ['Epson EcoTank Printer', 'HP LaserJet Pro', 'Brother MFC-L3770CDW', 'Canon PIXMA G7020'],
  Furniture: ['Herman Miller Aeron Chair', 'Standing Desk - Electric', 'Steelcase Leap V2', 'Ergotron Sit-Stand Desk', 'IKEA Bekant Desk'],
  'AV Equipment': ['Conference Room Projector', 'Logitech Rally Camera', 'Jabra PanaCast 50', 'Poly Studio X50'],
  Accessories: ['Sony WH-1000XM5', 'Logitech MX Master 3S', 'Apple Magic Keyboard', 'Logitech MX Keys', 'AirPods Pro 2nd Gen'],
  Phones: ['Cisco IP Phone 8845', 'Poly VVX 450', 'Yealink T54W', 'Jabra Evolve2 85'],
  Networking: ['Cisco Meraki AP', 'UniFi Switch 24', 'Aruba 6100 Switch', 'Netgear ProSAFE'],
};

const LOCATIONS = [
  'Building A, Floor 1', 'Building A, Floor 2', 'Building A, Floor 3',
  'Building B, Floor 1', 'Building B, Floor 2',
  'Building C, Floor 1',
  'Storage Room A', 'Storage Room B', 'Storage Room C',
  'IT Lab', 'Conference Room A', 'Conference Room B',
  'Print Room, Floor 1', 'Remote',
];

const CONDITIONS = ['NEW', 'EXCELLENT', 'GOOD', 'FAIR', 'POOR'];
const STATUSES = ['AVAILABLE', 'ALLOCATED', 'MAINTENANCE', 'RETIRED'];
const STATUS_WEIGHTS = [0.3, 0.5, 0.1, 0.1]; // Weighted probabilities

const ROLES = ['EMPLOYEE', 'EMPLOYEE', 'EMPLOYEE', 'DEPARTMENT_HEAD', 'ASSET_MANAGER']; // Weight toward EMPLOYEE

const HISTORY_ACTIONS = [
  { action: 'Registered', desc: (name) => `Asset "${name}" added to inventory` },
  { action: 'Status Updated', desc: (name) => `Status of "${name}" changed` },
  { action: 'Condition Updated', desc: (name) => `Condition of "${name}" reassessed` },
  { action: 'Location Changed', desc: (name) => `"${name}" moved to new location` },
  { action: 'Allocated', desc: (name) => `"${name}" assigned to employee` },
  { action: 'Returned', desc: (name) => `"${name}" returned to inventory` },
];

// ─────────────────────────── Helpers ───────────────────────────

function weightedRandom(items, weights) {
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < items.length; i++) {
    r -= weights[i];
    if (r <= 0) return items[i];
  }
  return items[items.length - 1];
}

function randomPastDate(yearsBack = 3) {
  return faker.date.past({ years: yearsBack });
}

function generateSerialNumber(prefix) {
  return `SN-${prefix}-${faker.date.recent().getFullYear()}-${faker.string.alphanumeric({ length: 4, casing: 'upper' })}`;
}

// ─────────────────────────── Seed Functions ───────────────────────────

async function seedDepartments() {
  console.log('📁 Seeding departments...');
  const departments = [];

  for (const config of DEPARTMENT_CONFIGS) {
    const dept = await prisma.department.create({
      data: {
        name: config.name,
        budget: faker.number.float({ min: 80000, max: 500000, fractionDigits: 0 }),
        color: config.color,
        status: 'ACTIVE',
      },
    });
    departments.push(dept);
  }

  console.log(`   ✅ Created ${departments.length} departments`);
  return departments;
}

async function seedCategories() {
  console.log('🏷️  Seeding categories...');
  const categories = [];

  for (const config of CATEGORY_CONFIGS) {
    const cat = await prisma.category.create({
      data: {
        name: config.name,
        description: config.description,
        icon: config.icon,
        color: config.color,
      },
    });
    categories.push(cat);
  }

  console.log(`   ✅ Created ${categories.length} categories`);
  return categories;
}

async function seedUsers(departments) {
  console.log('👥 Seeding users...');
  const users = [];

  // Create admin user
  const adminPassword = await bcrypt.hash('password123', 12);
  const admin = await prisma.user.create({
    data: {
      name: 'James Anderson',
      email: 'admin@assetflow.com',
      password: adminPassword,
      role: 'ADMIN',
      status: 'ACTIVE',
      phone: faker.phone.number({ style: 'national' }),
      joinDate: new Date('2023-01-15'),
      departmentId: departments.find((d) => d.name === 'Operations')?.id || departments[0].id,
    },
  });
  users.push(admin);
  console.log(`   🔑 Admin: admin@assetflow.com / password123`);

  // Create 30 employees with faker
  const defaultPassword = await bcrypt.hash('password123', 12);

  for (let i = 0; i < 30; i++) {
    const firstName = faker.person.firstName();
    const lastName = faker.person.lastName();
    const department = faker.helpers.arrayElement(departments);
    const role = faker.helpers.arrayElement(ROLES);

    const user = await prisma.user.create({
      data: {
        name: `${firstName} ${lastName}`,
        email: faker.internet.email({ firstName, lastName, provider: 'assetflow.com' }).toLowerCase(),
        password: defaultPassword,
        role,
        status: faker.helpers.weightedArrayElement([
          { value: 'ACTIVE', weight: 9 },
          { value: 'INACTIVE', weight: 1 },
        ]),
        phone: faker.phone.number({ style: 'national' }),
        joinDate: randomPastDate(4),
        departmentId: department.id,
      },
    });
    users.push(user);
  }

  console.log(`   ✅ Created ${users.length} users (including admin)`);

  // Assign department heads
  for (const dept of departments) {
    const deptUsers = users.filter((u) => u.departmentId === dept.id && u.role !== 'ADMIN');
    if (deptUsers.length > 0) {
      const head = deptUsers[0];
      await prisma.department.update({
        where: { id: dept.id },
        data: { headId: head.id },
      });
      await prisma.user.update({
        where: { id: head.id },
        data: { role: 'DEPARTMENT_HEAD' },
      });
    }
  }

  console.log(`   ✅ Assigned department heads`);
  return users;
}

async function seedAssets(categories, departments, users) {
  console.log('📦 Seeding assets...');
  const assets = [];
  let tagNumber = 1;

  const activeUsers = users.filter((u) => u.status === 'ACTIVE');

  for (const category of categories) {
    const assetNames = ASSET_NAMES_BY_CATEGORY[category.name] || ['Generic Asset'];
    const count = faker.number.int({ min: 3, max: 8 });

    for (let i = 0; i < count; i++) {
      const assetTag = `AST-${String(tagNumber++).padStart(3, '0')}`;
      const name = faker.helpers.arrayElement(assetNames);
      const prefix = name.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X');
      const status = weightedRandom(STATUSES, STATUS_WEIGHTS);

      const department = faker.helpers.arrayElement(departments);
      const assignedTo = status === 'ALLOCATED'
        ? faker.helpers.arrayElement(activeUsers)
        : null;

      const purchaseDate = randomPastDate(3);
      const warrantyYears = faker.number.int({ min: 1, max: 5 });
      const warrantyDate = new Date(purchaseDate);
      warrantyDate.setFullYear(warrantyDate.getFullYear() + warrantyYears);

      const asset = await prisma.asset.create({
        data: {
          assetTag,
          name,
          serialNumber: generateSerialNumber(prefix),
          purchaseDate,
          purchaseCost: faker.number.float({ min: 50, max: 3500, fractionDigits: 2 }),
          condition: faker.helpers.arrayElement(CONDITIONS),
          location: faker.helpers.arrayElement(LOCATIONS),
          status,
          warranty: warrantyDate,
          vendor: faker.company.name(),
          description: faker.commerce.productDescription(),
          image: null,
          categoryId: category.id,
          departmentId: department.id,
          assignedToId: assignedTo?.id || null,
        },
      });

      assets.push(asset);
    }
  }

  console.log(`   ✅ Created ${assets.length} assets`);
  return assets;
}

async function seedAssetHistory(assets, users) {
  console.log('📜 Seeding asset history...');
  let historyCount = 0;

  for (const asset of assets) {
    const entryCount = faker.number.int({ min: 2, max: 5 });
    const activeUsers = users.filter((u) => u.status === 'ACTIVE');

    // Always add "Registered" as first entry
    await prisma.assetHistory.create({
      data: {
        action: 'Registered',
        description: `Asset "${asset.name}" added to inventory`,
        assetId: asset.id,
        performedBy: faker.helpers.arrayElement(activeUsers).id,
        createdAt: asset.createdAt,
      },
    });
    historyCount++;

    // Add random subsequent entries
    for (let i = 1; i < entryCount; i++) {
      const template = faker.helpers.arrayElement(HISTORY_ACTIONS.slice(1));
      await prisma.assetHistory.create({
        data: {
          action: template.action,
          description: template.desc(asset.name),
          assetId: asset.id,
          performedBy: faker.helpers.arrayElement(activeUsers).id,
          createdAt: faker.date.between({ from: asset.createdAt, to: new Date() }),
        },
      });
      historyCount++;
    }
  }

  console.log(`   ✅ Created ${historyCount} history entries`);
}

// ─────────────────────────── Main ───────────────────────────

async function seedAnalyticsData(assets, users) {
  console.log('📈 Seeding Analytics Data (Allocations, Bookings, Maintenance, Audits)...');
  
  const adminUser = users.find(u => u.role === 'ADMIN') || users[0];
  const activeUsers = users.filter(u => u.status === 'ACTIVE');
  
  // 1. Allocations & ActivityLogs
  for (const asset of assets) {
    if (asset.status === 'ALLOCATED' && asset.assignedToId) {
      // Create an active allocation
      const expectedReturn = new Date();
      expectedReturn.setDate(expectedReturn.getDate() + faker.number.int({ min: -5, max: 30 }));
      
      await prisma.allocation.create({
        data: {
          assetId: asset.id,
          allocatedToId: asset.assignedToId,
          allocatedById: adminUser.id,
          allocationDate: randomPastDate(1),
          expectedReturnDate: expectedReturn,
          isActive: true
        }
      });
      
      // Activity Log
      await prisma.activityLog.create({
        data: {
          userId: adminUser.id,
          action: 'ALLOCATED',
          entityType: 'ALLOCATION',
          entityId: asset.id,
          description: `Allocated ${asset.name} to employee`,
          createdAt: randomPastDate(0.5)
        }
      });
    }
  }

  // 2. Bookings
  for (let i = 0; i < 20; i++) {
    const asset = faker.helpers.arrayElement(assets);
    const user = faker.helpers.arrayElement(activeUsers);
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() + faker.number.int({ min: -10, max: 20 }));
    
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + faker.number.int({ min: 1, max: 5 }));

    let status = 'UPCOMING';
    if (endDate < new Date()) status = 'COMPLETED';

    await prisma.booking.create({
      data: {
        assetId: asset.id,
        bookedById: user.id,
        startDate,
        endDate,
        purpose: faker.lorem.sentence(),
        status
      }
    });
  }

  // 3. Maintenance
  for (let i = 0; i < 15; i++) {
    const asset = faker.helpers.arrayElement(assets);
    const user = faker.helpers.arrayElement(activeUsers);
    
    await prisma.maintenance.create({
      data: {
        assetId: asset.id,
        raisedById: user.id,
        status: faker.helpers.arrayElement(['PENDING', 'APPROVED', 'IN_PROGRESS', 'RESOLVED']),
        priority: faker.helpers.arrayElement(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']),
        description: faker.lorem.sentence(),
        createdAt: randomPastDate(0.2)
      }
    });

    // Activity Log
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: 'MAINTENANCE_RAISED',
        entityType: 'MAINTENANCE',
        entityId: asset.id,
        description: `Maintenance raised for ${asset.name}`,
        createdAt: randomPastDate(0.2)
      }
    });
  }

  // 4. Audits
  const audit = await prisma.audit.create({
    data: {
      cycleName: 'Q3 Annual Audit',
      startDate: randomPastDate(0.1),
      status: 'OPEN',
      assignedAuditorId: adminUser.id
    }
  });

  const auditAssets = faker.helpers.arrayElements(assets, 10);
  for (const asset of auditAssets) {
    await prisma.auditItem.create({
      data: {
        auditId: audit.id,
        assetId: asset.id,
        status: faker.helpers.arrayElement(['VERIFIED', 'MISSING', 'LOST']),
        expectedLocation: asset.location
      }
    });
  }

  // 5. Notifications
  for (let i = 0; i < 25; i++) {
    const user = faker.helpers.arrayElement(activeUsers);
    await prisma.notification.create({
      data: {
        userId: user.id,
        type: faker.helpers.arrayElement(['TRANSFER', 'MAINTENANCE', 'BOOKING', 'ALLOCATION', 'AUDIT', 'OVERDUE_RETURN']),
        title: faker.lorem.words(3),
        message: faker.lorem.sentence(),
        read: faker.datatype.boolean()
      }
    });
  }
  
  console.log(`   ✅ Seeded Analytics Data successfully`);
}

async function main() {
  console.log('\n🌱 Starting AssetFlow database seed...\n');

  // Clear existing data
  console.log('🗑️  Clearing existing data...');
  await prisma.activityLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.auditItem.deleteMany();
  await prisma.audit.deleteMany();
  await prisma.maintenance.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.transfer.deleteMany();
  await prisma.allocation.deleteMany();

  await prisma.assetHistory.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.user.deleteMany();
  await prisma.department.deleteMany();
  await prisma.category.deleteMany();
  console.log('   ✅ Database cleared\n');

  // Seed in order (respecting foreign keys)
  const departments = await seedDepartments();
  const categories = await seedCategories();
  const users = await seedUsers(departments);
  const assets = await seedAssets(categories, departments, users);
  await seedAssetHistory(assets, users);
  await seedAnalyticsData(assets, users);

  console.log('\n✨ Seed complete!\n');
  console.log('   📊 Summary:');
  console.log(`      Departments: ${departments.length}`);
  console.log(`      Categories:  ${categories.length}`);
  console.log(`      Users:       ${users.length}`);
  console.log(`      Assets:      ${assets.length}`);
  console.log(`\n   🔑 Login: admin@assetflow.com / password123\n`);
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
