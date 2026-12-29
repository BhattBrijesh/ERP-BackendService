'use strict';

const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const findOrThrow = require('@/common/utils/findOrThrow');
const { sendSuccess } = require('@/services/response.service');
const { TABLES } = require('@/config/table.config');

const { FEE_STRUCTURE, CLASSES, ACADEMIC_SESSION } = TABLES;

/**
 * Single source of truth for the session attached to a fee structure.
 *
 * Priority:
 *  1. `academicSessionId` from the body (must exist, must match the class)
 *  2. Otherwise inherit from `classRecord.academicSessionId`
 *  3. If neither exists → null (allow for now; tighten to error later)
 */
async function resolveFeeStructureSession({ classRecord, academicSessionId }) {
  const classSessionId = classRecord.academicSessionId ?? null;

  if (academicSessionId) {
    await findOrThrow(
      ACADEMIC_SESSION,
      { id: academicSessionId },
      {
        errorCode: 'ACADEMIC_SESSION_NOT_FOUND',
        errorMessage: 'Academic session not found',
      }
    );

    if (classSessionId && classSessionId !== academicSessionId) {
      throw ApiError.badRequest(
        'SESSION_CLASS_MISMATCH',
        'academicSessionId does not match the academic session of the given class'
      );
    }
    return academicSessionId;
  }

  return classSessionId;
}

/* ---------------- Creates a new fee structure ---------------- */
const createFeeStructure = async (req, res, next) => {
  try {
    const { classId, academicSessionId, gracePeriod, isPublish, isActive, items } = req.body;

    const classRecord = await findOrThrow(
      CLASSES,
      { id: classId },
      {
        errorCode: 'CLASS_NOT_FOUND',
        errorMessage: 'Invalid classId — class not found',
      }
    );

    const resolvedSessionId = await resolveFeeStructureSession({
      classRecord,
      academicSessionId,
    });

    const categoryIds = items.map((item) => item.feeCategoryId);
    if (categoryIds.length !== new Set(categoryIds).size) {
      throw ApiError.badRequest(
        'DUPLICATE_FEE_CATEGORY',
        'Duplicate feeCategoryId found in items — each category can appear only once per fee structure'
      );
    }

    const feeStructure = await queryService.create(
      FEE_STRUCTURE,
      {
        classId,
        academicSessionId: resolvedSessionId, // NEW
        gracePeriod,
        isPublish: isPublish ?? false,
        isActive: isActive ?? true,
        items: {
          create: items.map((item) => ({
            feeCategoryId: item.feeCategoryId,
            feeCategoryName: item.feeCategoryName,
            frequency: item.frequency,
            occurrences: Number(item.occurrences),
            feeAmount: item.feeAmount,
            isAllowPartialPayment: item.isAllowPartialPayment ?? true,
          })),
        },
      },
      { include: { items: true, class: true, academicSession: true } } // NEW include
    );

    return sendSuccess(res, 201, 'Fee structure created successfully', feeStructure);
  } catch (error) {
    next(error);
  }
};

