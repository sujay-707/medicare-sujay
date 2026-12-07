import { prisma } from "../lib/prisma.js";
import { createPrescriptionSchema } from "../validators/prescription.validator.js";

// Shared prescription details for pharmacist responses
const pharmacistPrescriptionInclude = {
  patient: {
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
    },
  },
  doctor: {
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  },
  appointment: {
    select: {
      id: true,
      appointmentDate: true,
      slotTime: true,
      status: true,
      reason: true,
    },
  },
  items: {
    include: {
      medicine: {
        select: {
          id: true,
          name: true,
          category: true,
          strength: true,
          dosageForm: true,
          stock: true,
          price: true,
          expiryDate: true,
        },
      },
    },
  },
};

// =====================================================
// CREATE PRESCRIPTION
// POST /api/prescriptions
// DOCTOR ONLY
// =====================================================

export const createPrescription = async (req, res) => {
  try {
    const validation = createPrescriptionSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription details",
        errors: validation.error.issues,
      });
    }

    const { appointmentId, notes, items } = validation.data;

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
      select: { id: true },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    const appointment = await prisma.appointment.findUnique({
      where: {
        id: appointmentId,
      },
      select: {
        id: true,
        doctorId: true,
        patientId: true,
        status: true,
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.doctorId !== doctor.id) {
      return res.status(403).json({
        success: false,
        message: "You can only create prescriptions for your own appointments",
      });
    }

    if (appointment.status !== "COMPLETED") {
      return res.status(400).json({
        success: false,
        message: "Prescription can only be created for completed appointments",
      });
    }

    const medicineIds = [...new Set(items.map((item) => item.medicineId))];

    const medicines = await prisma.medicine.findMany({
      where: {
        id: { in: medicineIds },
        isActive: true,
      },
      select: { id: true },
    });

    if (medicines.length !== medicineIds.length) {
      return res.status(400).json({
        success: false,
        message: "One or more medicines do not exist or are inactive",
      });
    }

    const prescription = await prisma.$transaction(async (tx) => {
      return tx.prescription.create({
        data: {
          appointmentId: appointment.id,
          doctorId: doctor.id,
          patientId: appointment.patientId,
          notes: notes || null,
          items: {
            create: items.map((item) => ({
              medicineId: item.medicineId,
              dose: item.dosage,
              frequency: item.frequency,
              duration: item.duration,
              quantity: item.quantity,
              instructions: item.instructions || null,
            })),
          },
        },
        include: pharmacistPrescriptionInclude,
      });
    });

    return res.status(201).json({
      success: true,
      message: "Prescription created successfully",
      data: prescription,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A prescription already exists for this appointment",
      });
    }

    console.error("Create prescription error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create prescription",
    });
  }
};

// =====================================================
// GET DOCTOR PRESCRIPTIONS
// GET /api/prescriptions/doctor
// DOCTOR ONLY
// =====================================================

