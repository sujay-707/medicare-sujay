
import bcrypt from "bcryptjs";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";

import {
  createDoctorSchema,
  createPharmacistSchema,
  updateDoctorSchema,
  updatePatientSchema,
} from "../validators/admin.validator.js";

// =====================================================
// CREATE DOCTOR
// POST /api/admin/doctors
// =====================================================

export const createDoctor = async (req, res) => {
  try {
    const validation = createDoctorSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const {
      name,
      email,
      password,
      phone,
      specialization,
      qualifications,
      experienceYears,
      consultationFee,
      bio,
    } = validation.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const doctor = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone,
        role: "DOCTOR",
        doctorProfile: {
          create: {
            specialization,
            qualifications,
            experienceYears,
            consultationFee,
            bio,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        doctorProfile: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Doctor account created successfully",
      data: doctor,
    });
  } catch (error) {
    console.error("Create doctor error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create doctor account",
    });
  }
};

// =====================================================
// CREATE PHARMACIST
// POST /api/admin/pharmacists
// =====================================================

export const createPharmacist = async (req, res) => {
  try {
    const validation = createPharmacistSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { name, email, password, phone } = validation.data;

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const pharmacist = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        phone,
        role: "PHARMACIST",
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Pharmacist account created successfully",
      data: pharmacist,
    });
  } catch (error) {
    console.error("Create pharmacist error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create pharmacist account",
    });
  }
};

// =====================================================
// ADMIN DASHBOARD
// GET /api/admin/dashboard
// =====================================================

export const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalPatients,
      totalDoctors,
      totalPharmacists,
      totalAppointments,
      totalOrders,
      totalLabBookings,
      deliveredRevenue,
      appointmentStats,
      orderStats,
      labStats,
      lowStockMedicines,
      recentAppointments,
      recentOrders,
    ] = await Promise.all([
      prisma.user.count({
        where: { role: "PATIENT", isActive: true },
      }),

      prisma.user.count({
        where: { role: "DOCTOR", isActive: true },
      }),

      prisma.user.count({
        where: { role: "PHARMACIST", isActive: true },
      }),

      prisma.appointment.count(),

      prisma.pharmacyOrder.count(),

      prisma.labBooking.count(),

      prisma.pharmacyOrder.aggregate({
        where: { status: "DELIVERED" },
        _sum: { totalAmount: true },
      }),

      prisma.appointment.groupBy({
        by: ["status"],
        _count: { id: true },
      }),

      prisma.pharmacyOrder.groupBy({
        by: ["status"],
        _count: { id: true },
      }),

      prisma.labBooking.groupBy({
        by: ["status"],
        _count: { id: true },
      }),

      prisma.medicine.findMany({
        where: {
          isActive: true,
          stock: {
            lte: prisma.medicine.fields.reorderLevel,
          },
        },
        select: {
          id: true,
          name: true,
          category: true,
          stock: true,
          reorderLevel: true,
        },
        orderBy: { stock: "asc" },
        take: 10,
      }),

      prisma.appointment.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          patient: {
            include: {
              user: {
                select: { name: true, email: true },
              },
            },
          },
          doctor: {
            include: {
              user: {
                select: { name: true },
              },
            },
          },
        },
      }),

      prisma.pharmacyOrder.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          patient: {
            include: {
              user: {
                select: { name: true, email: true },
              },
            },
          },
          items: true,
        },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Admin dashboard data retrieved successfully",
      data: {
        overview: {
          totalPatients,
          totalDoctors,
          totalPharmacists,
          totalAppointments,
          totalOrders,
          totalLabBookings,
          deliveredRevenue: deliveredRevenue._sum.totalAmount || 0,
        },
        charts: {
          appointments: appointmentStats.map((item) => ({
            status: item.status,
            count: item._count.id,
          })),
          orders: orderStats.map((item) => ({
            status: item.status,
            count: item._count.id,
          })),
          labBookings: labStats.map((item) => ({
            status: item.status,
            count: item._count.id,
          })),
        },
        lowStockMedicines,
        recentAppointments,
        recentOrders,
      },
    });
  } catch (error) {
    console.error("Admin dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve admin dashboard data",
    });
  }
};

// =====================================================
// GET ALL USERS
// GET /api/admin/users
// =====================================================

