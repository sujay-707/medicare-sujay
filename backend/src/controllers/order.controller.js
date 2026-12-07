
import { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";
import { createOrderSchema } from "../validators/order.validator.js";

// =====================================================
// CREATE PHARMACY ORDER
// POST /api/orders
// =====================================================

export const createOrder = async (req, res) => {
  try {
    // 1. Validate request body
    const validation = createOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid order details",
        errors: validation.error.issues,
      });
    }

    const { prescriptionId, notes, items } = validation.data;

    // 2. Find logged-in patient's profile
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

    // 3. Use Indian calendar date for expiry checks
    const todayIST = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());

    const today = new Date(`${todayIST}T00:00:00.000Z`);

    // 4. Create order and deduct stock atomically
    const order = await prisma.$transaction(async (tx) => {
      // Verify optional prescription belongs to this patient
      if (prescriptionId) {
        const prescription = await tx.prescription.findFirst({
          where: {
            id: prescriptionId,
            patientId: patient.id,
          },
          select: {
            id: true,
          },
        });

        if (!prescription) {
          throw new Error("INVALID_PRESCRIPTION");
        }
      }

      const medicineIds = items.map((item) => item.medicineId);

      // Fetch all requested medicines
      const medicines = await tx.medicine.findMany({
        where: {
          id: {
            in: medicineIds,
          },
          isActive: true,
        },
      });

      if (medicines.length !== items.length) {
        throw new Error("MEDICINE_UNAVAILABLE");
      }

      // Check expiry and stock before making changes
      for (const item of items) {
        const medicine = medicines.find(
          (entry) => entry.id === item.medicineId
        );

        if (!medicine) {
          throw new Error("MEDICINE_UNAVAILABLE");
        }

        if (medicine.expiryDate < today) {
          throw new Error(`MEDICINE_EXPIRED:${medicine.name}`);
        }

        if (medicine.stock < item.quantity) {
          throw new Error(`INSUFFICIENT_STOCK:${medicine.name}`);
        }
      }

      // Calculate order total using precise decimal arithmetic
      const orderItems = items.map((item) => {
        const medicine = medicines.find(
          (entry) => entry.id === item.medicineId
        );

        const unitPrice = new Prisma.Decimal(
          medicine.price.toString()
        );

        const lineTotal = unitPrice.mul(item.quantity);

        return {
          medicineId: medicine.id,
          quantity: item.quantity,
          unitPrice,
          lineTotal,
        };
      });

      const totalAmount = orderItems.reduce(
        (total, item) => total.plus(item.lineTotal),
        new Prisma.Decimal(0)
      );

      // Create the order
      const createdOrder = await tx.pharmacyOrder.create({
        data: {
          patientId: patient.id,
          prescriptionId: prescriptionId || null,
          totalAmount,
          notes: notes || null,
          status: "PENDING",
        },
      });

      // Reduce stock and record inventory movements
      for (const item of items) {
        const medicine = medicines.find(
          (entry) => entry.id === item.medicineId
        );

        // Conditional update prevents concurrent overselling
        const stockUpdate = await tx.medicine.updateMany({
          where: {
            id: medicine.id,
            isActive: true,
            expiryDate: {
              gte: today,
            },
            stock: {
              gte: item.quantity,
            },
          },
          data: {
            stock: {
              decrement: item.quantity,
            },
          },
        });

        if (stockUpdate.count !== 1) {
          throw new Error(`STOCK_UNAVAILABLE:${medicine.name}`);
        }

        // Record stock-out movement
        await tx.inventoryMovement.create({
          data: {
            medicineId: medicine.id,
            orderId: createdOrder.id,
            performedById: req.user.id,
            type: "STOCK_OUT",
            quantity: item.quantity,
            note: `Stock deducted for order ${createdOrder.id}`,
          },
        });
      }

      // Save all order items
      await tx.pharmacyOrderItem.createMany({
        data: orderItems.map((item) => ({
          orderId: createdOrder.id,
          medicineId: item.medicineId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
      });

      // Return complete order details
      return tx.pharmacyOrder.findUnique({
        where: {
          id: createdOrder.id,
        },
        include: {
          items: {
            include: {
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
          prescription: {
            select: {
              id: true,
              appointmentId: true,
            },
          },
        },
      });
    });

    return res.status(201).json({
      success: true,
      message: "Pharmacy order created successfully",
      data: order,
    });
  } catch (error) {
    // Business validation errors
    if (error.message === "INVALID_PRESCRIPTION") {
      return res.status(400).json({
        success: false,
        message: "Prescription not found for this patient",
      });
    }

    if (error.message === "MEDICINE_UNAVAILABLE") {
      return res.status(400).json({
        success: false,
        message: "One or more medicines are unavailable",
      });
    }

    if (error.message.startsWith("MEDICINE_EXPIRED:")) {
      return res.status(400).json({
        success: false,
        message: `${error.message.split(":")[1]} has expired`,
      });
    }

    if (
      error.message.startsWith("INSUFFICIENT_STOCK:") ||
      error.message.startsWith("STOCK_UNAVAILABLE:")
    ) {
      return res.status(409).json({
        success: false,
        message: "Insufficient stock or medicine availability changed. Please try again.",
      });
    }

    console.error("Create pharmacy order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create pharmacy order",
    });
  }
};



 // =====================================================
// GET PHARMACY ORDERS
// GET /api/orders
// =====================================================

export const getOrders = async (req, res) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const status = req.query.status?.toUpperCase();

    const allowedStatuses = ["PENDING", "DELIVERED", "CANCELLED"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const where = {};

    if (status) {
      where.status = status;
    }

    // Only pharmacist and admin can reach this controller.
    const [orders, total] = await prisma.$transaction([
      prisma.pharmacyOrder.findMany({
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
          items: {
            include: {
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
          prescription: {
            select: {
              id: true,
              appointmentId: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.pharmacyOrder.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Pharmacy orders retrieved successfully",
      data: {
        orders,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get pharmacy orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve pharmacy orders",
    });
  }
};



 // =====================================================
// MARK ORDER AS DELIVERED
// PATCH /api/orders/:orderId/deliver
// =====================================================

export const deliverOrder = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    const order = await prisma.$transaction(async (tx) => {
      const existingOrder = await tx.pharmacyOrder.findUnique({
        where: { id: orderId },
        select: {
          id: true,
          status: true,
        },
      });

      if (!existingOrder) {
        throw new Error("ORDER_NOT_FOUND");
      }

      if (existingOrder.status !== "PENDING") {
        throw new Error("ORDER_NOT_PENDING");
      }

      const updated = await tx.pharmacyOrder.updateMany({
        where: {
          id: orderId,
          status: "PENDING",
        },
        data: {
          status: "DELIVERED",
          deliveredAt: new Date(),
        },
      });

      if (updated.count !== 1) {
        throw new Error("ORDER_NOT_PENDING");
      }

      return tx.pharmacyOrder.findUnique({
        where: { id: orderId },
        include: {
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
          items: {
            include: {
              medicine: {
                select: {
                  name: true,
                  strength: true,
                },
              },
            },
          },
        },
      });
    });

    return res.status(200).json({
      success: true,
      message: "Order marked as delivered successfully",
      data: order,
    });
  } catch (error) {
    if (error.message === "ORDER_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (error.message === "ORDER_NOT_PENDING") {
      return res.status(409).json({
        success: false,
        message: "Only pending orders can be marked as delivered",
      });
    }

    console.error("Deliver pharmacy order error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update order status",
    });
  }
};



 // =====================================================
// GET PATIENT ORDER HISTORY
// GET /api/orders/my
// =====================================================

export const getMyOrders = async (req, res) => {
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

    // 2. Pagination
    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    // 3. Optional status filter
    const status = req.query.status?.toUpperCase();

    const allowedStatuses = [
      "PENDING",
      "DELIVERED",
      "CANCELLED",
    ];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status",
      });
    }

    const where = {
      patientId: patient.id,
      ...(status ? { status } : {}),
    };

    // 4. Fetch only this patient's orders
    const [orders, total] = await prisma.$transaction([
      prisma.pharmacyOrder.findMany({
        where,
        include: {
          items: {
            include: {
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
          prescription: {
            select: {
              id: true,
              appointmentId: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
        skip: (page - 1) * limit,
        take: limit,
      }),

      prisma.pharmacyOrder.count({
        where,
      }),
    ]);

    // 5. Return order history
    return res.status(200).json({
      success: true,
      message: "Patient order history retrieved successfully",
      data: {
        orders,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get patient order history error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve patient order history",
    });
  }
};