export const getDoctorPrescriptions = async (req, res) => {
  try {
    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
      select: { id: true },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    const prescriptions = await prisma.prescription.findMany({
      where: {
        doctorId: doctor.id,
      },
      include: {
        patient: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
        appointment: {
          select: {
            id: true,
            appointmentDate: true,
            slotTime: true,
            status: true,
            reason: true,
          },
        },
        items: {
          include: {
            medicine: {
              select: {
                id: true,
                name: true,
                category: true,
                strength: true,
                dosageForm: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const totalMedicines = prescriptions.reduce(
      (total, prescription) => total + prescription.items.length,
      0,
    );

    const today = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
    }).format(new Date());

    const issuedToday = prescriptions.filter(
      (prescription) =>
        new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Kolkata",
        }).format(prescription.createdAt) === today,
    ).length;

    return res.status(200).json({
      success: true,
      message: "Doctor prescriptions retrieved successfully",
      data: {
        prescriptions,
        statistics: {
          totalPrescriptions: prescriptions.length,
          issuedToday,
          totalMedicines,
        },
      },
    });
  } catch (error) {
    console.error("Get doctor prescriptions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctor prescriptions",
    });
  }
};

// =====================================================
// GET PATIENT PRESCRIPTIONS
// GET /api/prescriptions/my
// PATIENT ONLY
// =====================================================

export const getMyPrescriptions = async (req, res) => {
  try {
    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
      select: { id: true },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    const prescriptions = await prisma.prescription.findMany({
      where: {
        patientId: patient.id,
      },
      include: {
        doctor: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
        appointment: {
          select: {
            id: true,
            appointmentDate: true,
            slotTime: true,
            status: true,
          },
        },
        items: {
          include: {
            medicine: {
              select: {
                id: true,
                name: true,
                category: true,
                strength: true,
                dosageForm: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Patient prescriptions retrieved successfully",
      data: prescriptions,
    });
  } catch (error) {
    console.error("Get patient prescriptions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve patient prescriptions",
    });
  }
};

// =====================================================
// GET ALL PRESCRIPTIONS FOR PHARMACIST
// GET /api/prescriptions/pharmacist
// PHARMACIST / ADMIN
// =====================================================

export const getPharmacistPrescriptions = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const { search = "", status } = req.query;

    const allowedStatuses = ["PENDING", "VERIFIED", "REJECTED"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid prescription status filter",
      });
    }

    const query = search.trim();

    const where = {
      ...(status ? { status } : {}),
      ...(query
        ? {
            OR: [
              {
                id: {
                  contains: query,
                  mode: "insensitive",
                },
              },
              {
                patient: {
                  user: {
                    name: {
                      contains: query,
                      mode: "insensitive",
                    },
                  },
                },
              },
              {
                doctor: {
                  user: {
                    name: {
                      contains: query,
                      mode: "insensitive",
                    },
                  },
                },
              },
              {
                appointment: {
                  reason: {
                    contains: query,
                    mode: "insensitive",
                  },
                },
              },
              {
                items: {
                  some: {
                    medicine: {
                      name: {
                        contains: query,
                        mode: "insensitive",
                      },
                    },
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [prescriptions, total, pending, verified, rejected] =
      await prisma.$transaction([
        prisma.prescription.findMany({
          where,
          include: pharmacistPrescriptionInclude,
          orderBy: {
            createdAt: "desc",
          },
          skip: (page - 1) * limit,
          take: limit,
        }),
        prisma.prescription.count({ where }),
        prisma.prescription.count({ where: { status: "PENDING" } }),
        prisma.prescription.count({ where: { status: "VERIFIED" } }),
        prisma.prescription.count({ where: { status: "REJECTED" } }),
      ]);

    return res.status(200).json({
      success: true,
      message: "Pharmacist prescriptions retrieved successfully",
      data: {
        prescriptions,
        statistics: {
          total,
          pending,
          verified,
          rejected,
        },
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get pharmacist prescriptions error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve pharmacist prescriptions",
    });
  }
};

// =====================================================
// UPDATE PRESCRIPTION VERIFICATION STATUS
// PATCH /api/prescriptions/:prescriptionId/status
// PHARMACIST / ADMIN
// =====================================================

export const updatePrescriptionStatus = async (req, res) => {
  try {
    const { prescriptionId } = req.params;
    const { status } = req.body;

    if (!["VERIFIED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be VERIFIED or REJECTED",
      });
    }

    const existingPrescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      select: {
        id: true,
        status: true,
      },
    });

    if (!existingPrescription) {
      return res.status(404).json({
        success: false,
        message: "Prescription not found",
      });
    }

    if (existingPrescription.status !== "PENDING") {
      return res.status(409).json({
        success: false,
        message: "Only pending prescriptions can be verified or rejected",
      });
    }

    // Conditional update prevents two users from changing the same
    // pending prescription simultaneously.
    const result = await prisma.prescription.updateMany({
      where: {
        id: prescriptionId,
        status: "PENDING",
      },
      data: {
        status,
      },
    });

    if (result.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Prescription status has already been changed",
      });
    }

    const updatedPrescription = await prisma.prescription.findUnique({
      where: { id: prescriptionId },
      include: pharmacistPrescriptionInclude,
    });

    return res.status(200).json({
      success: true,
      message: `Prescription ${status.toLowerCase()} successfully`,
      data: updatedPrescription,
    });
  } catch (error) {
    console.error("Update prescription status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update prescription status",
    });
  }
};