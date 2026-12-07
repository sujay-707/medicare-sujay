
import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma.js";

const DEFAULT_PASSWORD = "MediCare@123";

const date = (value) => new Date(`${value}T00:00:00.000Z`);

const time = (value) => new Date(`1970-01-01T${value}:00.000Z`);

async function ensureUser(data, passwordHash) {
  return prisma.user.upsert({
    where: { email: data.email },
    update: {},
    create: {
      ...data,
      passwordHash,
      isActive: true,
    },
  });
}

async function main() {
  console.log("Starting MediCare database seed...");

  const passwordHash = await bcrypt.hash(DEFAULT_PASSWORD, 12);

  // --------------------------------------------------
  // 1. ADMIN ACCOUNT
  // --------------------------------------------------

  await prisma.user.upsert({
    where: { email: "admin@medicare.in" },
    update: {},
    create: {
      name: "MediCare Admin",
      email: "admin@medicare.in",
      passwordHash,
      role: "ADMIN",
      isActive: true,
    },
  });

  // --------------------------------------------------
  // 2. ADDITIONAL DOCTORS
  // --------------------------------------------------

  const doctorData = [
    {
      name: "Dr. Meera Nair",
      email: "meera@medicare.in",
      phone: "9876501001",
      specialization: "Pediatrics",
      qualifications: "MBBS, MD Pediatrics",
      experienceYears: 9,
      consultationFee: 650,
      bio: "Experienced pediatrician providing child healthcare.",
    },
    {
      name: "Dr. Vikram Desai",
      email: "vikram@medicare.in",
      phone: "9876501002",
      specialization: "Orthopedics",
      qualifications: "MBBS, MS Orthopedics",
      experienceYears: 12,
      consultationFee: 800,
      bio: "Specialist in bone and joint care.",
    },
    {
      name: "Dr. Neha Kulkarni",
      email: "neha@medicare.in",
      phone: "9876501003",
      specialization: "Neurology",
      qualifications: "MBBS, DM Neurology",
      experienceYears: 8,
      consultationFee: 750,
      bio: "Neurologist specializing in nervous system disorders.",
    },
    {
      name: "Dr. Arjun Reddy",
      email: "arjun@medicare.in",
      phone: "9876501004",
      specialization: "General Medicine",
      qualifications: "MBBS, MD General Medicine",
      experienceYears: 10,
      consultationFee: 550,
      bio: "General physician focused on preventive healthcare.",
    },
  ];

  const doctors = [];

  for (const data of doctorData) {
    const user = await ensureUser(
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: "DOCTOR",
      },
      passwordHash
    );

    const profile = await prisma.doctorProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        specialization: data.specialization,
        qualifications: data.qualifications,
        experienceYears: data.experienceYears,
        consultationFee: data.consultationFee,
        bio: data.bio,
        isAvailable: true,
      },
    });

    doctors.push(profile);
  }

  // --------------------------------------------------
  // 3. DOCTOR AVAILABILITY
  // --------------------------------------------------

  for (const doctor of doctors) {
    for (const dayOfWeek of ["TUESDAY", "WEDNESDAY"]) {
      await prisma.doctorAvailability.upsert({
        where: {
          doctorId_dayOfWeek: {
            doctorId: doctor.id,
            dayOfWeek,
          },
        },
        update: {},
        create: {
          doctorId: doctor.id,
          dayOfWeek,
          startTime: time("09:00"),
          endTime: time("13:00"),
          slotDuration: 30,
          isAvailable: true,
        },
      });
    }
  }

  // --------------------------------------------------
  // 4. ADDITIONAL PATIENTS
  // --------------------------------------------------

  const patientData = [
    {
      name: "Kavya Rao",
      email: "kavya@medicare.in",
      phone: "9876502001",
      gender: "FEMALE",
      bloodGroup: "A_POSITIVE",
      dateOfBirth: date("1998-05-14"),
      address: "Bengaluru, Karnataka",
      allergies: "None reported",
    },
    {
      name: "Rohan Patil",
      email: "rohan@medicare.in",
      phone: "9876502002",
      gender: "MALE",
      bloodGroup: "B_POSITIVE",
      dateOfBirth: date("1995-08-21"),
      address: "Hubballi, Karnataka",
      allergies: "Penicillin",
    },
    {
      name: "Sneha Joshi",
      email: "sneha@medicare.in",
      phone: "9876502003",
      gender: "FEMALE",
      bloodGroup: "O_POSITIVE",
      dateOfBirth: date("2000-02-11"),
      address: "Dharwad, Karnataka",
      allergies: "None reported",
    },
    {
      name: "Aditya Kulkarni",
      email: "aditya@medicare.in",
      phone: "9876502004",
      gender: "MALE",
      bloodGroup: "AB_POSITIVE",
      dateOfBirth: date("1997-11-03"),
      address: "Pune, Maharashtra",
      allergies: "Dust allergy",
    },
    {
      name: "Pooja Shetty",
      email: "pooja@medicare.in",
      phone: "9876502005",
      gender: "FEMALE",
      bloodGroup: "O_NEGATIVE",
      dateOfBirth: date("1999-07-19"),
      address: "Mangaluru, Karnataka",
      allergies: "None reported",
    },
  ];

  const patients = [];

  for (const data of patientData) {
    const user = await ensureUser(
      {
        name: data.name,
        email: data.email,
        phone: data.phone,
        role: "PATIENT",
      },
      passwordHash
    );

    const profile = await prisma.patientProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        gender: data.gender,
        bloodGroup: data.bloodGroup,
        dateOfBirth: data.dateOfBirth,
        address: data.address,
        allergies: data.allergies,
        emergencyContact: data.phone,
      },
    });

    patients.push(profile);
  }

  // --------------------------------------------------
  // 5. ADDITIONAL MEDICINES
  // --------------------------------------------------

  const medicineData = [
    {
      name: "Aspirin",
      category: "Pain Relief",
      genericName: "Acetylsalicylic Acid",
      brandName: "Ecosprin",
      sku: "MED-SEED-001",
      dosageForm: "TABLET",
      strength: "75 mg",
      description: "Synthetic seed inventory record.",
      price: 25,
      stock: 0,
      reorderLevel: 10,
      expiryDate: date("2027-10-31"),
    },
    {
      name: "Cetirizine",
      category: "Antihistamine",
      genericName: "Cetirizine",
      brandName: "Cetzine",
      sku: "MED-SEED-002",
      dosageForm: "TABLET",
      strength: "10 mg",
      description: "Antihistamine medicine.",
      price: 35,
      stock: 4,
      reorderLevel: 10,
      expiryDate: date("2027-08-31"),
    },
    {
      name: "Azithromycin",
      category: "Antibiotic",
      genericName: "Azithromycin",
      brandName: "Azithral",
      sku: "MED-SEED-003",
      dosageForm: "TABLET",
      strength: "500 mg",
      description: "Antibiotic medicine.",
      price: 95,
      stock: 35,
      reorderLevel: 10,
      expiryDate: date("2027-12-31"),
    },
    {
      name: "Vitamin C",
      category: "Supplement",
      genericName: "Ascorbic Acid",
      brandName: "Limcee",
      sku: "MED-SEED-004",
      dosageForm: "TABLET",
      strength: "500 mg",
      description: "Vitamin C supplement.",
      price: 30,
      stock: 80,
      reorderLevel: 15,
      expiryDate: date("2028-04-30"),
    },
    {
      name: "Ibuprofen",
      category: "Pain Relief",
      genericName: "Ibuprofen",
      brandName: "Brufen",
      sku: "MED-SEED-005",
      dosageForm: "TABLET",
      strength: "400 mg",
      description: "Anti-inflammatory medicine.",
      price: 45,
      stock: 6,
      reorderLevel: 10,
      expiryDate: date("2027-09-30"),
    },
    {
      name: "Metformin",
      category: "Diabetes",
      genericName: "Metformin",
      brandName: "Glycomet",
      sku: "MED-SEED-006",
      dosageForm: "TABLET",
      strength: "500 mg",
      description: "Medicine for blood glucose management.",
      price: 55,
      stock: 120,
      reorderLevel: 20,
      expiryDate: date("2028-02-29"),
    },
    {
      name: "Amoxicillin",
      category: "Antibiotic",
      genericName: "Amoxicillin",
      brandName: "Mox",
      sku: "MED-SEED-007",
      dosageForm: "CAPSULE",
      strength: "500 mg",
      description: "Antibiotic medicine.",
      price: 70,
      stock: 0,
      reorderLevel: 10,
      expiryDate: date("2027-06-30"),
    },
    {
      name: "ORS",
      category: "Electrolyte",
      genericName: "Oral Rehydration Salts",
      brandName: "Electral",
      sku: "MED-SEED-008",
      dosageForm: "OTHER",
      strength: "21 g",
      description: "Oral rehydration salts.",
      price: 22,
      stock: 50,
      reorderLevel: 10,
      expiryDate: date("2027-11-30"),
    },
    {
      name: "Omeprazole",
      category: "Gastrointestinal",
      genericName: "Omeprazole",
      brandName: "Omez",
      sku: "MED-SEED-009",
      dosageForm: "CAPSULE",
      strength: "20 mg",
      description: "Gastric acid reduction medicine.",
      price: 40,
      stock: 7,
      reorderLevel: 10,
      expiryDate: date("2026-11-30"),
    },
    {
      name: "Calcium Supplement",
      category: "Supplement",
      genericName: "Calcium Carbonate",
      brandName: "Shelcal",
      sku: "MED-SEED-010",
      dosageForm: "TABLET",
      strength: "500 mg",
      description: "Calcium supplement.",
      price: 65,
      stock: 45,
      reorderLevel: 10,
      expiryDate: date("2026-12-20"),
    },
  ];

  const medicines = [];

  for (const data of medicineData) {
    const medicine = await prisma.medicine.upsert({
      where: { sku: data.sku },
      update: {},
      create: {
        ...data,
        isActive: true,
      },
    });

    medicines.push(medicine);
  }

  // --------------------------------------------------
  // 6. ADDITIONAL LAB TESTS
  // --------------------------------------------------

  const labTestData = [
    {
      name: "Liver Function Test",
      code: "LFT-SEED",
      description: "Measures liver health indicators.",
      price: 650,
      preparationInstructions: "Follow laboratory fasting instructions.",
      turnaroundHours: 24,
    },
    {
      name: "Thyroid Profile",
      code: "THYROID-SEED",
      description: "Measures thyroid hormone levels.",
      price: 550,
      preparationInstructions: "Follow laboratory instructions.",
      turnaroundHours: 24,
    },
    {
      name: "Vitamin D Test",
      code: "VITD-SEED",
      description: "Measures Vitamin D levels.",
      price: 800,
      preparationInstructions: "No special preparation unless advised.",
      turnaroundHours: 48,
    },
  ];

  for (const data of labTestData) {
    await prisma.labTest.upsert({
      where: { code: data.code },
      update: {},
      create: {
        ...data,
        isActive: true,
      },
    });
  }

  // --------------------------------------------------
  // 7. ADDITIONAL APPOINTMENTS
  // --------------------------------------------------

  const appointmentData = [
    {
      patient: 0,
      doctor: 0,
      appointmentDate: "2026-11-24",
      slotTime: "09:00",
      endTime: "09:30",
      status: "COMPLETED",
      reason: "Routine health consultation",
    },
    {
      patient: 1,
      doctor: 1,
      appointmentDate: "2026-11-25",
      slotTime: "10:00",
      endTime: "10:30",
      status: "COMPLETED",
      reason: "Joint pain consultation",
    },
    {
      patient: 2,
      doctor: 2,
      appointmentDate: "2026-12-01",
      slotTime: "11:00",
      endTime: "11:30",
      status: "COMPLETED",
      reason: "Neurological consultation",
    },
    {
      patient: 3,
      doctor: 0,
      appointmentDate: "2026-12-08",
      slotTime: "09:00",
      endTime: "09:30",
      status: "CONFIRMED",
      reason: "General health checkup",
    },
    {
      patient: 4,
      doctor: 1,
      appointmentDate: "2026-12-15",
      slotTime: "10:00",
      endTime: "10:30",
      status: "CONFIRMED",
      reason: "Orthopedic follow-up",
    },
    {
      patient: 0,
      doctor: 2,
      appointmentDate: "2026-11-24",
      slotTime: "12:00",
      endTime: "12:30",
      status: "CANCELLED",
      reason: "Patient requested cancellation",
    },
    {
      patient: 1,
      doctor: 3,
      appointmentDate: "2026-11-25",
      slotTime: "12:00",
      endTime: "12:30",
      status: "CANCELLED",
      reason: "Appointment cancelled by patient",
    },
  ];

  const appointments = [];

  for (const data of appointmentData) {
    const patient = patients[data.patient];
    const doctor = doctors[data.doctor];

    const appointmentDate = date(data.appointmentDate);
    const slotTime = time(data.slotTime);

    let appointment = await prisma.appointment.findFirst({
      where: {
        patientId: patient.id,
        doctorId: doctor.id,
        appointmentDate,
        slotTime,
      },
    });

    if (!appointment) {
      appointment = await prisma.appointment.create({
        data: {
          patientId: patient.id,
          doctorId: doctor.id,
          appointmentDate,
          slotTime,
          endTime: time(data.endTime),
          status: data.status,
          reason: data.reason,
        },
      });
    }

    appointments.push(appointment);
  }

  // --------------------------------------------------
  // 8. ADDITIONAL PRESCRIPTIONS
  // --------------------------------------------------

  const completedAppointments = appointments.filter(
    (appointment) => appointment.status === "COMPLETED"
  );

  const prescriptionData = [
    {
      appointment: 0,
      notes: "Take medicines according to the prescribed schedule.",
      items: [
        {
          medicine: 1,
          dose: "1 tablet",
          frequency: "Once daily",
          duration: "5 days",
          quantity: 5,
          instructions: "Take after food.",
        },
        {
          medicine: 3,
          dose: "1 tablet",
          frequency: "Once daily",
          duration: "10 days",
          quantity: 10,
          instructions: "Take after food.",
        },
      ],
    },
    {
      appointment: 1,
      notes: "Follow the prescribed medication schedule.",
      items: [
        {
          medicine: 4,
          dose: "1 tablet",
          frequency: "Twice daily",
          duration: "5 days",
          quantity: 10,
          instructions: "Take after food.",
        },
        {
          medicine: 8,
          dose: "1 capsule",
          frequency: "Once daily",
          duration: "5 days",
          quantity: 5,
          instructions: "Take before food.",
        },
      ],
    },
    {
      appointment: 2,
      notes: "Follow up as advised by the doctor.",
      items: [
        {
          medicine: 5,
          dose: "1 tablet",
          frequency: "Twice daily",
          duration: "7 days",
          quantity: 14,
          instructions: "Take after food.",
        },
        {
          medicine: 3,
          dose: "1 tablet",
          frequency: "Once daily",
          duration: "7 days",
          quantity: 7,
          instructions: "Take after food.",
        },
      ],
    },
  ];

  for (const data of prescriptionData) {
    const appointment = completedAppointments[data.appointment];

    const existing = await prisma.prescription.findUnique({
      where: { appointmentId: appointment.id },
    });

    if (!existing) {
      await prisma.prescription.create({
        data: {
          appointmentId: appointment.id,
          doctorId: appointment.doctorId,
          patientId: appointment.patientId,
          notes: data.notes,
          status: "PENDING",
          items: {
            create: data.items.map((item) => ({
              medicineId: medicines[item.medicine].id,
              dose: item.dose,
              frequency: item.frequency,
              duration: item.duration,
              quantity: item.quantity,
              instructions: item.instructions,
            })),
          },
        },
      });
    }
  }

  // --------------------------------------------------
  // 9. FINAL DATABASE COUNTS
  // --------------------------------------------------

  const [
    users,
    doctorCount,
    patientCount,
    medicineCount,
    appointmentCount,
    labTestCount,
    prescriptionCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.doctorProfile.count(),
    prisma.patientProfile.count(),
    prisma.medicine.count(),
    prisma.appointment.count(),
    prisma.labTest.count(),
    prisma.prescription.count(),
  ]);

  console.log("\nMediCare seed completed successfully!");
  console.table({
    Users: users,
    Doctors: doctorCount,
    Patients: patientCount,
    Medicines: medicineCount,
    Appointments: appointmentCount,
    LabTests: labTestCount,
    Prescriptions: prescriptionCount,
  });

  console.log(`\nSeed account password for newly created accounts: ${DEFAULT_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error("\nMediCare seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