/* ---------------- Updates an existing fee structure (header + full items replace) ---------------- */
const updateFeeStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { classId, academicSessionId, gracePeriod, isPublish, isActive, items } = req.body;
    const feeStructureId = Number(id);

    const existing = await findOrThrow(
      FEE_STRUCTURE,
      { id: feeStructureId },
      {
        errorCode: 'FEE_STRUCTURE_NOT_FOUND',
        errorMessage: 'Fee structure not found',
      }
    );

    const effectiveClassId = classId !== undefined ? classId : existing.classId;
    const effectiveClass = await findOrThrow(
      CLASSES,
      { id: effectiveClassId },
      {
        errorCode: 'CLASS_NOT_FOUND',
        errorMessage: 'Invalid classId — class not found',
      }
    );

    const resolvedSessionId = await resolveFeeStructureSession({
      classRecord: effectiveClass,
      academicSessionId,
    });

    const prisma = queryService.getPrisma();

    const updated = await prisma.$transaction(async (tx) => {
      await tx.feeStructure.update({
        where: { id: feeStructureId },
        data: {
          ...(classId !== undefined && { classId }),
          academicSessionId: resolvedSessionId,
          ...(gracePeriod !== undefined && { gracePeriod }),
          ...(isPublish !== undefined && { isPublish }),
          ...(isActive !== undefined && { isActive }),
        },
      });

      if (items !== undefined) {
        const existingItems = await tx.feeStructureItem.findMany({
          where: { feeStructureId },
        });
        const existingIds = existingItems.map((i) => i.id);
        const incomingIds = items.map((i) => i.id).filter(Boolean);
        const idsToDelete = existingIds.filter((id) => !incomingIds.includes(id));

        if (idsToDelete.length > 0) {
          for (const deleteId of idsToDelete) {
            const hasStudentFees = await tx.studentFeeItem.count({
              where: { feeStructureItemId: deleteId },
            });

            if (hasStudentFees > 0) {
              await tx.feeStructureItem.update({
                where: { id: deleteId },
                data: { isActive: false },
              });
            } else {
              await tx.feeStructureItem.delete({
                where: { id: deleteId },
              });
            }
          }
        }

        for (const item of items) {
          const { id: itemId, ...itemData } = item;
          if (itemId) {
            await tx.feeStructureItem.update({
              where: { id: itemId },
              data: {
                feeCategoryId: itemData.feeCategoryId,
                feeCategoryName: itemData.feeCategoryName,
                frequency: itemData.frequency,
                occurrences: Number(itemData.occurrences),
                feeAmount: itemData.feeAmount,
                isAllowPartialPayment: itemData.isAllowPartialPayment ?? true,
                isActive: true,
              },
            });
          } else {
            await tx.feeStructureItem.create({
              data: {
                feeStructureId,
                feeCategoryId: itemData.feeCategoryId,
                feeCategoryName: itemData.feeCategoryName,
                frequency: itemData.frequency,
                occurrences: Number(itemData.occurrences),
                feeAmount: itemData.feeAmount,
                isAllowPartialPayment: itemData.isAllowPartialPayment ?? true,
              },
            });
          }
        }
      }

      return tx.feeStructure.findUnique({
        where: { id: feeStructureId },
        include: { items: true, class: true, academicSession: true }, // NEW
      });
    });

    return sendSuccess(res, 200, 'Fee structure updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

/*---------------- Retrieves a fee structure by ID ----------------*/
const getFeeStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const feeStructure = await findOrThrow(
      FEE_STRUCTURE,
      { id: Number(id) },
      {
        options: { include: { items: true, class: true } },
        errorCode: 'FEE_STRUCTURE_NOT_FOUND',
        errorMessage: 'Fee structure not found',
      }
    );
    return sendSuccess(res, 200, 'Fee structure get successfully', feeStructure);
  } catch (error) {
    next(error);
  }
};

/* ---------------- Retrieves all fee structures ---------------- */
function buildFeeStructureWhere(query) {
  const {
    classId,
    isActive,
    isPublish,
    sessionId,
    status,
    programId,
    streamId,
    semesterId,
    branchId,
    institutionId,
  } = query;

  const classFilters = {
    ...(sessionId && { academicSessionId: sessionId }),
    ...(status && { status }),
    ...(programId && { programId }),
    ...(streamId && { streamId }),
    ...(semesterId && { semesterId }),
    ...(branchId && { branchId }),
    ...(institutionId && { institutionId }),
  };

  return {
    ...(classId && { classId }),
    ...(isActive !== undefined && { isActive: isActive === 'true' }),
    ...(isPublish !== undefined && { isPublish: isPublish === 'true' }),
    ...(Object.keys(classFilters).length > 0 && { class: classFilters }),
  };
}

const getAllFeeStructure = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const where = buildFeeStructureWhere(req.query);
    const prisma = queryService.getPrisma();

    const [data, total] = await Promise.all([
      queryService.findAll(FEE_STRUCTURE, where, {
        skip,
        take: limitNumber,
        orderBy: { createdAt: 'desc' },
        include: { class: true, items: true },
      }),
      prisma[FEE_STRUCTURE].count({ where }),
    ]);

    return sendSuccess(res, 200, 'Fee structures retrieved successfully', {
      data,
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
    });
  } catch (error) {
    next(error);
  }
};

/* ---------------- Publishes a fee structure ---------------- */
const publishFeeStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    await findOrThrow(
      FEE_STRUCTURE,
      { id: Number(id) },
      {
        errorCode: 'FEE_STRUCTURE_NOT_FOUND',
        errorMessage: 'Fee structure not found',
      }
    );
    const published = await queryService.update(
      FEE_STRUCTURE,
      { id: Number(id) },
      { isPublish: true }
    );
    return sendSuccess(res, 200, 'Fee structure published successfully', published);
  } catch (error) {
    next(error);
  }
};

/** ---------------- InActive a fee structure by ID ---------------- */
const deactivateFeeStructure = async (req, res, next) => {
  try {
    const { id } = req.params;
    const existing = await findOrThrow(
      FEE_STRUCTURE,
      { id: Number(id) },
      {
        errorCode: 'FEE_STRUCTURE_NOT_FOUND',
        errorMessage: 'Fee structure not found',
      }
    );

    if (!existing.isActive) {
      throw ApiError.badRequest(
        'FEE_STRUCTURE_ALREADY_INACTIVE',
        'Fee structure is already inactive'
      );
    }

    const deactivated = await queryService.update(
      FEE_STRUCTURE,
      { id: Number(id) },
      { isActive: false }
    );
    return sendSuccess(res, 200, 'Fee structure deactivated successfully', deactivated);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createFeeStructure,
  getFeeStructure,
  getAllFeeStructure,
  updateFeeStructure,
  publishFeeStructure,
  deactivateFeeStructure,
};
