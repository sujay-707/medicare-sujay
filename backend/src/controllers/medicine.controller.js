import { prisma } from "../lib/prisma.js";
import { createMedicineSchema } from "../validators/medicine.validator.js";

// =====================================================
// CREATE MEDICINE
// POST /api/medicines
// =====================================================

export const createMedicine = async (req, res) => {
  try {
    // 1. Validate medicine details
    const validation = createMedicineSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid medicine details",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const data = validation.data;

    // 2. Check duplicate SKU
    const existingMedicine = await prisma.medicine.findUnique({
      where: {
        sku: data.sku,
      },
      select: {
        id: true,
      },
    });

    if (existingMedicine) {
      return res.status(409).json({
        success: false,
        message: "A medicine with this SKU already exists",
      });
    }

    // 3. Create medicine
    const medicine = await prisma.medicine.create({
      data: {
        name: data.name,
        category: data.category,
        genericName: data.genericName || null,
        brandName: data.brandName || null,
        sku: data.sku,
        dosageForm: data.dosageForm,
        strength: data.strength,
        description: data.description || null,
        price: data.price,
        stock: data.stock,
        reorderLevel: data.reorderLevel,
        expiryDate: new Date(`${data.expiryDate}T00:00:00.000Z`),
        isActive: true,
      },
    });

    // 4. Return created medicine
    return res.status(201).json({
      success: true,
      message: "Medicine created successfully",
      data: medicine,
    });
  } catch (error) {
    // Handle duplicate SKU race condition
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A medicine with this SKU already exists",
      });
    }

    console.error("Create medicine error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create medicine",
    });
  }
};

// =====================================================
// GET MEDICINES
// GET /api/medicines
// =====================================================

export const getMedicines = async (req, res) => {
  try {
    const {
      search = "",
      category,
      page = "1",
      limit = "10",
      sortBy = "name",
      sortOrder = "asc",
      lowStock,
    } = req.query;

    // 1. Validate pagination
    const pageNumber = Number(page);
    const pageSize = Number(limit);

    if (
      !Number.isInteger(pageNumber) ||
      !Number.isInteger(pageSize) ||
      pageNumber < 1 ||
      pageSize < 1 ||
      pageSize > 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid pagination values",
      });
    }

    // 2. Validate sorting
    const allowedSortFields = ["name", "price", "stock", "createdAt"];

    if (
      !allowedSortFields.includes(sortBy) ||
      !["asc", "desc"].includes(sortOrder)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid sorting options",
      });
    }

    // 3. Build filters
    const where = {
      isActive: true,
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
                category: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                genericName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                brandName: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
      ...(category
        ? {
            category: {
              equals: category,
              mode: "insensitive",
            },
          }
        : {}),
    };

    if (lowStock === "true") {
      where.stock = {
        lt: prisma.medicine.fields.reorderLevel,
      };
    }

    // 5. Fetch medicines and total count
    const [medicines, total] = await prisma.$transaction([
      prisma.medicine.findMany({
        where,
        orderBy: {
          [sortBy]: sortOrder,
        },
        skip: (pageNumber - 1) * pageSize,
        take: pageSize,
      }),

      prisma.medicine.count({
        where,
      }),
    ]);

    // 6. Return results
    return res.status(200).json({
      success: true,
      message: "Medicines retrieved successfully",
      data: {
        medicines,
        pagination: {
          total,
          page: pageNumber,
          limit: pageSize,
          totalPages: Math.ceil(total / pageSize),
        },
      },
    });
  } catch (error) {
    console.error("Get medicines error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve medicines",
    });
  }
};
