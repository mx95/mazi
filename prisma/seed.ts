import {
  PrismaClient,
  UserRole,
  JourneyStatus,
  JourneyChildStatus,
  DriverStatus,
  VehicleStatus,
  RouteStatus,
  SubscriptionPlan,
  SubscriptionStatus,
  PaymentStatus,
  LocationType,
  GeofenceType,
  IncidentSeverity,
  IncidentStatus,
  IncidentType,
} from "@prisma/client";
import bcrypt from "bcryptjs";
import { generatePublicId } from "../src/lib/utils";

const prisma = new PrismaClient();

const LARNACA_COORDS = {
  schoolA: { lat: 34.9225, lng: 33.6233, name: "Larnaca Example Primary School A" },
  schoolB: { lat: 34.9180, lng: 33.6310, name: "Larnaca Example Primary School B" },
  football: { lat: 34.9280, lng: 33.6450, name: "Larnaca Football Academy" },
  swimming: { lat: 34.9150, lng: 33.6380, name: "Larnaca Swimming Centre" },
  music: { lat: 34.9200, lng: 33.6500, name: "Larnaca Music School" },
  lyceum: { lat: 34.9100, lng: 33.6280, name: "Example Lyceum" },
};

async function main() {
  console.log("🌱 Seeding RouteKid database...");

  await prisma.auditLog.deleteMany();
  await prisma.vehicleEvent.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.incident.deleteMany();
  await prisma.dropoffEvent.deleteMany();
  await prisma.pickupEvent.deleteMany();
  await prisma.journeyTimelineEvent.deleteMany();
  await prisma.journeyChild.deleteMany();
  await prisma.journey.deleteMany();
  await prisma.transportPlan.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.subscription.deleteMany();
  await prisma.authorizedPerson.deleteMany();
  await prisma.child.deleteMany();
  await prisma.routeStop.deleteMany();
  await prisma.route.deleteMany();
  await prisma.gpsPosition.deleteMany();
  await prisma.gpsDevice.deleteMany();
  await prisma.vehicleAssignment.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.geofence.deleteMany();
  await prisma.activityCentreProfile.deleteMany();
  await prisma.activityCentre.deleteMany();
  await prisma.school.deleteMany();
  await prisma.driverProfile.deleteMany();
  await prisma.parentProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.transportProvider.deleteMany();
  await prisma.organization.deleteMany();

  const passwordHash = await bcrypt.hash("demo1234", 10);

  const org = await prisma.organization.create({
    data: { name: "RouteKid Cyprus" },
  });

  const transportProvider = await prisma.transportProvider.create({
    data: { organizationId: org.id, name: "Larnaca Transport Services" },
  });

  const adminUser = await prisma.user.create({
    data: {
      email: "admin@routekid.cy",
      passwordHash,
      firstName: "Admin",
      lastName: "User",
      role: UserRole.ADMIN,
      phone: "+357 99 000001",
    },
  });

  const parentUser = await prisma.user.create({
    data: {
      email: "parent@routekid.cy",
      passwordHash,
      firstName: "Sotiris",
      lastName: "Demo",
      role: UserRole.PARENT,
      phone: "+357 99 123456",
    },
  });

  const parentProfile = await prisma.parentProfile.create({
    data: { userId: parentUser.id },
  });

  const driverUser1 = await prisma.user.create({
    data: {
      email: "driver@routekid.cy",
      passwordHash,
      firstName: "Andreas",
      lastName: "Driver",
      role: UserRole.DRIVER,
      phone: "+357 99 234567",
    },
  });

  const driverProfile1 = await prisma.driverProfile.create({
    data: {
      userId: driverUser1.id,
      driverPublicId: "DRV-ANDREAS",
      transportProviderId: transportProvider.id,
      status: DriverStatus.ON_ROUTE,
    },
  });

  const driverUser2 = await prisma.user.create({
    data: {
      email: "christos@routekid.cy",
      passwordHash,
      firstName: "Christos",
      lastName: "Driver",
      role: UserRole.DRIVER,
      phone: "+357 99 345678",
    },
  });

  const driverProfile2 = await prisma.driverProfile.create({
    data: {
      userId: driverUser2.id,
      driverPublicId: "DRV-CHRISTOS",
      transportProviderId: transportProvider.id,
      status: DriverStatus.AVAILABLE,
    },
  });

  const schoolA = await prisma.school.create({
    data: {
      name: "Larnaca Example Primary School",
      address: "28 Oktovriou, Larnaca",
      latitude: LARNACA_COORDS.schoolA.lat,
      longitude: LARNACA_COORDS.schoolA.lng,
    },
  });

  const schoolB = await prisma.school.create({
    data: {
      name: "Example Lyceum",
      address: "Archbishop Makarios III, Larnaca",
      latitude: LARNACA_COORDS.lyceum.lat,
      longitude: LARNACA_COORDS.lyceum.lng,
    },
  });

  const footballCentre = await prisma.activityCentre.create({
    data: {
      name: "Larnaca Football Academy",
      address: "Faneromeni Ave, Larnaca",
      latitude: LARNACA_COORDS.football.lat,
      longitude: LARNACA_COORDS.football.lng,
    },
  });

  const swimmingCentre = await prisma.activityCentre.create({
    data: {
      name: "Larnaca Swimming Centre",
      address: "Finikoudes Beach Rd, Larnaca",
      latitude: LARNACA_COORDS.swimming.lat,
      longitude: LARNACA_COORDS.swimming.lng,
    },
  });

  const musicSchool = await prisma.activityCentre.create({
    data: {
      name: "Larnaca Music School",
      address: "Grigori Afxentiou, Larnaca",
      latitude: LARNACA_COORDS.music.lat,
      longitude: LARNACA_COORDS.music.lng,
    },
  });

  const activityCentreUser = await prisma.user.create({
    data: {
      email: "activity@routekid.cy",
      passwordHash,
      firstName: "Elena",
      lastName: "Papadopoulou",
      role: UserRole.ACTIVITY_CENTRE,
      phone: "+357 99 456789",
    },
  });

  await prisma.activityCentreProfile.create({
    data: {
      userId: activityCentreUser.id,
      activityCentreId: footballCentre.id,
    },
  });

  const vehicle12 = await prisma.vehicle.create({
    data: {
      vehiclePublicId: "12",
      registration: "CYX 123",
      make: "Toyota",
      model: "Proace",
      capacity: 12,
      transportProviderId: transportProvider.id,
      status: VehicleStatus.ON_ROUTE,
    },
  });

  const vehicle15 = await prisma.vehicle.create({
    data: {
      vehiclePublicId: "15",
      registration: "CYX 456",
      make: "Ford",
      model: "Transit",
      capacity: 15,
      transportProviderId: transportProvider.id,
      status: VehicleStatus.AVAILABLE,
    },
  });

  const gps12 = await prisma.gpsDevice.create({
    data: { deviceId: "GPS-0012", vehicleId: vehicle12.id, status: "ONLINE" },
  });

  const gps15 = await prisma.gpsDevice.create({
    data: { deviceId: "GPS-0015", vehicleId: vehicle15.id, status: "ONLINE" },
  });

  await prisma.gpsPosition.create({
    data: {
      gpsDeviceId: gps12.id,
      latitude: LARNACA_COORDS.schoolA.lat,
      longitude: LARNACA_COORDS.schoolA.lng,
      speed: 0,
    },
  });

  await prisma.gpsPosition.create({
    data: {
      gpsDeviceId: gps15.id,
      latitude: LARNACA_COORDS.swimming.lat,
      longitude: LARNACA_COORDS.swimming.lng,
      speed: 0,
    },
  });

  await prisma.vehicleAssignment.create({
    data: { vehicleId: vehicle12.id, driverId: driverProfile1.id },
  });

  await prisma.geofence.create({
    data: {
      name: "School A Geofence",
      type: GeofenceType.SCHOOL,
      latitude: LARNACA_COORDS.schoolA.lat,
      longitude: LARNACA_COORDS.schoolA.lng,
      radius: 150,
      entityId: schoolA.id,
    },
  });

  await prisma.geofence.create({
    data: {
      name: "Football Academy Geofence",
      type: GeofenceType.ACTIVITY_CENTRE,
      latitude: LARNACA_COORDS.football.lat,
      longitude: LARNACA_COORDS.football.lng,
      radius: 150,
      activityCentreId: footballCentre.id,
    },
  });

  const demoRoute = await prisma.route.create({
    data: {
      name: "Larnaca School Cluster → Football Academy",
      transportProviderId: transportProvider.id,
      driverId: driverProfile1.id,
      vehicleId: vehicle12.id,
      destinationName: LARNACA_COORDS.football.name,
      destinationLat: LARNACA_COORDS.football.lat,
      destinationLng: LARNACA_COORDS.football.lng,
      daysOfWeek: "1,2,3,4,5",
      pickupTime: "13:20",
      expectedArrival: "14:10",
      capacity: 12,
      status: RouteStatus.SCHEDULED,
      stops: {
        create: [
          {
            name: LARNACA_COORDS.schoolA.name,
            latitude: LARNACA_COORDS.schoolA.lat,
            longitude: LARNACA_COORDS.schoolA.lng,
            stopOrder: 1,
            pickupTime: "13:25",
          },
          {
            name: LARNACA_COORDS.schoolB.name,
            latitude: LARNACA_COORDS.schoolB.lat,
            longitude: LARNACA_COORDS.schoolB.lng,
            stopOrder: 2,
            pickupTime: "13:40",
          },
        ],
      },
    },
  });

  const swimmingRoute = await prisma.route.create({
    data: {
      name: "Larnaca Schools → Swimming Centre",
      transportProviderId: transportProvider.id,
      driverId: driverProfile2.id,
      vehicleId: vehicle15.id,
      destinationName: LARNACA_COORDS.swimming.name,
      destinationLat: LARNACA_COORDS.swimming.lat,
      destinationLng: LARNACA_COORDS.swimming.lng,
      daysOfWeek: "2,4",
      pickupTime: "15:00",
      expectedArrival: "15:45",
      capacity: 15,
      status: RouteStatus.SCHEDULED,
      stops: {
        create: [
          {
            name: LARNACA_COORDS.schoolA.name,
            latitude: LARNACA_COORDS.schoolA.lat,
            longitude: LARNACA_COORDS.schoolA.lng,
            stopOrder: 1,
            pickupTime: "15:05",
          },
        ],
      },
    },
  });

  const childNames = [
    { first: "Maria", last: "Demo", age: 9, school: schoolA },
    { first: "Andreas", last: "Demo", age: 11, school: schoolB },
    { first: "Sofia", last: "Michaelides", age: 8, school: schoolA },
    { first: "Nikos", last: "Constantinou", age: 10, school: schoolA },
    { first: "Elena", last: "Georgiou", age: 9, school: schoolA },
    { first: "Christos", last: "Ioannou", age: 12, school: schoolB },
    { first: "Anna", last: "Demetriou", age: 7, school: schoolA },
    { first: "George", last: "Panayi", age: 11, school: schoolB },
    { first: "Despina", last: "Louka", age: 10, school: schoolA },
    { first: "Michalis", last: "Savva", age: 9, school: schoolA },
    { first: "Katerina", last: "Theodorou", age: 8, school: schoolA },
    { first: "Petros", last: "Antoniou", age: 12, school: schoolB },
    { first: "Irini", last: "Charalambous", age: 10, school: schoolA },
    { first: "Alexandros", last: "Nicolaou", age: 11, school: schoolB },
    { first: "Chloe", last: "Markou", age: 9, school: schoolA },
  ];

  const children = [];
  for (const c of childNames) {
    const dob = new Date();
    dob.setFullYear(dob.getFullYear() - c.age);
    const isDemoChild = c.last === "Demo";
    const child = await prisma.child.create({
      data: {
        publicId: generatePublicId("RK-CHILD"),
        nfcIdentifier: `RK-NFC-${c.first.toUpperCase().slice(0, 3)}`,
        parentId: parentProfile.id,
        schoolId: c.school.id,
        firstName: c.first,
        lastName: c.last,
        dateOfBirth: dob,
        emergencyContact: isDemoChild ? "+357 99 123456" : "+357 99 000000",
      },
    });
    children.push(child);

    await prisma.authorizedPerson.create({
      data: {
        childId: child.id,
        firstName: "Sotiris",
        lastName: "Demo",
        relationship: "Parent",
        phone: "+357 99 123456",
        publicId: generatePublicId("RK-AUTH"),
      },
    });
  }

  const maria = children[0];
  const andreasChild = children[1];

  for (const child of children.slice(0, 8)) {
    await prisma.transportPlan.create({
      data: {
        childId: child.id,
        routeId: demoRoute.id,
        activityCentreId: footballCentre.id,
        originType: LocationType.SCHOOL,
        destinationType: LocationType.ACTIVITY_CENTRE,
        originName: LARNACA_COORDS.schoolA.name,
        destinationName: LARNACA_COORDS.football.name,
        daysOfWeek: "1,2,3,4,5",
        pickupWindowStart: "13:20",
        pickupWindowEnd: "13:45",
        arrivalTime: "14:10",
        startDate: new Date(),
        planType: SubscriptionPlan.STANDARD,
      },
    });
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const demoJourney = await prisma.journey.create({
    data: {
      routeId: demoRoute.id,
      driverId: driverProfile1.id,
      vehicleId: vehicle12.id,
      scheduledDate: today,
      pickupTime: "13:20",
      expectedArrival: "14:10",
      status: JourneyStatus.DRIVER_ASSIGNED,
      originName: LARNACA_COORDS.schoolA.name,
      destinationName: LARNACA_COORDS.football.name,
      eta: "14:10",
    },
  });

  const journeyChildrenData: { childId: string; status: JourneyChildStatus }[] = [
    { childId: maria.id, status: JourneyChildStatus.WAITING },
    { childId: andreasChild.id, status: JourneyChildStatus.WAITING },
    ...children.slice(2, 8).map((c) => ({
      childId: c.id,
      status: JourneyChildStatus.WAITING as JourneyChildStatus,
    })),
  ];

  for (const jc of journeyChildrenData) {
    await prisma.journeyChild.create({
      data: { journeyId: demoJourney.id, ...jc },
    });
  }

  await prisma.journeyTimelineEvent.create({
    data: {
      journeyId: demoJourney.id,
      title: "Journey scheduled",
      description: "Route assigned for today",
      actorName: "System",
    },
  });

  const swimmingJourney = await prisma.journey.create({
    data: {
      routeId: swimmingRoute.id,
      driverId: driverProfile2.id,
      vehicleId: vehicle15.id,
      scheduledDate: today,
      pickupTime: "15:00",
      expectedArrival: "15:45",
      status: JourneyStatus.SCHEDULED,
      originName: LARNACA_COORDS.schoolA.name,
      destinationName: LARNACA_COORDS.swimming.name,
      eta: "15:45",
    },
  });

  for (const child of children.slice(8, 12)) {
    await prisma.journeyChild.create({
      data: {
        journeyId: swimmingJourney.id,
        childId: child.id,
        status: JourneyChildStatus.WAITING,
      },
    });
  }

  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  await prisma.journey.create({
    data: {
      routeId: demoRoute.id,
      driverId: driverProfile1.id,
      vehicleId: vehicle12.id,
      scheduledDate: tomorrow,
      pickupTime: "13:20",
      expectedArrival: "14:10",
      status: JourneyStatus.SCHEDULED,
      originName: LARNACA_COORDS.schoolA.name,
      destinationName: LARNACA_COORDS.football.name,
      children: {
        create: [{ childId: maria.id }, { childId: andreasChild.id }],
      },
    },
  });

  const yesterday = new Date(today);
  yesterday.setDate(yesterday.getDate() - 1);
  const pastJourney = await prisma.journey.create({
    data: {
      routeId: demoRoute.id,
      driverId: driverProfile1.id,
      vehicleId: vehicle12.id,
      scheduledDate: yesterday,
      pickupTime: "13:20",
      expectedArrival: "14:10",
      status: JourneyStatus.COMPLETED,
      originName: LARNACA_COORDS.schoolA.name,
      destinationName: LARNACA_COORDS.football.name,
      children: {
        create: journeyChildrenData.map((jc) => ({
          childId: jc.childId,
          status: JourneyChildStatus.DROPPED_OFF,
        })),
      },
    },
  });

  await prisma.journeyTimelineEvent.createMany({
    data: [
      { journeyId: pastJourney.id, title: "Driver arrived at school", location: LARNACA_COORDS.schoolA.name, actorName: "Andreas Driver" },
      { journeyId: pastJourney.id, title: "Maria picked up", location: LARNACA_COORDS.schoolA.name, actorName: "Andreas Driver", verificationMethod: "QR" },
      { journeyId: pastJourney.id, title: "Journey started", location: LARNACA_COORDS.schoolA.name, actorName: "Andreas Driver" },
      { journeyId: pastJourney.id, title: "Arrived at Football Academy", location: LARNACA_COORDS.football.name, actorName: "Andreas Driver" },
      { journeyId: pastJourney.id, title: "Maria handed over", location: LARNACA_COORDS.football.name, actorName: "Football Academy", verificationMethod: "QR" },
    ],
  });

  await prisma.subscription.create({
    data: {
      parentId: parentProfile.id,
      plan: SubscriptionPlan.STANDARD,
      status: SubscriptionStatus.ACTIVE,
      price: 299,
      nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.payment.create({
    data: {
      parentId: parentProfile.id,
      amount: 299,
      status: PaymentStatus.PAID,
      method: "demo",
      brand: "Visa",
      last4: "4242",
      paidAt: new Date(),
    },
  });

  await prisma.incident.create({
    data: {
      journeyId: pastJourney.id,
      childId: children[5].id,
      driverId: driverProfile1.id,
      vehicleId: vehicle12.id,
      type: IncidentType.TRAFFIC_DELAY,
      severity: IncidentSeverity.LOW,
      description: "Minor traffic delay on Faneromeni Ave",
      status: IncidentStatus.RESOLVED,
      location: "Faneromeni Ave, Larnaca",
    },
  });

  await prisma.incident.create({
    data: {
      driverId: driverProfile2.id,
      vehicleId: vehicle15.id,
      type: IncidentType.VEHICLE_PROBLEM,
      severity: IncidentSeverity.MEDIUM,
      description: "Tyre pressure warning light",
      status: IncidentStatus.OPEN,
      location: "Larnaca depot",
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: parentUser.id,
        title: "Journey scheduled",
        message: "Maria's journey to Football Academy is scheduled for today at 13:20.",
      },
      {
        userId: parentUser.id,
        title: "Driver assigned",
        message: "Andreas will be driving Vehicle 12 for today's route.",
      },
    ],
  });

  console.log("✅ Seed complete!");
  console.log("\nDemo credentials (password: demo1234):");
  console.log("  Parent:          parent@routekid.cy");
  console.log("  Driver:          driver@routekid.cy");
  console.log("  Admin:           admin@routekid.cy");
  console.log("  Activity Centre: activity@routekid.cy");
  console.log(`\nMaria QR token: ${maria.publicId}`);
  console.log(`Demo journey ID: ${demoJourney.id}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
