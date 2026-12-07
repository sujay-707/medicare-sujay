import { prisma } from "../lib/prisma.js";

import {
  availableSlotsSchema,
  bookAppointmentSchema,
} from "../validators/appointment.validator.js";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const isValidUuid = (value) =>
  typeof value === "string" && UUID_REGEX.test(value);

// Convert PostgreSQL TIME values into HH:mm
const toTimeString = (date) => date.toISOString().slice(11, 16);

// Convert HH:mm into a Prisma-compatible TIME value
const toDatabaseTime = (time) => new Date(`1970-01-01T${time}:00.000Z`);

// Convert HH:mm into minutes
const getMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

// Get current date and time in Indian Standard Time
const getIndiaDateTime = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  return Object.fromEntries(
    parts
      .filter((part) => part.type !== "literal")
      .map((part) => [part.type, part.value]),
  );
};

// Weekday names
const weekdays = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

// =====================================================
// GET AVAILABLE APPOINTMENT SLOTS
// GET /api/doctors/:doctorId/slots?date=YYYY-MM-DD
// =====================================================

export const getAvailableSlots = async (req, res) => {
  try {
    // 1. Validate requested date
    const validation = availableSlotsSchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid date",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { doctorId } = req.params;
    const { date } = validation.data;

    if (!isValidUuid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    const requestedDate = new Date(`${date}T00:00:00.000Z`);

    // 2. Check past dates using IST
    const indiaNow = getIndiaDateTime();

    const today = `${indiaNow.year}-${indiaNow.month}-${indiaNow.day}`;

    if (date < today) {
      return res.status(400).json({
        success: false,
        message: "Cannot view appointment slots for past dates",
      });
    }

    // 3. Find doctor and linked user
    const doctor = await prisma.doctorProfile.findUnique({
      where: {
        id: doctorId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isActive: true,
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

    if (!doctor.isAvailable || !doctor.user.isActive) {
      return res.status(404).json({
        success: false,
        message: "Doctor is currently unavailable",
      });
    }

    // 4. Determine weekday
    const dayOfWeek = weekdays[requestedDate.getUTCDay()];

    // 5. Find doctor's weekly availability
    const availability = await prisma.doctorAvailability.findFirst({
      where: {
        doctorId: doctor.id,
        dayOfWeek,
        isAvailable: true,
      },
    });

    if (!availability) {
      return res.status(200).json({
        success: true,
        message: "Doctor is not available on this day",
        data: {
          doctorId: doctor.id,
          date,
          dayOfWeek,
          slots: [],
        },
      });
    }

    // 6. Convert working hours into minutes
    const start = toTimeString(availability.startTime);
    const end = toTimeString(availability.endTime);

    const startMinutes = getMinutes(start);
    const endMinutes = getMinutes(end);

    const slotDuration = availability.slotDuration;

    // 7. Generate appointment slots
    const slots = [];

    for (
      let minutes = startMinutes;
      minutes + slotDuration <= endMinutes;
      minutes += slotDuration
    ) {
      const hours = String(Math.floor(minutes / 60)).padStart(2, "0");

      const mins = String(minutes % 60).padStart(2, "0");

      slots.push(`${hours}:${mins}`);
    }

    // 8. Fetch confirmed appointments
    const bookedAppointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        appointmentDate: requestedDate,
        status: "CONFIRMED",
      },
      select: {
        slotTime: true,
      },
    });

    const bookedTimes = new Set(
      bookedAppointments.map(({ slotTime }) => toTimeString(slotTime)),
    );

    // 9. Remove booked and elapsed slots
    const currentMinutes =
      Number(indiaNow.hour) * 60 + Number(indiaNow.minute);

    const availableSlots = slots.filter((slot) => {
      if (bookedTimes.has(slot)) {
        return false;
      }

      if (date === today && getMinutes(slot) <= currentMinutes) {
        return false;
      }

      return true;
    });

    // 10. Return available slots
    return res.status(200).json({
      success: true,
      message: "Available slots retrieved successfully",
      data: {
        doctorId: doctor.id,
        doctorName: doctor.user.name,
        date,
        dayOfWeek,
        slotDuration,
        slots: availableSlots,
      },
    });
  } catch (error) {
    console.error("Available slots error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve available slots",
    });
  }
};


