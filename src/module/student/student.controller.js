const ApiError = require('@/common/utils/apierror');
const { sendSuccess, sendError } = require('@/services/response.service');
const queryService = require('@/services/query.service');
const { validator } = require('@/validators/validator');
const { buildUpdateData } = require('@/common/utils/buildupdatedata');
const studentService = require('./student.service');
const ALLOWED_STATUS = ['ACTIVE', 'INACTIVE'];
const ALLOWED_GENDER = ['MALE', 'FEMALE', 'OTHER'];
const { parseFile } = require('@/common/utils/parsefile');
const { buildStudentWhere } = require('@/common/utils/scopefilterbyrole');
const studentInclude = {
  class: true,
  branch: true,
  // academicSession: true,
};

/**
 * POST /api/v1/branches/:branchId/students
 */

async function createStudent(req, res, next) {
  try {
    const body = req.body;
    const { branchId, classId, fullName, parentName, parentContact } = body;
    const userId = req.user?.id ?? 'system';

    await studentService.getActiveBranch(branchId);
    const classRecord = await studentService.resolveActiveClass(branchId, {
      classId,
    });

    const existingStudent = await studentService.findExistingStudent({
      branchId,
      classId,
      fullName,
      parentName,
      parentContact,
    });

    if (existingStudent) {
      throw ApiError.conflict(
        'STUDENT_ALREADY_EXIST',
        `Student "${fullName}" with parent "${parentName}" (${parentContact}) already exists in this class.`
      );
    }

    // Resolve roll number + admission number (handles AUTO / MANUAL)
    const { rollNumber, admissionNo } = await studentService.resolveRollAndAdmissionNo({
      branchId,
      classRecord,
      rollNumber: body.rollNumber,
      admissionNo: body.admissionNo,
    });

    const student = await studentService.createStudentRecord(
      { ...body, rollNumber, admissionNo },
      {
        branchId,
        classId: classRecord.id,
        userId,
      }
    );

    // NEW: store the student / class / branch / institution / session mapping
    await studentService.syncStudentSession({ student, classRecord, userId });

    // Only update sequence when the system generated the roll number (AUTO)
    if (classRecord.rollNumberAdded === 'AUTO') {
      await studentService.updateClassRollNumberSequence(classRecord.id, rollNumber);
    }

    const data = validator.validate('studentResponse', student);
    return sendSuccess(res, 201, 'Student created successfully', data);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/students/:id
 */
async function getStudent(req, res, next) {
  try {
    const { id } = req.params;

    const scopeWhere = buildStudentWhere(req.auth);

    const student = await queryService.findFirst(
      'student',
      {
        id,
        ...scopeWhere, // ← RBAC
      },
      { include: studentInclude }
    );

    if (!student) {
      throw ApiError.notFound('STUDENT_NOT_FOUND', 'Student not found');
    }

    const data = validator.validate('studentResponse', student);
    return sendSuccess(res, 200, 'Student fetched successfully', data);
  } catch (error) {
    next(error);
  }
}

/**
 * GET /api/v1/branches/students-list
 */
async function listStudents(req, res, next) {
  try {
    const {
      branchCode,
      branchName,
      branchAddress,
      branchCity,
      branchState,
      branchPinCode,
      status,
      gender,
      search,
      classId,
      programId,
      streamId,
      semesterId,
      sectionId,
      className,
      branchId,
      page: pageRaw,
      limit: limitRaw,
    } = req.query;

    const page = Math.max(1, parseInt(pageRaw ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(limitRaw ?? '20', 10) || 20));
    const skip = (page - 1) * limit;

    // 1. Security filter
    const scopeWhere = buildStudentWhere(req.auth);

    const where = {
      ...scopeWhere,
    };

    let branchIds;

    if (branchId) {
      branchIds = [branchId];
      where.branchId = branchId;
    } else {
      branchIds = await resolveBranchIds({
        branchCode,
        branchName,
        branchAddress,
        branchCity,
        branchState,
        branchPinCode,
      });
      where.branchId = branchIds.length === 1 ? branchIds[0] : { in: branchIds };
    }

    if (status) {
      if (!ALLOWED_STATUS.includes(status)) {
        throw ApiError.badRequest(
          'INVALID_STATUS',
          `status must be one of ${ALLOWED_STATUS.join(', ')}`
        );
      }
      where.status = status;
    } else {
      where.status = 'ACTIVE';
    }

    if (gender) {
      if (!ALLOWED_GENDER.includes(gender)) {
        throw ApiError.badRequest(
          'INVALID_GENDER',
          `gender must be one of ${ALLOWED_GENDER.join(', ')}`
        );
      }
      where.gender = gender;
    }

    if (search) {
      const term = String(Array.isArray(search) ? search[0] : search).trim();
      if (term) {
        where.OR = [
          { fullName: { contains: term } },
          { admissionNo: { contains: term } },
          { rollNumber: { contains: term } },
          { parentContact: { contains: term } },
        ];
      }
    }

    if (classId) {
      where.classId = classId;
    }

    const classFilter = {};
    if (programId) classFilter.programId = programId;
    if (streamId) classFilter.streamId = streamId;
    if (semesterId) classFilter.semesterId = semesterId;
    if (sectionId) classFilter.sectionId = sectionId;
    if (className) classFilter.name = className;

    if (Object.keys(classFilter).length > 0) {
      if (branchIds) {
        classFilter.branchId = branchIds.length === 1 ? branchIds[0] : { in: branchIds };
      }
      where.class = classFilter;
    }

    const [items, total] = await Promise.all([
      queryService.findAll('student', where, {
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          branch: true,
          class: { include: { academicSession: true } },
        },
      }),
      queryService.count('student', where),
    ]);

    const formattedItems = items.map((item) => {
      const formattedItem = {
        ...item,
        academicSession: item.class?.academicSession ?? null,
      };
      return validator.validate('listStudentsResponse', formattedItem);
    });

    return sendSuccess(res, 200, 'Students fetched successfully', {
      items: formattedItems,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function resolveBranchIds({
  branchCode,
  branchName,
  branchAddress,
  branchCity,
  branchState,
  branchPinCode,
}) {
  const clean = (v) => {
    const value = Array.isArray(v) ? v[0] : v;
    const trimmed = value === undefined || value === null ? '' : String(value).trim();
    return trimmed || undefined;
  };

  const code = clean(branchCode);
  const name = clean(branchName);
  const address = clean(branchAddress);
  const city = clean(branchCity);
  const state = clean(branchState);
  const pinCode = clean(branchPinCode);

  if (!code && !name && !address && !city && !state && !pinCode) {
    throw ApiError.badRequest(
      'BRANCH_IDENTIFIER_REQUIRED',
      'Provide at least one of branchCode, branchName, branchAddress, branchCity, branchState, branchPinCode'
    );
  }

  const branchWhere = {};
  if (code) branchWhere.code = { contains: code };
  if (name) branchWhere.name = { contains: name };
  if (address) branchWhere.address = { contains: address };
  if (city) branchWhere.city = { contains: city };
  if (state) branchWhere.state = { contains: state };
  if (pinCode) branchWhere.pinCode = { contains: pinCode };

  const matches = await queryService.findAll('branch', branchWhere, { select: { id: true } });

  if (matches.length === 0) {
    throw ApiError.notFound('BRANCH_NOT_FOUND', 'No branch matches the given details');
  }

  return matches.map((m) => m.id);
}

/**
 * PATCH /api/v1/students/:id
 */

async function updateStudent(req, res, next) {
  try {
    const { id } = req.params;
    const body = req.body;
    const existing = await queryService.findFirst('student', { id });
    if (!existing) {
      throw ApiError.notFound('STUDENT_NOT_FOUND', 'Student not found');
    }

    const branchId = body.branchId ?? existing.branchId;

    const ALLOWED_GENDER = ['MALE', 'FEMALE', 'OTHER'];
    const ALLOWED_STATUS = ['ACTIVE', 'INACTIVE', 'ALUMNI', 'TRANSFERRED'];

    if (body.gender !== undefined && !ALLOWED_GENDER.includes(body.gender)) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        `gender must be one of ${ALLOWED_GENDER.join(', ')}`,
        { gender: `Must be one of ${ALLOWED_GENDER.join(', ')}` }
      );
    }
    if (body.status !== undefined && !ALLOWED_STATUS.includes(body.status)) {
      throw ApiError.badRequest(
        'VALIDATION_ERROR',
        `status must be one of ${ALLOWED_STATUS.join(', ')}`,
        { status: `Must be one of ${ALLOWED_STATUS.join(', ')}` }
      );
    }

    let normalizedAdmissionNo;
    if (body.admissionNo !== undefined) {
      normalizedAdmissionNo = String(body.admissionNo).trim();
      if (!normalizedAdmissionNo) {
        throw ApiError.badRequest('VALIDATION_ERROR', 'admissionNo cannot be empty', {
          admissionNo: 'Required',
        });
      }
      if (normalizedAdmissionNo !== existing.admissionNo) {
        const dup = await queryService.findFirst('student', {
          branchId,
          admissionNo: normalizedAdmissionNo,
          NOT: { id },
        });
        if (dup) {
          throw ApiError.conflict(
            'DUPLICATE_ADMISSION_NO',
            'Admission number already exists in this branch'
          );
        }
      }
    }

    let resolvedClassId;
    let resolvedClassRecord; // NEW: keep the full class record for the session sync
    if (body.classId !== undefined) {
      if (!body.classId) {
        throw ApiError.badRequest('VALIDATION_ERROR', 'classId cannot be empty');
      }
      const classRecord = await queryService.findFirst('classes', {
        id: body.classId,
        branchId,
        status: 'ACTIVE',
      });
      if (!classRecord) {
        throw ApiError.notFound(
          'CLASS_NOT_FOUND',
          'Class not found for this branch or is inactive'
        );
      }
      resolvedClassId = classRecord.id;
      resolvedClassRecord = classRecord;
    }

    const userId = req.user?.id ?? 'system';

    const reqBody = buildUpdateData('updateStudent', body, {
      transforms: {
        dateOfBirth: (v) => new Date(v),
        admissionDate: (v) => (v ? new Date(v) : null),
        parentEmail: (v) => (v ? v.toLowerCase() : null),
      },
      extra: {
        branchId,
        classId: resolvedClassId,
        admissionNo: normalizedAdmissionNo,
        updatedBy: userId,
      },
    });

    const result = await queryService.update('student', { id }, reqBody);

    // NEW: if the class changed, keep the lookup table in sync
    if (resolvedClassRecord) {
      await studentService.syncStudentSession({
        student: result,
        classRecord: resolvedClassRecord,
        userId,
      });
    }

    const validated = validator.validate('studentResponse', result);
    return sendSuccess(res, 200, 'Student updated successfully', validated);
  } catch (error) {
    next(error);
  }
}

/**
 * PATCH /api/v1/students/:id/status
 * Body: { status: "ACTIVE" | "INACTIVE" }
 */
async function updateStudentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const status = req.body?.status?.toUpperCase();

    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Status must be ACTIVE or INACTIVE', {
        status: 'Must be ACTIVE or INACTIVE',
      });
    }

    const existing = await queryService.findFirst('student', { id });
    if (!existing) {
      throw ApiError.notFound('STUDENT_NOT_FOUND', 'Student not found');
    }

    if (existing.status === status) {
      throw ApiError.badRequest('STATUS_UNCHANGED', `Student is already ${status}`);
    }

    const student = await queryService.update(
      'student',
      { id },
      { status, updatedBy: req.user?.id ?? 'system' }
    );

    const data = validator.validate('studentResponse', student); // ✅ use studentResponse
    return sendSuccess(res, 200, 'Student status updated successfully', data);
  } catch (error) {
    next(error);
  }
}