export const getAllUsers = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search = req.query.search?.trim();
    const role = req.query.role?.toUpperCase();
    const status = req.query.status?.toLowerCase();

    const allowedRoles = [
      "ADMIN",
      "DOCTOR",
      "PATIENT",
      "PHARMACIST",
    ];

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid role filter",
      });
    }

    if (status && !["active", "inactive"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be active or inactive",
      });
    }

    const where = {
      ...(role ? { role } : {}),
      ...(status ? { isActive: status === "active" } : {}),
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                phone: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    };

    const [users, total] = await prisma.$transaction([
      prisma.user.findMany({
        where,
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          isActive: true,
          createdAt: true,

          patientProfile: {
            select: {
              id: true,
              gender: true,
              bloodGroup: true,
            },
          },

          doctorProfile: {
            select: {
              id: true,
              specialization: true,
              qualifications: true,
              experienceYears: true,
              consultationFee: true,
              isAvailable: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.user.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: {
        users,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve users",
    });
  }
};

// =====================================================
// GET USER DETAILS
// GET /api/admin/users/:userId
// =====================================================

export const getUserDetails = async (req, res) => {
  try {
    const validation = z.string().uuid().safeParse(req.params.userId);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: validation.data },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,

        patientProfile: true,
        doctorProfile: true,
      },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User details retrieved successfully",
      data: user,
    });
  } catch (error) {
    console.error("Get user details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve user details",
    });
  }
};

// =====================================================
// UPDATE USER ACCOUNT STATUS
// PATCH /api/admin/users/:userId/status
// =====================================================

export const updateUserStatus = async (req, res) => {
  try {
    const idValidation = z.string().uuid().safeParse(req.params.userId);

    if (!idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID",
      });
    }

    const userId = idValidation.data;

    const validation = z.object({
      isActive: z.boolean(),
    }).safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "isActive must be true or false",
        errors: validation.error.issues,
      });
    }

    const { isActive } = validation.data;

    if (userId === req.user.id && !isActive) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account",
      });
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (
      targetUser.role === "ADMIN" &&
      targetUser.isActive &&
      !isActive
    ) {
      const activeAdmins = await prisma.user.count({
        where: {
          role: "ADMIN",
          isActive: true,
        },
      });

      if (activeAdmins <= 1) {
        return res.status(409).json({
          success: false,
          message: "Cannot deactivate the last active admin",
        });
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { isActive },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        updatedAt: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: isActive
        ? "User account activated successfully"
        : "User account deactivated successfully",
      data: updatedUser,
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user account status",
    });
  }
};

// =====================================================
// UPDATE DOCTOR
// PATCH /api/admin/doctors/:doctorId
// =====================================================

export const updateDoctor = async (req, res) => {
  try {
    const idValidation = z.string().uuid().safeParse(
      req.params.doctorId
    );

    if (!idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    const validation = updateDoctorSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const doctorId = idValidation.data;
    const data = validation.data;

    const doctor = await prisma.user.findFirst({
      where: {
        id: doctorId,
        role: "DOCTOR",
      },
      select: {
        id: true,
        doctorProfile: {
          select: { id: true },
        },
      },
    });

    if (!doctor || !doctor.doctorProfile) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    if (data.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: data.email,
          id: { not: doctorId },
        },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
        });
      }
    }

    const {
      name,
      email,
      phone,
      specialization,
      qualifications,
      experienceYears,
      consultationFee,
      bio,
      isAvailable,
    } = data;

    const userData = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
    };

    const profileData = {
      ...(specialization !== undefined && { specialization }),
      ...(qualifications !== undefined && { qualifications }),
      ...(experienceYears !== undefined && { experienceYears }),
      ...(consultationFee !== undefined && { consultationFee }),
      ...(bio !== undefined && { bio }),
      ...(isAvailable !== undefined && { isAvailable }),
    };

    const updatedDoctor = await prisma.user.update({
      where: { id: doctorId },
      data: {
        ...userData,
        ...(Object.keys(profileData).length > 0 && {
          doctorProfile: {
            update: profileData,
          },
        }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        doctorProfile: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Doctor updated successfully",
      data: updatedDoctor,
    });
  } catch (error) {
    console.error("Update doctor error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update doctor",
    });
  }
};

// =====================================================
// UPDATE PATIENT
// PATCH /api/admin/patients/:patientId
// =====================================================