// =====================================================
// BOOK APPOINTMENT
// POST /api/appointments
// =====================================================

export const bookAppointment = async (req, res) => {
  try {
    // 1. Validate booking details
    const validation = bookAppointmentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment details",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const { doctorId, appointmentDate, slotTime, reason } =
      validation.data;

    // 2. Validate doctor ID format
    if (!isValidUuid(doctorId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid doctor ID",
      });
    }

    // 3. Parse appointment date
    const requestedDate = new Date(
      `${appointmentDate}T00:00:00.000Z`,
    );

    // 4. Check date and time using IST
    const indiaNow = getIndiaDateTime();

    const today = `${indiaNow.year}-${indiaNow.month}-${indiaNow.day}`;

    if (appointmentDate < today) {
      return res.status(400).json({
        success: false,
        message: "Cannot book appointments for past dates",
      });
    }

    const currentMinutes =
      Number(indiaNow.hour) * 60 + Number(indiaNow.minute);

    if (
      appointmentDate === today &&
      getMinutes(slotTime) <= currentMinutes
    ) {
      return res.status(400).json({
        success: false,
        message: "Cannot book an elapsed appointment slot",
      });
    }

    // 5. Find logged-in patient's profile
    const patient = await prisma.patientProfile.findUnique({
      where: {
        userId: req.user.id,
      },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    // 6. Find doctor and verify account status
    const doctor = await prisma.doctorProfile.findUnique({
      where: {
        id: doctorId,
      },
      include: {
        user: {
          select: {
            isActive: true,
          },
        },
      },
    });

    if (!doctor || !doctor.isAvailable || !doctor.user.isActive) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found or unavailable",
      });
    }

    // 7. Determine weekday
    const dayOfWeek = weekdays[requestedDate.getUTCDay()];

    // 8. Find doctor's availability
    const availability = await prisma.doctorAvailability.findFirst({
      where: {
        doctorId: doctor.id,
        dayOfWeek,
        isAvailable: true,
      },
    });

    if (!availability) {
      return res.status(400).json({
        success: false,
        message: "Doctor is not available on this day",
      });
    }

    // 9. Validate requested slot
    const startTime = toTimeString(availability.startTime);
    const endTime = toTimeString(availability.endTime);

    const startMinutes = getMinutes(startTime);
    const endMinutes = getMinutes(endTime);
    const requestedMinutes = getMinutes(slotTime);

    const slotDuration = availability.slotDuration;

    if (
      requestedMinutes < startMinutes ||
      requestedMinutes + slotDuration > endMinutes ||
      (requestedMinutes - startMinutes) % slotDuration !== 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Requested time is not a valid appointment slot",
      });
    }

    // 10. Calculate appointment end time
    const appointmentEndMinutes = requestedMinutes + slotDuration;

    const endTimeForAppointment =
      `${String(Math.floor(appointmentEndMinutes / 60)).padStart(2, "0")}:` +
      `${String(appointmentEndMinutes % 60).padStart(2, "0")}`;

    const appointmentStart = toDatabaseTime(slotTime);
    const appointmentEnd = toDatabaseTime(endTimeForAppointment);

    // 11. Create appointment inside transaction
    const appointment = await prisma.$transaction(async (tx) => {
      // Check doctor overlapping appointments
      const doctorConflict = await tx.appointment.findFirst({
        where: {
          doctorId: doctor.id,
          appointmentDate: requestedDate,
          status: "CONFIRMED",
          slotTime: {
            lt: appointmentEnd,
          },
          endTime: {
            gt: appointmentStart,
          },
        },
      });

      if (doctorConflict) {
        throw new Error("DOCTOR_SLOT_BOOKED");
      }

      // Check patient overlapping appointments
      const patientConflict = await tx.appointment.findFirst({
        where: {
          patientId: patient.id,
          appointmentDate: requestedDate,
          status: "CONFIRMED",
          slotTime: {
            lt: appointmentEnd,
          },
          endTime: {
            gt: appointmentStart,
          },
        },
      });

      if (patientConflict) {
        throw new Error("PATIENT_SLOT_CONFLICT");
      }

      // Create appointment
      return tx.appointment.create({
        data: {
          patientId: patient.id,
          doctorId: doctor.id,
          appointmentDate: requestedDate,
          slotTime: appointmentStart,
          endTime: appointmentEnd,
          reason,
          status: "CONFIRMED",
        },
        select: {
          id: true,
          patientId: true,
          doctorId: true,
          appointmentDate: true,
          slotTime: true,
          endTime: true,
          reason: true,
          status: true,
          createdAt: true,
        },
      });
    });

    // 12. Return success response
    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      data: appointment,
    });
  } catch (error) {
    // Handle database conflicts
    if (
      error.message === "DOCTOR_SLOT_BOOKED" ||
      error.message === "PATIENT_SLOT_CONFLICT" ||
      error.code === "P2002" ||
      error.code === "P2004" ||
      error.message?.includes("appointments_doctor_no_overlap") ||
      error.message?.includes("appointments_patient_no_overlap")
    ) {
      return res.status(409).json({
        success: false,
        message:
          "This appointment slot is no longer available or conflicts with an existing appointment",
      });
    }

    console.error("Book appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to book appointment",
    });
  }
};