function formatSchemaErrors(errors) {
  return errors.map((e) =>
    `${e.instancePath || e.params?.missingProperty || ''} ${e.message}`.trim()
  );
}

function toDateString(v) {
  if (v === undefined || v === null || v === '') return null;
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === 'number') {
    // Excel serial date -> YYYY-MM-DD
    return new Date(Math.round((v - 25569) * 86400 * 1000)).toISOString().slice(0, 10);
  }
  return String(v).trim();
}

function toTrimmedString(v) {
  return v === undefined || v === null ? undefined : String(v).trim();
}

function normalizeRow(raw) {
  return {
    ...raw,
    dateOfBirth: toDateString(raw.dateOfBirth),
    admissionDate: toDateString(raw.admissionDate),
    pinCode: toPinCode(raw.pinCode),
    parentContact: toTrimmedString(raw.parentContact),
  };
}
function toPinCode(v) {
  if (v === undefined || v === null) return undefined;
  const s = String(v).trim().replace(/\.0+$/, '').replace(/[\s-]/g, '');
  return s === '' ? undefined : s;
}

async function bulkProcessStudents(req, res, next) {
  try {
    const { branchId } = req.params;
    const userId = req.user?.id ?? 'system';

    const operation = String(req.body.operation || 'create').toLowerCase();
    if (!['validate', 'create'].includes(operation)) {
      throw ApiError.badRequest('INVALID_OPERATION', 'operation must be "validate" or "create"');
    }

    const branch = await studentService.getActiveBranch(branchId);

    const rows = parseFile(req.file);
    if (rows.length === 0) {
      throw ApiError.badRequest('EMPTY_FILE', 'The uploaded file has no data rows');
    }

    const results = [];
    const errors = [];
    const classCache = new Map();

    for (let i = 0; i < rows.length; i++) {
      const rowNumber = i + 2;
      // const raw = rows[i];
      const raw = normalizeRow(rows[i]);

      try {
        const classCode = String(raw.classCode ?? '').trim();
        if (!classCode) {
          throw new Error('classCode is required');
        }

        let classRecord = classCache.get(classCode);
        if (classRecord === undefined) {
          classRecord = await studentService.resolveActiveClass(branchId, { classCode });
          classCache.set(classCode, classRecord);
        }

        const existingStudent = await studentService.findExistingStudentForRow({
          branchId,
          classId: classRecord.id,
          admissionNo: raw.admissionNo,
          fullName: raw.fullName,
          parentName: raw.parentName,
          parentContact: raw.parentContact,
        });

        const { rollNumber, admissionNo } = await studentService.resolveRollAndAdmissionNo({
          branchId,
          classRecord,
          rollNumber: raw.rollNumber,
          admissionNo: raw.admissionNo,
          excludeStudentId: existingStudent?.id,
        });

        const normalized = buildUpdateData('createStudent', raw, {
          exclude: ['branchId', 'classId', 'rollNumber', 'admissionNo'],
          transforms: {
            gender: (v) => v.toUpperCase(),
            status: (v) => v.toUpperCase(),
            parentEmail: (v) => v.toLowerCase(),
          },
          extra: {
            branchId,
            institutionId: branch.institutionId,
            classId: classRecord.id,
            rollNumber,
            admissionNo,
            status: raw.status ? String(raw.status).toUpperCase() : 'ACTIVE',
          },
        });

        const {
          valid,
          errors: schemaErrors,
          data: validatedRow,
          message,
        } = validator.validatePayload(
          existingStudent ? 'updateStudent' : 'createStudent',
          normalized
        );
        if (!valid) {
          throw new Error(message);
        }

        const action = existingStudent ? 'update' : 'create';

        if (operation === 'validate') {
          if (existingStudent) {
            errors.push({
              studentName: existingStudent?.fullName || null,
              row: rowNumber,
              admissionNo: existingStudent.admissionNo || null,
              message: `Student already exists (matched existing record ${existingStudent.id}) — this row would update it, not create a new student`,
            });
          }
          results.push({ row: rowNumber, operation, action, admissionNo, rollNumber, valid: true });
          continue;
        }

        let student;
        if (existingStudent) {
          student = await studentService.updateStudentRecord(validatedRow, {
            id: existingStudent.id,
            branchId,
            classId: classRecord.id,
            userId,
          });
        } else {
          student = await studentService.createStudentRecord(validatedRow, {
            branchId,
            classId: classRecord.id,
            userId,
          });

          // Update sequence only for AUTO + new student
          if (classRecord.rollNumberAdded === 'AUTO') {
            await studentService.updateClassRollNumberSequence(classRecord.id, rollNumber);
          }
        }

        // NEW: store the student / class / branch / institution / session mapping
        await studentService.syncStudentSession({ student, classRecord, userId });

        results.push({
          row: rowNumber,
          operation,
          action,
          admissionNo,
          rollNumber,
          id: student.id,
        });
      } catch (rowErr) {
        errors.push({
          studentName: raw.fullName || null,
          row: rowNumber,
          admissionNo: raw.admissionNo || null,
          message: rowErr.message || 'Unknown error',
        });
      }
    }

    return sendSuccess(
      res,
      200,
      operation === 'validate'
        ? 'Bulk student validation complete'
        : 'Bulk student upload processed',
      {
        operation,
        totalRows: rows.length,
        validCount: results.length,
        failedCount: errors.length,
        results,
        errors,
      }
    );
  } catch (error) {
    next(error);
  }
}

