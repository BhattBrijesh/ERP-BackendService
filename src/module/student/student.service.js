const ApiError = require('@/common/utils/apierror');
const queryService = require('@/services/query.service');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const crypto = require('crypto');

async function getActiveBranch(branchId) {
  const branch = await queryService.findFirst('branch', { id: branchId, status: 'ACTIVE' });
  if (!branch) {
    throw ApiError.notFound('BRANCH_NOT_FOUND', 'Branch not found or inactive');
  }
  return branch;
}

async function resolveActiveClass(branchId, { classId, classCode }) {
  const where = { branchId, status: 'ACTIVE' };
  if (classId) where.id = classId;
  else if (classCode) where.code = classCode;
  else throw ApiError.badRequest('CLASS_IDENTIFIER_REQUIRED', 'classId or classCode is required');

  const classRecord = await queryService.findFirst('classes', where);
  if (!classRecord) {
    throw ApiError.notFound(
      'CLASS_NOT_FOUND',
      classId
        ? 'Class not found for this branch or is inactive'
        : `No active class found with code "${classCode}" in this branch`
    );
  }
  return classRecord;
}

async function findExistingByAdmissionNo(branchId, admissionNo) {
  const trimmed = String(admissionNo || '').trim();
  if (!trimmed) return null;
  return queryService.findFirst('student', { branchId, admissionNo: trimmed });
}

async function assertAdmissionNoAvailable(branchId, admissionNo, excludeStudentId) {
  const existing = await queryService.findFirst('student', {
    branchId,
    admissionNo,
    ...(excludeStudentId && { NOT: { id: excludeStudentId } }),
  });
  if (existing) {
    throw ApiError.conflict(
      'DUPLICATE_ADMISSION_NO',
      `Admission number "${admissionNo}" already exists in this branch`
    );
  }
}
async function updateClassRollNumberSequence(classId, usedRollNumber) {
  const nextSequence = Number(usedRollNumber) + 1;
  const sequence = String(nextSequence);

  await queryService.update('classes', { id: classId }, { rollNumberSequence: sequence });
}

async function generateNextRollNumber({ branchId, classId, startFrom = 1 }, maxAttempts = 50) {
  const existing = await queryService.findAll(
    'student',
    { branchId, classId },
    { select: { rollNumber: true } }
  );

  const highestExisting = existing.reduce((max, s) => {
    const n = parseInt(s.rollNumber, 10);
    return Number.isFinite(n) && n > max ? n : max;
  }, 0);

  // Start from the higher of: sequence start OR highest existing + 1
  const start = Math.max(Number(startFrom) || 1, highestExisting + 1);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = String(start + attempt);
    const clash = await queryService.findFirst('student', {
      branchId,
      classId,
      rollNumber: candidate,
    });
    if (!clash) {
      return candidate;
    }
  }

  throw new Error(
    `Could not generate a unique roll number for class after ${maxAttempts} attempts`
  );
}

async function generateAdmissionNo({ branchId, classCode }, maxAttempts = 20) {
  const codePrefix = String(classCode || '')
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(0, 3);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const candidate = `${codePrefix}${crypto.randomInt(1000, 9999)}`;
    const clash = await queryService.findFirst('student', { branchId, admissionNo: candidate });
    if (!clash) {
      return candidate;
    }
  }

  throw new Error(
    `Could not generate a unique admission number for prefix "${codePrefix}" after ${maxAttempts} attempts`
  );
}

async function resolveRollAndAdmissionNo({
  branchId,
  classRecord,
  rollNumber,
  admissionNo,
  excludeStudentId,
}) {
  let resolvedRoll = String(rollNumber || '').trim();

  if (classRecord.rollNumberAdded === 'MANUAL') {
    if (!resolvedRoll) {
      throw ApiError.badRequest(
        'ROLL_NUMBER_REQUIRED',
        `This class requires a manually provided roll number (rollNumberAdded = MANUAL)`
      );
    }
  }

  if (resolvedRoll) {
    // Manual value provided → uniqueness check only
    const clash = await queryService.findFirst('student', {
      branchId,
      classId: classRecord.id,
      rollNumber: resolvedRoll,
      ...(excludeStudentId && { NOT: { id: excludeStudentId } }),
    });
    if (clash) {
      throw ApiError.conflict(
        'DUPLICATE_ROLL_NUMBER',
        `Roll number "${resolvedRoll}" already exists in this class`
      );
    }
  } else {
    // AUTO mode → generate using rollNumberSequence
    resolvedRoll = await generateNextRollNumber({
      branchId,
      classId: classRecord.id,
      startFrom: classRecord.rollNumberSequence,
    });
  }

  let resolvedAdmissionNo = String(admissionNo || '').trim();
  if (!resolvedAdmissionNo) {
    resolvedAdmissionNo = await generateAdmissionNo({
      branchId,
      classCode: classRecord.code,
    });
  }

  return { rollNumber: resolvedRoll, admissionNo: resolvedAdmissionNo };
}

