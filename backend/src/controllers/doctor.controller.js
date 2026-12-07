
import { prisma } from "../lib/prisma.js";
import { availabilitySchema } from "../validators/doctor.validator.js";
import { doctorSearchSchema } from "../validators/search.validator.js";

const toDatabaseTime = (time) => {
  return new Date(`1970-01-01T${time}:00.000Z`);
};

export const setDoctorAvailability = async (req, res) => {
  try {
    // 1. Validate availability data
    const validation = availabilitySchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    // 2. Find the logged-in Doctor's profile
    const doctor = await prisma.doctorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    const {
      dayOfWeek,
      startTime,
      endTime,
      slotDuration,
      isAvailable,
    } = validation.data;

    // 3. Check existing availability for this weekday
    const existingAvailability =
      await prisma.doctorAvailability.findFirst({
        where: {
          doctorId: doctor.id,
          dayOfWeek,
        },
      });

    const availabilityData = {
      startTime: toDatabaseTime(startTime),
      endTime: toDatabaseTime(endTime),
      slotDuration,
      isAvailable,
    };

    // 4. Update existing schedule or create a new one
    const availability = existingAvailability
      ? await prisma.doctorAvailability.update({
          where: { id: existingAvailability.id },
          data: availabilityData,
        })
      : await prisma.doctorAvailability.create({
          data: {
            doctorId: doctor.id,
            dayOfWeek,
            ...availabilityData,
          },
        });

    return res.status(200).json({
      success: true,
      message: "Doctor availability saved successfully",
      data: availability,
    });
  } catch (error) {
    console.error("Set doctor availability error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to save doctor availability",
    });
  }
};


export const searchDoctors = async (req, res) => {
  try {
    // 1. Validate query parameters
    const validation = doctorSearchSchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid search parameters",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const {
      search,
      specialization,
      page,
      limit,
      sortBy,
      sortOrder,
    } = validation.data;

    // 2. Build database filters
    const where = {
      isAvailable: true,
      user: {
        isActive: true,
        ...(search
          ? {
              name: {
                contains: search,
                mode: "insensitive",
              },
            }
          : {}),
      },
      ...(specialization
        ? {
            specialization: {
              contains: specialization,
              mode: "insensitive",
            },
          }
        : {}),
    };

    // 3. Fetch doctors and total count
    const [doctors, total] = await prisma.$transaction([
      prisma.doctorProfile.findMany({
        where,
        select: {
          id: true,
          specialization: true,
          qualifications: true,
          experienceYears: true,
          consultationFee: true,
          rating: true,
          bio: true,
          isAvailable: true,
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
        orderBy:
          sortBy === "name"
            ? { user: { name: sortOrder } }
            : { [sortBy]: sortOrder },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.doctorProfile.count({ where }),
    ]);

    // 4. Return paginated results
    return res.status(200).json({
      success: true,
      message: "Doctors retrieved successfully",
      data: {
        doctors,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Doctor search error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctors",
    });
  }
};




export const getDoctorDashboard = async (req, res) => {
  try {
    // Find the logged-in doctor's profile
    const doctor = await prisma.doctorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
      select: {
        id: true,
        specialization: true,
        qualifications: true,
        experienceYears: true,
        consultationFee: true,
        rating: true,
        bio: true,
        isAvailable: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    // Get the current date and time in IST
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());

    const indiaTime = Object.fromEntries(
      parts
        .filter((part) => part.type !== "literal")
        .map((part) => [part.type, part.value])
    );

    const today = new Date(
      `${indiaTime.year}-${indiaTime.month}-${indiaTime.day}T00:00:00.000Z`
    );

    const currentTime = new Date(
      `1970-01-01T${indiaTime.hour}:${indiaTime.minute}:00.000Z`
    );

    // Count unique patients associated with this doctor
    const patientRecords = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
      },
      distinct: ["patientId"],
      select: {
        patientId: true,
      },
    });

    // Count future confirmed appointments
    const upcomingAppointments = await prisma.appointment.count({
      where: {
        doctorId: doctor.id,
        status: "CONFIRMED",
        OR: [
          {
            appointmentDate: {
              gt: today,
            },
          },
          {
            appointmentDate: today,
            slotTime: {
              gt: currentTime,
            },
          },
        ],
      },
    });

    return res.status(200).json({
      success: true,
      message: "Doctor dashboard retrieved successfully",
      data: {
        doctor,
        statistics: {
          totalPatients: patientRecords.length,
          upcomingAppointments,
        },
      },
    });
  } catch (error) {
    console.error("Doctor dashboard error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctor dashboard",
    });
  }
};