const ALLOWED_STATUS_FULL = ['ACTIVE', 'INACTIVE', 'ALUMNI', 'TRANSFERRED'];

/**
 * GET /api/v1/students/students-by-session
 *
 * Query (all optional):
 *   classId, sessionId (alias: academicSessionId)
 *   branchId, status, gender, search
 *   page, limit
 *
 * Behaviour:
 *   - Reads from LUStudentSessionId (source of truth for class + session).
 *   - `student` is joined in and used for RBAC / status / gender / search.
 *   - No sessionId  -> current ACTIVE session(s) for the caller's scope.
 *   - No classId    -> all classes the caller has access to.
 */
async function listStudentsBySession(req, res, next) {
  try {
    const {
      classId,
      sessionId,
      academicSessionId,
      branchId,
      status,
      gender,
      search,
      page: pageRaw,
      limit: limitRaw,
    } = req.query;

    const page = Math.max(1, parseInt(pageRaw ?? '1', 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(limitRaw ?? '20', 10) || 20));
    const skip = (page - 1) * limit;

    // 1. RBAC / scope filter — applied on the *student* relation
    const scopeWhere = buildStudentWhere(req.auth);

    const studentWhere = { ...scopeWhere };
    if (branchId) studentWhere.branchId = branchId;

    // 2. Status
    if (status) {
      if (!ALLOWED_STATUS_FULL.includes(status)) {
        throw ApiError.badRequest(
          'INVALID_STATUS',
          `status must be one of ${ALLOWED_STATUS_FULL.join(', ')}`
        );
      }
      studentWhere.status = status;
    } else {
      studentWhere.status = 'ACTIVE';
    }

    // 3. Gender
    if (gender) {
      if (!ALLOWED_GENDER.includes(gender)) {
        throw ApiError.badRequest(
          'INVALID_GENDER',
          `gender must be one of ${ALLOWED_GENDER.join(', ')}`
        );
      }
      studentWhere.gender = gender;
    }

    // 4. Free-text search — same fields as the existing list API
    if (search) {
      const term = String(Array.isArray(search) ? search[0] : search).trim();
      if (term) {
        studentWhere.OR = [
          { fullName: { contains: term } },
          { admissionNo: { contains: term } },
          { rollNumber: { contains: term } },
          { parentContact: { contains: term } },
        ];
      }
    }

    // 5. Build the LU query
    const luWhere = { student: studentWhere };
    if (classId) luWhere.classId = classId;

    const resolvedSessionId = sessionId || academicSessionId;

    if (resolvedSessionId) {
      luWhere.academicSessionId = resolvedSessionId;
    } else {
      // Fall back to the current session(s) — scoped by RBAC
      const sessionIds = await studentService.resolveCurrentSessionIds({ scopeWhere });
      if (sessionIds.length === 0) {
        return sendSuccess(res, 200, 'No active academic session found', {
          items: [],
          meta: { page, limit, total: 0, totalPages: 1 },
        });
      }
      luWhere.academicSessionId = { in: sessionIds };
    }

    // 6. Execute in parallel
    const [rows, total] = await Promise.all([
      queryService.findAll('luStudentSessionId', luWhere, {
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          // Authoritative class / session info for the enrollment
          class: { include: { academicSession: true } },
          academicSession: true,
          branch: true,
          institution: true,
          // Student profile
          student: {
            include: {
              branch: true,
              class: { include: { academicSession: true } },
            },
          },
        },
      }),
      queryService.count('luStudentSessionId', luWhere),
    ]);

    // 7. Shape response — student fields, but class/branch/session come
    //    from the LU row (so future removal of student.classId won't break this)
    const formattedItems = rows.map((row) => {
      const student = row.student || {};
      const shaped = {
        ...student,
        class: row.class ?? student.class,
        branch: row.branch ?? student.branch,
        academicSession: row.academicSession ?? row.class?.academicSession ?? null,
      };
      return validator.validate('listStudentsResponse', shaped);
    });

    return sendSuccess(res, 200, 'Students fetched successfully', {
      items: formattedItems,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
        filters: {
          classId: classId ?? null,
          sessionId: resolvedSessionId ?? 'CURRENT',
          branchId: branchId ?? null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createStudent,
  listStudents,
  getStudent,
  updateStudent,
  updateStudentStatus,
  bulkProcessStudents,
  listStudentsBySession,
};