export const updatePatient = async (req, res) => {
  try {
    const idValidation = z.string().uuid().safeParse(
      req.params.patientId
    );

    if (!idValidation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid patient ID",
      });
    }

    const validation = updatePatientSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const patientId = idValidation.data;
    const data = validation.data;

    const patient = await prisma.user.findFirst({
      where: {
        id: patientId,
        role: "PATIENT",
      },
      select: {
        id: true,
        patientProfile: {
          select: { id: true },
        },
      },
    });

    if (!patient || !patient.patientProfile) {
      return res.status(404).json({
        success: false,
        message: "Patient not found",
      });
    }

    if (data.email) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: data.email,
          id: { not: patientId },
        },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email already registered",
        });
      }
    }

    let dateOfBirth;

    if (data.dateOfBirth !== undefined) {
      dateOfBirth = new Date(
        `${data.dateOfBirth}T00:00:00.000Z`
      );

      if (
        Number.isNaN(dateOfBirth.getTime()) ||
        dateOfBirth.toISOString().slice(0, 10) !== data.dateOfBirth
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid date of birth",
        });
      }

      if (dateOfBirth > new Date()) {
        return res.status(400).json({
          success: false,
          message: "Date of birth cannot be in the future",
        });
      }
    }

    const {
      name,
      email,
      phone,
      gender,
      bloodGroup,
      address,
      allergies,
      emergencyContact,
    } = data;

    const userData = {
      ...(name !== undefined && { name }),
      ...(email !== undefined && { email }),
      ...(phone !== undefined && { phone }),
    };

    const profileData = {
      ...(dateOfBirth !== undefined && { dateOfBirth }),
      ...(gender !== undefined && { gender }),
      ...(bloodGroup !== undefined && { bloodGroup }),
      ...(address !== undefined && { address }),
      ...(allergies !== undefined && { allergies }),
      ...(emergencyContact !== undefined && { emergencyContact }),
    };

    const updatedPatient = await prisma.user.update({
      where: { id: patientId },
      data: {
        ...userData,
        ...(Object.keys(profileData).length > 0 && {
          patientProfile: {
            update: profileData,
          },
        }),
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        isActive: true,
        patientProfile: true,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Patient updated successfully",
      data: updatedPatient,
    });
  } catch (error) {
    console.error("Update patient error:", error);

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update patient",
    });
  }
};



// =====================================================
// GET ALL APPOINTMENTS
// GET /api/admin/appointments
// ADMIN ONLY
// =====================================================

export const getAllAppointments = async (req, res) => {
  try {
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const search = req.query.search?.trim();
    const status = req.query.status?.toUpperCase();

    const allowedStatuses = [
      "CONFIRMED",
      "COMPLETED",
      "CANCELLED",
      "NO_SHOW",
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status",
      });
    }

    const where = {
      ...(status ? { status } : {}),
      ...(search
        ? {
            OR: [
              {
                id: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                patient: {
                  user: {
                    name: {
                      contains: search,
                      mode: "insensitive",
                    },
                  },
                },
              },
              {
                patient: {
                  user: {
                    email: {
                      contains: search,
                      mode: "insensitive",
                    },
                  },
                },
              },
              {
                doctor: {
                  user: {
                    name: {
                      contains: search,
                      mode: "insensitive",
                    },
                  },
                },
              },
              {
                doctor: {
                  specialization: {
                    contains: search,
                    mode: "insensitive",
                  },
                },
              },
            ],
          }
        : {}),
    };

    const [
      appointments,
      total,
      confirmedCount,
      completedCount,
      cancelledCount,
      noShowCount,
    ] = await prisma.$transaction([
      prisma.appointment.findMany({
        where,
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
        },
        orderBy: [
          { appointmentDate: "desc" },
          { slotTime: "desc" },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.appointment.count({ where }),

      prisma.appointment.count({
        where: { status: "CONFIRMED" },
      }),

      prisma.appointment.count({
        where: { status: "COMPLETED" },
      }),

      prisma.appointment.count({
        where: { status: "CANCELLED" },
      }),

      prisma.appointment.count({
        where: { status: "NO_SHOW" },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Appointments retrieved successfully",
      data: {
        appointments,
        statistics: {
          total:
            confirmedCount +
            completedCount +
            cancelledCount +
            noShowCount,
          confirmed: confirmedCount,
          completed: completedCount,
          cancelled: cancelledCount,
          noShow: noShowCount,
        },
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get all appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve appointments",
    });
  }
};


// =====================================================
// CANCEL ADMIN APPOINTMENT
// PATCH /api/admin/appointments/:appointmentId/cancel
// ADMIN ONLY
// =====================================================

export const cancelAdminAppointment = async (req, res) => {
  try {
    const validation = z
      .string()
      .uuid()
      .safeParse(req.params.appointmentId);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    const appointmentId = validation.data;

    const appointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      select: {
        id: true,
        status: true,
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    if (appointment.status !== "CONFIRMED") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status ${appointment.status}`,
      });
    }

    const result = await prisma.appointment.updateMany({
      where: {
        id: appointmentId,
        status: "CONFIRMED",
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (result.count === 0) {
      return res.status(409).json({
        success: false,
        message: "Appointment could not be cancelled. Please refresh and try again.",
      });
    }

    const updatedAppointment = await prisma.appointment.findUnique({
      where: { id: appointmentId },
      include: {
        patient: {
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
      },
    });

    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: updatedAppointment,
    });
  } catch (error) {
    console.error("Cancel admin appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel appointment",
    });
  }
};
