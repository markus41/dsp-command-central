import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

/**
 * Establish Sacramento dummy data generation to support realistic demo environment.
 * Best for: Testing DSP operations workflows with actual Sacramento geography and performance distribution.
 */

// Sacramento coverage areas with real coordinates
const SACRAMENTO_AREAS = {
  elkGrove: {
    name: 'Elk Grove',
    centerLat: 38.4088,
    centerLng: -121.3716,
    streets: [
      'Laguna Ridge Dr', 'Elk Grove Florin Rd', 'Bruceville Rd', 'Waterman Rd',
      'Big Horn Blvd', 'Sheldon Rd', 'Bilby Rd', 'Bond Rd', 'Calvine Rd',
      'Franklin Blvd', 'Grant Line Rd', 'Harbor Point Dr', 'Maritime Dr',
    ],
  },
  ranchoCordova: {
    name: 'Rancho Cordova',
    centerLat: 38.5888,
    centerLng: -121.3025,
    streets: [
      'Sunrise Blvd', 'Folsom Blvd', 'Zinfandel Dr', 'White Rock Rd',
      'Coloma Rd', 'Gold Country Blvd', 'Mather Field Rd', 'International Dr',
      'Data Dr', 'Kilgore Rd', 'Rockingham Dr',
    ],
  },
  galt: {
    name: 'Galt',
    centerLat: 38.2546,
    centerLng: -121.2991,
    streets: [
      'Main St', 'Lincoln Way', 'C St', 'Civic Dr', 'Twin Cities Rd',
      'Simmerhorn Rd', 'Harvey Rd', 'Liberty Way', 'Lake Canyon Ave',
    ],
  },
};

// Driver name pool
const FIRST_NAMES = [
  'James', 'Michael', 'Robert', 'John', 'David', 'William', 'Richard', 'Joseph',
  'Thomas', 'Christopher', 'Daniel', 'Matthew', 'Maria', 'Patricia', 'Jennifer',
  'Linda', 'Elizabeth', 'Barbara', 'Susan', 'Jessica', 'Sarah', 'Karen',
  'Nancy', 'Lisa', 'Betty', 'Margaret', 'Ashley', 'Kimberly', 'Emily', 'Donna',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis',
  'Rodriguez', 'Martinez', 'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson',
  'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin', 'Lee', 'Perez', 'Thompson',
  'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
];

