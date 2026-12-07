import { prisma } from "../lib/prisma.js";

import {
  bookLabTestSchema,
  createDoctorLabRequestSchema,
} from "../validators/lab.validator.js";

// Get today's date according to Indian Standard Time
const getIndiaDate = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

// =====================================================
// BOOK A LAB TEST
// POST /api/lab/bookings
// PATIENT ONLY
// =====================================================

export const bookLabTest = async (req, res) => {
  try {
    const validation = bookLabTestSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab booking details",
        errors: validation.error.issues,
      });
    }

    const { labTestId, bookingDate, notes } = validation.data;

    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    if (bookingDate < getIndiaDate()) {
      return res.status(400).json({
        success: false,
        message: "Lab booking date cannot be in the past",
      });
    }

    const labTest = await prisma.labTest.findFirst({
      where: {
        id: labTestId,
        isActive: true,
      },
    });

    if (!labTest) {
      return res.status(404).json({
        success: false,
        message: "Lab test not found or currently unavailable",
      });
    }

    const booking = await prisma.labBooking.create({
      data: {
        patientId: patient.id,
        labTestId,
        bookingDate: new Date(`${bookingDate}T00:00:00.000Z`),
        notes: notes || null,
        status: "BOOKED",
      },
      include: {
        labTest: true,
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
      },
    });

    return res.status(201).json({
      success: true,
      message: "Lab test booked successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Book lab test error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to book lab test",
    });
  }
};

// =====================================================
// GET PATIENT'S OWN LAB BOOKINGS
// GET /api/lab/bookings/my
// PATIENT ONLY
// =====================================================

export const getMyLabBookings = async (req, res) => {
  try {
    const patient = await prisma.patientProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const [bookings, total] = await prisma.$transaction([
      prisma.labBooking.findMany({
        where: { patientId: patient.id },
        include: {
          labTest: true,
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
          report: true,
        },
        orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.labBooking.count({
        where: { patientId: patient.id },
      }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Your lab bookings retrieved successfully",
      data: {
        bookings,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get patient lab bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve lab bookings",
    });
  }
};

// =====================================================
// CREATE DOCTOR LAB REQUEST
// POST /api/lab/doctor/requests
// DOCTOR ONLY
// =====================================================

export const createDoctorLabRequest = async (req, res) => {
  try {
    const validation = createDoctorLabRequestSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab request details",
        errors: validation.error.issues,
      });
    }

    const { patientId, labTestId, bookingDate, notes } = validation.data;

    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    if (bookingDate < getIndiaDate()) {
      return res.status(400).json({
        success: false,
        message: "Lab booking date cannot be in the past",
      });
    }

    const [patient, labTest] = await Promise.all([
      prisma.patientProfile.findUnique({
        where: { id: patientId },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              isActive: true,
            },
          },
        },
      }),

      prisma.labTest.findFirst({
        where: {
          id: labTestId,
          isActive: true,
        },
      }),
    ]);

    if (!patient || !patient.user.isActive) {
      return res.status(404).json({
        success: false,
        message: "Patient not found or inactive",
      });
    }

    if (!labTest) {
      return res.status(404).json({
        success: false,
        message: "Lab test not found or currently unavailable",
      });
    }

    const booking = await prisma.labBooking.create({
      data: {
        patientId: patient.id,
        labTestId,
        doctorId: doctor.id,
        bookingDate: new Date(`${bookingDate}T00:00:00.000Z`),
        notes: notes || null,
        status: "BOOKED",
      },
      include: {
        labTest: true,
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
                name: true,
                email: true,
              },
            },
          },
        },
        report: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Lab request created successfully",
      data: booking,
    });
  } catch (error) {
    console.error("Create doctor lab request error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create lab request",
    });
  }
};

// =====================================================
// GET DOCTOR LAB REQUESTS
// GET /api/lab/doctor/requests
// DOCTOR ONLY
// =====================================================

export const getDoctorLabRequests = async (req, res) => {
  try {
    const doctor = await prisma.doctorProfile.findUnique({
      where: { userId: req.user.id },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const status = req.query.status;

    const validStatuses = ["BOOKED", "SAMPLE_COLLECTED", "REPORT_READY"];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab request status",
      });
    }

    const where = {
      doctorId: doctor.id,
      ...(status ? { status } : {}),
    };

    const [requests, total] = await prisma.$transaction([
      prisma.labBooking.findMany({
        where,
        include: {
          labTest: true,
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
          report: true,
        },
        orderBy: [{ bookingDate: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.labBooking.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Doctor lab requests retrieved successfully",
      data: {
        requests,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get doctor lab requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctor lab requests",
    });
  }
};


// =====================================================
// GET ALL LAB BOOKINGS FOR PHARMACIST
// GET /api/lab/bookings/management
// PHARMACIST / ADMIN ONLY
// =====================================================

export const getPharmacistLabBookings = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10),
    );

    const status = req.query.status;

    const validStatuses = [
      "BOOKED",
      "SAMPLE_COLLECTED",
      "REPORT_READY",
    ];

    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab booking status",
      });
    }

    const where = status ? { status } : {};

    const [bookings, total] = await prisma.$transaction([
      prisma.labBooking.findMany({
        where,
        include: {
          labTest: true,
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
                  name: true,
                  email: true,
                },
              },
            },
          },
          report: true,
        },
        orderBy: [
          { bookingDate: "desc" },
          { createdAt: "desc" },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.labBooking.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Lab bookings retrieved successfully",
      data: {
        bookings,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get pharmacist lab bookings error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve lab bookings",
    });
  }
};