'use strict';

const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const findOrThrow = require('@/common/utils/findOrThrow');
const { sendSuccess } = require('@/services/response.service');
const { TABLES } = require('@/config/table.config');
const { parseIdList } = require('@/common/utils/parsefile');

const { STUDENT_FEE_ITEM, FEE_STRUCTURE, STUDENT } = TABLES;

/* ---------------- Update paidAmount and status in studentFeeItem ---------------- */
const updateStudentFeePayment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { paidAmount, status } = req.body;

    const studentFeeItem = await findOrThrow(
      STUDENT_FEE_ITEM,
      { id: Number(id) },
      {
        errorCode: 'STUDENT_FEE_ITEM_NOT_FOUND',
        errorMessage: 'Student fee item not found',
      }
    );

    if (!studentFeeItem.isActive) {
      throw ApiError.badRequest(
        'STUDENT_FEE_ITEM_INACTIVE',
        'Cannot update an inactive student fee item'
      );
    }

    const newPaidAmount = Number(paidAmount);

    const updatedStudentFeeItem = await queryService.update(
      STUDENT_FEE_ITEM,
      { id: Number(id) },
      {
        paidAmount: newPaidAmount,
        status,
      }
    );

    return sendSuccess(res, 200, 'Student fee payment updated successfully', updatedStudentFeeItem);
  } catch (error) {
    next(error);
  }
};
/*---------------- Retrieves a fee structure by ID ----------------*/
const getStudentFeeItems = async (req, res, next) => {
  try {
    const { studentId, id } = req.query;

    if (!studentId) {
      throw ApiError.badRequest('STUDENT_ID_REQUIRED', 'studentId is required');
    }

    const where = { studentId };

    if (id) {
      const ids = parseIdList(id);

      if (ids.length === 0) {
        throw ApiError.badRequest(
          'INVALID_ID',
          'id must be a valid integer or comma-separated list of integers'
        );
      }

      where.id = { in: ids };
    }

    const items = await queryService.findAll(STUDENT_FEE_ITEM, where, {
      orderBy: { dueDate: 'asc' },
      include: { feeStructureItem: true, student: true },
    });

    return sendSuccess(res, 200, 'Student fee items fetched successfully', items);
  } catch (err) {
    next(err);
  }
};

const publishFeeStructure = async (req, res, next) => {
  try {
    const feeStructureId = Number(req.params.feeStructureId);
    if (!Number.isInteger(feeStructureId) || feeStructureId <= 0) {
      throw ApiError.badRequest(
        'INVALID_FEE_STRUCTURE_ID',
        'feeStructureId must be a positive integer'
      );
    }

    // fee structure + its active items + its class
    const structure = await queryService.findFirst(
      FEE_STRUCTURE,
      { id: feeStructureId },
      { include: { items: { where: { isActive: true } }, class: true } }
    );

    if (!structure) {
      throw ApiError.badRequest('FEE_STRUCTURE_NOT_FOUND', 'Fee structure not found');
    }
    if (!structure.isActive) {
      throw ApiError.badRequest('FEE_STRUCTURE_INACTIVE', 'Fee structure is inactive');
    }
    if (structure.class.status !== 'ACTIVE') {
      throw ApiError.badRequest('CLASS_INACTIVE', 'Class is not active');
    }
    if (structure.items.length === 0) {
      throw ApiError.badRequest('NO_ACTIVE_FEE_ITEMS', 'Fee structure has no active fee items');
    }

    // only active students of this class
    const students = await queryService.findAll(
      STUDENT,
      { classId: structure.classId, status: 'ACTIVE' },
      { select: { id: true } }
    );
    if (students.length === 0) {
      throw ApiError.badRequest('NO_ACTIVE_STUDENTS', 'No active students found in this class');
    }

    // rows that already exist (so re-publishing never creates duplicates)
    const existing = await queryService.findAll(STUDENT_FEE_ITEM, {
      studentId: { in: students.map((s) => s.id) },
      feeStructureItemId: { in: structure.items.map((i) => i.id) },
    });
    const existingMap = new Map(existing.map((r) => [`${r.studentId}|${r.feeStructureItemId}`, r]));

    const toCreate = [];
    const toUpdate = [];
    const now = new Date();

    for (const { id: studentId } of students) {
      for (const item of structure.items) {
        const row = existingMap.get(`${studentId}|${item.id}`);

        if (!row) {
          toCreate.push({
            studentId,
            feeStructureItemId: item.id,
            amount: item.feeAmount,
            paidAmount: 0,
            status: 'PENDING',
            dueDate: now, // required column; publish date is used
            isActive: true,
          });
          continue;
        }

        // existing row: re-activate it, refresh the amount only if nothing is paid yet
        const data = {};
        if (!row.isActive) data.isActive = true;
        if (Number(row.paidAmount) === 0 && !row.amount.equals(item.feeAmount)) {
          data.amount = item.feeAmount;
        }
        if (Object.keys(data).length) toUpdate.push({ id: row.id, data });
      }
    }

    // all-or-nothing
    await queryService.getPrisma().$transaction(
      async (tx) => {
        if (toCreate.length) {
          await queryService.createMany(STUDENT_FEE_ITEM, toCreate, {}, tx);
        }
        for (const { id, data } of toUpdate) {
          await queryService.update(STUDENT_FEE_ITEM, { id }, data, {}, tx);
        }
      },
      { timeout: 60000 }
    );

    return sendSuccess(res, 200, 'Fee structure synced to students successfully', {
      feeStructureId: structure.id,
      students: students.length,
      created: toCreate.length,
      updated: toUpdate.length,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { updateStudentFeePayment, getStudentFeeItems, publishFeeStructure };