async function main() {
  console.log('🌟 Starting Sacramento DSP dummy data generation...\n');

  // Clear existing dummy data
  console.log('🧹 Cleaning existing dummy data...');
  await prisma.rescueAssignment.deleteMany({ where: { isDummyData: true } });
  await prisma.vTOOffer.deleteMany({ where: { isDummyData: true } });
  await prisma.route.deleteMany({ where: { isDummyData: true } });
  await prisma.driver.deleteMany({ where: { isDummyData: true } });
  await prisma.address.deleteMany({ where: { isDummyData: true } });
  console.log('✅ Cleanup complete\n');

  // Generate 30 drivers (10 per area)
  console.log('👥 Creating 30 drivers across 3 Sacramento areas...');
  const drivers = [];
  const areas = Object.values(SACRAMENTO_AREAS);
  let driverCount = 1;

  for (const area of areas) {
    for (let i = 0; i < 10; i++) {
      const firstName = FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)];
      const lastName = LAST_NAMES[Math.floor(Math.random() * LAST_NAMES.length)];
      const name = `${firstName} ${lastName}`;

      // Determine performance tier (30% TOP, 50% AVERAGE, 20% STRUGGLING)
      const tierRoll = Math.random();
      let performanceTier: 'TOP' | 'AVERAGE' | 'STRUGGLING';
      let avgStopsPerHour: number;
      let routeCompletionRate: number;
      let rescuesNeeded: number;

      if (tierRoll < 0.3) {
        performanceTier = 'TOP';
        avgStopsPerHour = 20 + Math.random() * 5; // 20-25
        routeCompletionRate = 0.93 + Math.random() * 0.07; // 0.93-1.0
        rescuesNeeded = Math.random() * 0.05; // 0-5%
      } else if (tierRoll < 0.8) {
        performanceTier = 'AVERAGE';
        avgStopsPerHour = 16 + Math.random() * 4; // 16-20
        routeCompletionRate = 0.85 + Math.random() * 0.08; // 0.85-0.93
        rescuesNeeded = 0.05 + Math.random() * 0.10; // 5-15%
      } else {
        performanceTier = 'STRUGGLING';
        avgStopsPerHour = 12 + Math.random() * 4; // 12-16
        routeCompletionRate = 0.75 + Math.random() * 0.10; // 0.75-0.85
        rescuesNeeded = 0.15 + Math.random() * 0.15; // 15-30%
      }

      const driver = await prisma.driver.create({
        data: {
          employeeId: `DA-${String(driverCount).padStart(3, '0')}`,
          name,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@dsp-demo.com`,
          phone: `916-555-${String(Math.floor(1000 + Math.random() * 9000))}`,
          status: 'ACTIVE',
          hireDate: new Date(2023, Math.floor(Math.random() * 12), Math.floor(Math.random() * 28) + 1),
          tenureMonths: Math.floor(6 + Math.random() * 18),
          performanceTier,
          specializations: [area.name],
          avgStopsPerHour,
          routeCompletionRate,
          customerSatisfaction: 4.0 + Math.random() * 1.0,
          rescuesNeeded,
          rescuesProvided: performanceTier === 'TOP' ? Math.floor(Math.random() * 15) : Math.floor(Math.random() * 5),
          isDummyData: true,
        },
      });

      drivers.push(driver);
      driverCount++;
    }
  }
  console.log(`✅ Created ${drivers.length} drivers\n`);

  // Generate 500+ addresses across Sacramento
  console.log('📍 Creating 500+ Sacramento addresses...');
  const addresses = [];
  for (const area of areas) {
    const addressCount = 150 + Math.floor(Math.random() * 50); // 150-200 per area
    for (let i = 0; i < addressCount; i++) {
      const street = area.streets[Math.floor(Math.random() * area.streets.length)];
      const streetNumber = 1000 + Math.floor(Math.random() * 9000);

      // Add some random variation to coordinates (within ~2 mile radius)
      const latVariation = (Math.random() - 0.5) * 0.03;
      const lngVariation = (Math.random() - 0.5) * 0.03;

      const address = await prisma.address.create({
        data: {
          street: `${streetNumber} ${street}`,
          city: area.name,
          state: 'CA',
          zipCode: area.name === 'Elk Grove' ? '95757' : area.name === 'Rancho Cordova' ? '95742' : '95632',
          lat: area.centerLat + latVariation,
          lng: area.centerLng + lngVariation,
          area: area.name,
          isDummyData: true,
        },
      });

      addresses.push(address);
    }
  }
  console.log(`✅ Created ${addresses.length} addresses\n`);

  // Generate 28 routes for today (covering ~28 of 30 drivers)
  console.log('🚚 Creating 28 routes for today...');
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const routes = [];
  for (let i = 0; i < 28; i++) {
    const driver = drivers[i];
    const area = SACRAMENTO_AREAS[
      driver.specializations[0] === 'Elk Grove' ? 'elkGrove' :
      driver.specializations[0] === 'Rancho Cordova' ? 'ranchoCordova' : 'galt'
    ];

    const totalStops = 120 + Math.floor(Math.random() * 50); // 120-170 stops
    const totalPackages = totalStops + Math.floor(Math.random() * 30); // Slightly more packages than stops

    // Determine route status based on time of day and driver performance
    const currentHour = new Date().getHours();
    let status: 'NOT_STARTED' | 'LOADING' | 'IN_PROGRESS' | 'COMPLETED';
    let startTime: Date | null = null;
    let completedStops = 0;
    let completedPackages = 0;
    let behindSchedule = 0;
    let statusColor: 'GREEN' | 'YELLOW' | 'RED' = 'GREEN';

    if (currentHour < 9) {
      status = i < 5 ? 'LOADING' : 'NOT_STARTED';
    } else if (currentHour < 17) {
      status = 'IN_PROGRESS';
      startTime = new Date();
      startTime.setHours(9, Math.floor(Math.random() * 30), 0, 0);

      // Calculate progress based on driver performance and time elapsed
      const hoursElapsed = (new Date().getTime() - startTime.getTime()) / (1000 * 60 * 60);
      const expectedStops = Math.min(Math.floor(hoursElapsed * driver.avgStopsPerHour), totalStops);

      // Add some variance
      completedStops = Math.max(0, expectedStops - Math.floor(Math.random() * 10));
      completedPackages = completedStops + Math.floor(Math.random() * 5);

      // Calculate behind schedule
      behindSchedule = Math.max(0, expectedStops - completedStops);

      // Determine color based on behind schedule
      if (behindSchedule >= 6) {
        statusColor = 'RED';
      } else if (behindSchedule >= 3) {
        statusColor = 'YELLOW';
      } else {
        statusColor = 'GREEN';
      }
    } else {
      status = 'COMPLETED';
      startTime = new Date();
      startTime.setHours(9, Math.floor(Math.random() * 30), 0, 0);
      completedStops = totalStops;
      completedPackages = totalPackages;
    }

    const route = await prisma.route.create({
      data: {
        routeCode: `DSC5-${area.name.substring(0, 2).toUpperCase()}-${i + 1}`,
        date: today,
        driverId: driver.id,
        area: area.name,
        status,
        totalStops,
        completedStops,
        totalPackages,
        completedPackages,
        currentLat: status === 'IN_PROGRESS' ? area.centerLat + (Math.random() - 0.5) * 0.02 : null,
        currentLng: status === 'IN_PROGRESS' ? area.centerLng + (Math.random() - 0.5) * 0.02 : null,
        startTime,
        behindSchedule,
        statusColor,
        isDummyData: true,
      },
    });

    routes.push(route);

    // Update driver status
    await prisma.driver.update({
      where: { id: driver.id },
      data: {
        status: status === 'IN_PROGRESS' ? 'ON_ROUTE' : status === 'COMPLETED' ? 'AVAILABLE' : 'ACTIVE',
      },
    });
  }
  console.log(`✅ Created ${routes.length} routes\n`);

  // Generate 3-5 VTO offers
  console.log('⏰ Creating VTO offers...');
  const vtoCount = 3 + Math.floor(Math.random() * 3);
  const vtoOffers = [];

  for (let i = 0; i < vtoCount; i++) {
    // Pick a random route
    const route = routes[Math.floor(Math.random() * routes.length)];
    const driver = drivers.find(d => d.id === route.driverId);

    if (driver) {
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + (12 + Math.floor(Math.random() * 12)));

      const vtoOffer = await prisma.vTOOffer.create({
        data: {
          routeId: route.id,
          driverId: driver.id,
          reason: [
            'Personal appointment',
            'Family emergency',
            'Sick leave',
            'Doctor appointment',
            'Personal day requested',
          ][Math.floor(Math.random() * 5)],
          offeredBy: 'System',
          expiresAt,
          status: 'PENDING',
          isDummyData: true,
        },
      });

      vtoOffers.push(vtoOffer);
    }
  }
  console.log(`✅ Created ${vtoOffers.length} VTO offers\n`);

  // Generate 2-3 rescue assignments for RED routes
  console.log('🚨 Creating rescue assignments...');
  const redRoutes = routes.filter(r => r.statusColor === 'RED');
  const rescueCount = Math.min(3, redRoutes.length);
  const rescueAssignments: any[] = [];

  for (let i = 0; i < rescueCount; i++) {
    const struggleRoute = redRoutes[i];
    const struggleDriver = drivers.find(d => d.id === struggleRoute.driverId);

    if (struggleDriver) {
      // Find a top performer in the same area
      const rescueDriver = drivers.find(
        d => d.performanceTier === 'TOP' &&
             d.specializations.includes(struggleRoute.area) &&
             d.id !== struggleDriver.id &&
             !rescueAssignments.some(ra => ra.rescueDriverId === d.id) // Not already assigned
      );

      if (rescueDriver) {
        const remainingPackages = struggleRoute.totalPackages - struggleRoute.completedPackages;
        const estimatedPackages = Math.ceil(remainingPackages / 2);

        const rescue = await prisma.rescueAssignment.create({
          data: {
            struggleRouteId: struggleRoute.id,
            struggleDriverId: struggleDriver.id,
            rescueDriverId: rescueDriver.id,
            estimatedPackages,
            reason: `${struggleRoute.behindSchedule} stops behind schedule`,
            transferLocationLat: struggleRoute.currentLat || 0,
            transferLocationLng: struggleRoute.currentLng || 0,
            estimatedArrivalTime: new Date(Date.now() + 30 * 60 * 1000), // 30 minutes from now
            isDummyData: true,
          },
        });

        rescueAssignments.push(rescue);
      }
    }
  }
  console.log(`✅ Created ${rescueAssignments.length} rescue assignments\n`);

  // Summary
  console.log('\n🎉 Sacramento DSP dummy data generation complete!\n');
  console.log('📊 Summary:');
  console.log(`   • ${drivers.length} drivers (${drivers.filter(d => d.performanceTier === 'TOP').length} TOP, ${drivers.filter(d => d.performanceTier === 'AVERAGE').length} AVERAGE, ${drivers.filter(d => d.performanceTier === 'STRUGGLING').length} STRUGGLING)`);
  console.log(`   • ${addresses.length} addresses across 3 areas`);
  console.log(`   • ${routes.length} routes for ${today.toDateString()}`);
  console.log(`     - ${routes.filter(r => r.statusColor === 'GREEN').length} GREEN, ${routes.filter(r => r.statusColor === 'YELLOW').length} YELLOW, ${routes.filter(r => r.statusColor === 'RED').length} RED`);
  console.log(`   • ${vtoOffers.length} pending VTO offers`);
  console.log(`   • ${rescueAssignments.length} active rescue assignments\n`);

  console.log('✨ Demo environment ready for testing!\n');
}

main()
  .catch((e) => {
    console.error('❌ Error generating dummy data:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