async function createStudentRecord(body, { branchId, classId, userId }) {
  const admissionNo = String(body.admissionNo || body.rollNumber || '').trim();
  if (!admissionNo) {
    throw ApiError.badRequest(
      'ADMISSION_NO_REQUIRED',
      'admissionNo could not be resolved (rollNumber also missing)'
    );
  }

  await assertAdmissionNoAvailable(branchId, admissionNo);

  const data = buildUpdateData(
    'createStudent',
    { ...body, admissionNo },
    {
      exclude: ['branchId', 'classId'],
      transforms: {
        dateOfBirth: (v) => new Date(v),
        admissionDate: (v) => (v ? new Date(v) : null),
        parentEmail: (v) => (v ? v.toLowerCase() : null),
      },
      extra: {
        branchId,
        classId,
        status: body.status || 'ACTIVE',
        createdBy: userId,
        updatedBy: userId,
      },
    }
  );

  return queryService.create('student', data);
}

async function updateStudentRecord(body, { id, branchId, classId, userId }) {
  const data = buildUpdateData('updateStudent', body, {
    exclude: ['branchId', 'classId', 'admissionNo'], // admissionNo is the match key — not re-written
    transforms: {
      dateOfBirth: (v) => new Date(v),
      admissionDate: (v) => (v ? new Date(v) : null),
      parentEmail: (v) => (v ? v.toLowerCase() : null),
    },
    extra: {
      classId,
      updatedBy: userId,
    },
  });

  return queryService.update('student', { id, branchId }, data);
}

function normalizeText(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

async function findExistingStudent({ branchId, classId, fullName, parentName, parentContact }) {
  const targetName = normalizeText(fullName);
  const targetParent = normalizeText(parentName);

  const candidates = await queryService.findFirst('student', {
    branchId,
    classId,
    parentContact: String(parentContact || '').trim(), // exact — phone numbers aren't fuzzy-matched
    fullName: targetName,
    parentName: targetParent,
  });

  return candidates;
}

async function findExistingStudentForRow({
  branchId,
  classId,
  admissionNo,
  fullName,
  parentName,
  parentContact,
}) {
  const byAdmissionNo = await findExistingByAdmissionNo(branchId, admissionNo);
  if (byAdmissionNo) return byAdmissionNo;

  return await findExistingStudent({ branchId, classId, fullName, parentName, parentContact });
}

/**
 * Keeps the LUStudentSessionId lookup table in sync with the student table.
 * One row per (student, academic session). Safe to call on create and update:
 * - no row for this student + session  -> creates one
 * - row exists                         -> updates class / branch / institution
 */
async function syncStudentSession({ student, classRecord, userId = 'system' }) {
  const academicSessionId = classRecord.academicSessionId;

  if (!academicSessionId) {
    throw ApiError.badRequest(
      'ACADEMIC_SESSION_MISSING',
      `Class "${classRecord.code}" has no academic session assigned`
    );
  }

  const institutionId = student.institutionId ?? classRecord.institutionId;

  const existing = await queryService.findFirst('luStudentSessionId', {
    studentId: student.id,
    academicSessionId,
  });

  const data = {
    classId: classRecord.id,
    branchId: classRecord.branchId,
    institutionId,
    updatedBy: userId,
  };

  if (existing) {
    return queryService.update('luStudentSessionId', { id: existing.id }, data);
  }

  return queryService.create('luStudentSessionId', {
    studentId: student.id,
    academicSessionId,
    createdBy: userId,
    ...data,
  });
}

async function resolveCurrentSessionIds({ scopeWhere } = {}) {
  const today = new Date();

  const baseWhere = { status: 'ACTIVE' };
  if (scopeWhere?.branchId) baseWhere.branchId = scopeWhere.branchId;
  if (scopeWhere?.institutionId) baseWhere.institutionId = scopeWhere.institutionId;

  let sessions = await queryService.findAll(
    'academicSession',
    {
      ...baseWhere,
      startDate: { lte: today },
      endDate: { gte: today },
    },
    { select: { id: true } }
  );

  if (sessions.length === 0) {
    sessions = await queryService.findAll('academicSession', baseWhere, {
      select: { id: true },
      orderBy: { startDate: 'desc' },
      take: 1,
    });
  }

  return sessions.map((s) => s.id);
}

module.exports = {
  getActiveBranch,
  resolveActiveClass,
  findExistingByAdmissionNo,
  findExistingStudent,
  findExistingStudentForRow,
  assertAdmissionNoAvailable,
  resolveRollAndAdmissionNo,
  createStudentRecord,
  updateStudentRecord,
  generateNextRollNumber,
  updateClassRollNumberSequence,
  syncStudentSession,
  resolveCurrentSessionIds,
};
