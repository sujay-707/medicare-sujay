
import { prisma } from "../lib/prisma.js";

import {
  updateLabStatusSchema,
  createLabReportSchema,
} from "../validators/lab.validator.js";

// =====================================================
// UPDATE LAB BOOKING STATUS
// PATCH /api/lab/bookings/:bookingId/status
// PHARMACIST / ADMIN
// =====================================================

export const updateLabBookingStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const validation = updateLabStatusSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab booking status",
        errors: validation.error.issues,
      });
    }

    const { status } = validation.data;

    // REPORT_READY must be set through report creation
    if (status !== "SAMPLE_COLLECTED") {
      return res.status(400).json({
        success: false,
        message: "Use the report endpoint to mark a booking as report ready",
      });
    }

    const booking = await prisma.labBooking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Lab booking not found",
      });
    }

    if (booking.status !== "BOOKED") {
      return res.status(409).json({
        success: false,
        message: "Only booked tests can be marked as sample collected",
      });
    }

    const updated = await prisma.labBooking.updateMany({
      where: {
        id: bookingId,
        status: "BOOKED",
      },
      data: {
        status: "SAMPLE_COLLECTED",
        collectedAt: new Date(),
      },
    });

    if (updated.count === 0) {
      return res.status(409).json({
        success: false,
        message: "The lab booking status has already changed",
      });
    }

    const updatedBooking = await prisma.labBooking.findUnique({
      where: { id: bookingId },
      include: {
        labTest: true,
        patient: {
          include: {
            user: {
              select: {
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
      message: "Sample marked as collected successfully",
      data: updatedBooking,
    });
  } catch (error) {
    console.error("Update lab status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update lab booking status",
    });
  }
};

// =====================================================
// CREATE LAB REPORT
// POST /api/lab/bookings/:bookingId/report
// PHARMACIST / ADMIN
// =====================================================

export const createLabReport = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const validation = createLabReportSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab report details",
        errors: validation.error.issues,
      });
    }

    const {
      resultSummary,
      reportFileUrl,
      remarks,
    } = validation.data;

    const result = await prisma.$transaction(async (tx) => {
      const booking = await tx.labBooking.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new Error("LAB_BOOKING_NOT_FOUND");
      }

      if (booking.status !== "SAMPLE_COLLECTED") {
        throw new Error("LAB_SAMPLE_NOT_COLLECTED");
      }

      const report = await tx.labReport.create({
        data: {
          bookingId,
          resultSummary,
          reportFileUrl: reportFileUrl || null,
          remarks: remarks || null,
        },
      });

      await tx.labBooking.update({
        where: { id: bookingId },
        data: {
          status: "REPORT_READY",
          reportReadyAt: new Date(),
        },
      });

      return report;
    });

    return res.status(201).json({
      success: true,
      message: "Lab report created successfully",
      data: result,
    });
  } catch (error) {
    if (error.message === "LAB_BOOKING_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Lab booking not found",
      });
    }

    if (error.message === "LAB_SAMPLE_NOT_COLLECTED") {
      return res.status(409).json({
        success: false,
        message: "Collect the sample before creating its report",
      });
    }

    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A report already exists for this booking",
      });
    }

    console.error("Create lab report error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create lab report",
    });
  }
};