// =====================================================
// GET PATIENT APPOINTMENT HISTORY
// GET /api/appointments/my
// =====================================================

export const getMyAppointments = async (req, res) => {
  try {
    // 1. Find the logged-in patient's profile
    const patient = await prisma.patientProfile.findUnique({
      where: {
        userId: req.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    // 2. Get all appointments belonging to this patient
    const appointments = await prisma.appointment.findMany({
      where: {
        patientId: patient.id,
      },
      include: {
        doctor: {
          select: {
            id: true,
            specialization: true,
            qualifications: true,
            consultationFee: true,
            user: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
      orderBy: [
        {
          appointmentDate: "desc",
        },
        {
          slotTime: "desc",
        },
      ],
    });

    // 3. Return appointment history
    return res.status(200).json({
      success: true,
      message: "Appointment history retrieved successfully",
      data: appointments,
    });
  } catch (error) {
    console.error("Appointment history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve appointment history",
    });
  }
};

// =====================================================
// CANCEL PATIENT APPOINTMENT
// PATCH /api/appointments/:appointmentId/cancel
// =====================================================

export const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;

    // 1. Validate appointment ID format
    if (!isValidUuid(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    // 2. Find the logged-in patient's profile
    const patient = await prisma.patientProfile.findUnique({
      where: {
        userId: req.user.id,
      },
      select: {
        id: true,
      },
    });

    if (!patient) {
      return res.status(404).json({
        success: false,
        message: "Patient profile not found",
      });
    }

    // 3. Find appointment belonging to this patient
    const appointment = await prisma.appointment.findFirst({
      where: {
        id: appointmentId,
        patientId: patient.id,
      },
    });

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    // 4. Only confirmed appointments can be cancelled
    if (appointment.status !== "CONFIRMED") {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status ${appointment.status}`,
      });
    }

    // 5. Cancel appointment safely
    const updatedAppointment = await prisma.appointment.updateMany({
      where: {
        id: appointmentId,
        patientId: patient.id,
        status: "CONFIRMED",
      },
      data: {
        status: "CANCELLED",
      },
    });

    if (updatedAppointment.count === 0) {
      return res.status(409).json({
        success: false,
        message:
          "Appointment could not be cancelled. Please refresh and try again.",
      });
    }

    // 6. Return cancellation confirmation
    return res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      data: {
        appointmentId,
        status: "CANCELLED",
      },
    });
  } catch (error) {
    console.error("Cancel appointment error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to cancel appointment",
    });
  }
};

// =====================================================
// GET DOCTOR'S DAILY APPOINTMENT QUEUE
// GET /api/doctors/appointments/today
// =====================================================

export const getDoctorDailyAppointments = async (req, res) => {
  try {
    // 1. Find the logged-in doctor's profile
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

    // 2. Get today's date using Indian Standard Time
    const indiaNow = getIndiaDateTime();

    const today = new Date(
      `${indiaNow.year}-${indiaNow.month}-${indiaNow.day}T00:00:00.000Z`,
    );

    // 3. Validate optional appointment status filter
    const allowedStatuses = [
      "CONFIRMED",
      "COMPLETED",
      "CANCELLED",
      "NO_SHOW",
    ];

    const { status } = req.query;

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment status",
      });
    }

    // 4. Fetch only this doctor's appointments for today
    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        appointmentDate: today,
        ...(status ? { status } : {}),
      },
      include: {
        patient: {
          select: {
            id: true,
            gender: true,
            bloodGroup: true,
            allergies: true,
            user: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: {
        slotTime: "asc",
      },
    });

    // 5. Return daily appointment queue
    return res.status(200).json({
      success: true,
      message: "Doctor's daily appointments retrieved successfully",
      data: {
        date: `${indiaNow.year}-${indiaNow.month}-${indiaNow.day}`,
        totalAppointments: appointments.length,
        appointments,
      },
    });
  } catch (error) {
    console.error("Doctor daily appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctor's daily appointments",
    });
  }
};

// =====================================================
// UPDATE APPOINTMENT STATUS
// PATCH /api/doctors/appointments/:appointmentId/status
// =====================================================

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { status } = req.body;

    // 1. Validate appointment ID
    if (!isValidUuid(appointmentId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid appointment ID",
      });
    }

    // 2. Validate requested status
    const allowedStatuses = ["COMPLETED", "NO_SHOW"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be COMPLETED or NO_SHOW",
      });
    }

    // 3. Find logged-in doctor's profile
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

    // 4. Update only this doctor's confirmed appointment
    const result = await prisma.appointment.updateMany({
      where: {
        id: appointmentId,
        doctorId: doctor.id,
        status: "CONFIRMED",
      },
      data: {
        status,
      },
    });

    if (result.count === 0) {
      return res.status(404).json({
        success: false,
        message: "Confirmed appointment not found for this doctor",
      });
    }

    // 5. Retrieve updated appointment
    const updatedAppointment = await prisma.appointment.findUnique({
      where: {
        id: appointmentId,
      },
      select: {
        id: true,
        patientId: true,
        doctorId: true,
        appointmentDate: true,
        slotTime: true,
        endTime: true,
        status: true,
        reason: true,
        updatedAt: true,
      },
    });

    // 6. Return updated appointment
    return res.status(200).json({
      success: true,
      message: `Appointment marked as ${status}`,
      data: updatedAppointment,
    });
  } catch (error) {
    console.error("Update appointment status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update appointment status",
    });
  }
};


export const getDoctorAppointments = async (req, res) => {
  try {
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

    const { status } = req.query;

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

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: doctor.id,
        ...(status ? { status } : {}),
      },
      include: {
        patient: {
          select: {
            id: true,
            dateOfBirth: true,
            gender: true,
            bloodGroup: true,
            allergies: true,
            user: {
              select: {
                name: true,
                email: true,
                phone: true,
              },
            },
          },
        },
      },
      orderBy: [
        {
          appointmentDate: "desc",
        },
        {
          slotTime: "desc",
        },
      ],
    });

    return res.status(200).json({
      success: true,
      message: "Doctor appointments retrieved successfully",
      data: appointments,
    });
  } catch (error) {
    console.error("Get doctor appointments error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve doctor appointments",
    });
  }
};
