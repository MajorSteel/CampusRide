import { PrismaClient, Role, VerificationStatus, RideStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Start seeding...');

  // 1. Create admin user
  const admin = await prisma.user.upsert({
    where: { email: 'admin@campus.edu' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@campus.edu',
      passwordHash: 'hashed_password_placeholder', // Normally use bcrypt
      phone: '0000000000',
      role: Role.ADMIN,
    },
  });

  console.log(`Created admin: ${admin.name}`);

  // 2. Create passengers
  const passenger1 = await prisma.user.upsert({
    where: { email: 'student1@campus.edu' },
    update: {},
    create: {
      name: 'Alice Smith',
      email: 'student1@campus.edu',
      passwordHash: 'hashed_password_placeholder',
      phone: '1111111111',
      role: Role.PASSENGER,
    },
  });

  const passenger2 = await prisma.user.upsert({
    where: { email: 'student2@campus.edu' },
    update: {},
    create: {
      name: 'Bob Johnson',
      email: 'student2@campus.edu',
      passwordHash: 'hashed_password_placeholder',
      phone: '2222222222',
      role: Role.PASSENGER,
    },
  });

  console.log('Created passengers: Alice, Bob');

  // 3. Create driver 1 with profile and vehicle
  const driverUser1 = await prisma.user.upsert({
    where: { email: 'driver1@campus.edu' },
    update: {},
    create: {
      name: 'Charlie Driver',
      email: 'driver1@campus.edu',
      passwordHash: 'hashed_password_placeholder',
      phone: '3333333333',
      role: Role.DRIVER,
      driverProfile: {
        create: {
          licenseNumber: 'DL12345',
          verificationStatus: VerificationStatus.APPROVED,
          isOnline: true,
          currentLat: 29.8649, // Roorkee lat
          currentLng: 77.8966, // Roorkee lng
          vehicle: {
            create: {
              make: 'Mahindra',
              model: 'e-Alfa Mini',
              licensePlate: 'UK 17 ER 0001',
              capacity: 4,
            },
          },
        },
      },
    },
  });

  // 4. Create driver 2 with profile and vehicle
  const driverUser2 = await prisma.user.upsert({
    where: { email: 'driver2@campus.edu' },
    update: {},
    create: {
      name: 'Dave Driver',
      email: 'driver2@campus.edu',
      passwordHash: 'hashed_password_placeholder',
      phone: '4444444444',
      role: Role.DRIVER,
      driverProfile: {
        create: {
          licenseNumber: 'DL67890',
          verificationStatus: VerificationStatus.APPROVED,
          isOnline: false,
          currentLat: 29.8650,
          currentLng: 77.8960,
          vehicle: {
            create: {
              make: 'Kinetic',
              model: 'Safar Smart',
              licensePlate: 'UK 17 ER 0002',
              capacity: 4,
            },
          },
        },
      },
    },
  });

  console.log('Created drivers: Charlie, Dave');

  // Fetch driver profiles to get their IDs
  const driver1Profile = await prisma.driver.findUnique({ where: { userId: driverUser1.id } });
  const driver2Profile = await prisma.driver.findUnique({ where: { userId: driverUser2.id } });

  if (!driver1Profile || !driver2Profile) {
    throw new Error('Driver profiles not found');
  }

  // 5. Create some past ride records
  const ride1 = await prisma.ride.create({
    data: {
      passengerId: passenger1.id,
      driverId: driver1Profile.id,
      pickupLat: 29.8630,
      pickupLng: 77.8970,
      pickupAddress: 'Main Gate',
      dropoffLat: 29.8660,
      dropoffLng: 77.8950,
      dropoffAddress: 'Library',
      status: RideStatus.COMPLETED,
      fare: 20.0,
      distance: 1.5,
      duration: 300, // 5 mins
      statusHistory: {
        create: [
          { status: RideStatus.REQUESTED },
          { status: RideStatus.ACCEPTED },
          { status: RideStatus.IN_PROGRESS },
          { status: RideStatus.COMPLETED },
        ],
      },
      rating: {
        create: {
          raterId: passenger1.id,
          rateeId: driverUser1.id,
          score: 5,
          feedback: 'Great ride, on time!',
        },
      },
    },
  });

  console.log(`Created ride 1: ${ride1.id}`);

  console.log('Seeding finished.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