export const getDoctorPatients = async (req, res) => {
  try {
    // Find the logged-in doctor's profile
    const doctor = await prisma.doctorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    // Fetch patients who have appointments with this doctor.
    // The latest appointment is used to determine last visit.
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
      },
      distinct: ["patientId"],
      orderBy: [
        {
          appointmentDate: "desc",
        },
        {
          slotTime: "desc",
        },
      ],
      include: {
        patient: {
          select: {
            id: true,
            dateOfBirth: true,
            gender: true,
            bloodGroup: true,
            allergies: true,
            address: true,
            emergencyContact: true,
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                isActive: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    // Convert appointment records into unique patient records
    const patients = appointments
      .filter((appointment) => appointment.patient)
      .map((appointment) => ({
        ...appointment.patient,
        lastAppointment: {
          id: appointment.id,
          appointmentDate: appointment.appointmentDate,
          slotTime: appointment.slotTime,
          status: appointment.status,
          reason: appointment.reason,
        },
      }));

    return res.status(200).json({
      success: true,
      message: "Doctor patients retrieved successfully",
      data: {
        patients,
        statistics: {
          totalPatients: patients.length,
        },
      },
    });
  } catch (error) {
    console.error("Doctor patients error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctor patients",
    });
  }
};


export const getDoctorPatientDetails = async (req, res) => {
  try {
    const { patientId } = req.params;

    // Find the logged-in doctor's profile
    const doctor = await prisma.doctorProfile.findUnique({
      where: {
        userId: req.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor profile not found",
      });
    }

    // Only allow access to patients who have appointments with this doctor
    const patient = await prisma.patientProfile.findFirst({
      where: {
        id: patientId,
        appointments: {
          some: {
            doctorId: doctor.id,
          },
        },
      },
      select: {
        id: true,
        dateOfBirth: true,
        gender: true,
        bloodGroup: true,
        allergies: true,
        address: true,
        emergencyContact: true,
        createdAt: true,

        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true,
            createdAt: true,
          },
        },

        appointments: {
          where: {
            doctorId: doctor.id,
          },
          orderBy: [
            { appointmentDate: "desc" },
            { slotTime: "desc" },
          ],
          select: {
            id: true,
            appointmentDate: true,
            slotTime: true,
            endTime: true,
            status: true,
            reason: true,
          },
        },

        prescriptions: {
          where: {
            doctorId: doctor.id,
          },
          orderBy: {
            createdAt: "desc",
          },
          select: {
            id: true,
            appointmentId: true,
            notes: true,
            createdAt: true,
            items: {
              select: {
                id: true,
                dose: true,
                frequency: true,
                duration: true,
                quantity: true,
                instructions: true,
                medicine: {
                  select: {
                    id: true,
                    name: true,
                    strength: true,
                    dosageForm: true,
                  },
                },
              },
            },
          },
        },

        labBookings: {
          where: {
            doctorId: doctor.id,
          },
          orderBy: {
            bookingDate: "desc",
          },
          select: {
            id: true,
            bookingDate: true,
            status: true,
            collectedAt: true,
            reportReadyAt: true,
            notes: true,
            labTest: {
              select: {
                id: true,
                name: true,
                code: true,
                price: true,
              },
            },
            report: {
              select: {
                id: true,
                resultSummary: true,
                reportFileUrl: true,
                remarks: true,
                generatedAt: true,
              },
            },
          },
        },
      },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient not found or no appointment with this doctor",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Patient details retrieved successfully",
      data: {
        patient,
        statistics: {
          totalAppointments: patient.appointments.length,
          totalPrescriptions: patient.prescriptions.length,
          totalLabBookings: patient.labBookings.length,
        },
      },
    });
  } catch (error) {
    console.error("Doctor patient details error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve patient details",
    });
  }
};
