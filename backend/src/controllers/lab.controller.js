
import { prisma } from "../lib/prisma.js";
import { createLabTestSchema } from "../validators/lab.validator.js";

// CREATE LAB TEST
// POST /api/lab/tests
// ADMIN ONLY

export const createLabTest = async (req, res) => {
  try {
    const validation = createLabTestSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid lab test details",
        errors: validation.error.issues,
      });
    }

    const {
      name,
      code,
      description,
      price,
      preparationInstructions,
      turnaroundHours,
    } = validation.data;

    const labTest = await prisma.labTest.create({
      data: {
        name,
        code,
        description: description || null,
        price,
        preparationInstructions: preparationInstructions || null,
        turnaroundHours,
        isActive: true,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Lab test created successfully",
      data: labTest,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "Lab test code already exists",
      });
    }

    console.error("Create lab test error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create lab test",
    });
  }
};

// GET ACTIVE LAB TESTS
// GET /api/lab/tests
// PUBLIC

export const getLabTests = async (req, res) => {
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
                code: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : {}),
    };

    const [tests, total] = await prisma.$transaction([
      prisma.labTest.findMany({
        where,
        orderBy: { name: "asc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.labTest.count({ where }),
    ]);

    return res.status(200).json({
      success: true,
      message: "Lab tests retrieved successfully",
      data: {
        tests,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch (error) {
    console.error("Get lab tests error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to retrieve lab tests",
    });
  }
};



