const ApiError = require('@/common/utils/apierror');
const { sendSuccess } = require('@/services/response.service');
const queryService = require('@/services/query.service');

const { validator } = require('@/validators/validator');

const linkUserStudent = async (req, res, next) => {
  try {
    const { userid } = req.params;
    const { studentId } = req.body;

    const existing = await queryService.findFirst('student', { id: studentId, status: 'ACTIVE' });
    if (!existing) {
      throw ApiError.notFound('STUDENT_NOT_FOUND', 'Student not found');
    }

    const isStudentLinked = await queryService.findFirst('userStudentLink', {
      userId: userid,
      studentId,
      status: 'ACTIVE',
    });

    if (isStudentLinked) {
      throw ApiError.conflict(
        'STUDENT_ALREADY_LINKED',
        'student has already been linked with the user'
      );
    }

    await queryService.create('userStudentLink', {
      userId: userid,
      studentId,
      status: 'ACTIVE',
      createdBy: req.user?.id,
      updatedBy: req.user?.id,
    });

    const data = validator.validate('studentResponse', existing);

    return sendSuccess(res, 200, 'Student linked to user successfully', data);
  } catch (error) {
    next(error);
  }
};

const getUserStudentLink = async (req, res, next) => {
  try {
    const { userid } = req.params;

    if (!userid) {
      throw ApiError.badRequest('USER_ID_REQUIRED', 'User ID is required');
    }

    // show only active students with there active institute and branch, for the given user 

    const linkedStudents = await queryService.findAll(
      'userStudentLink',
      {
        userId: userid,
        student: {
          status: 'ACTIVE', // student is active 
          branch: { institution: { status: 'ACTIVE' } }, // and their institute is active
        },
      },
      {
        include: {
          student: {
            include: {
              class: true, // class details
              branch: true, // branch details
              institution: true, // institute details
            },
          },
        },
      }
    );

    if (!linkedStudents.length) {
      return sendSuccess(res, 200, 'User student links retrieved successfully', []);
    }

    const links = linkedStudents.map((item) => validator.validate('userStudentsResponse', item));

    return sendSuccess(res, 200, 'User student links retrieved successfully', links);
  } catch (error) {
    next(error);
  }
};

const updateUserStudentLinkStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const status = req.body.status?.toUpperCase();

    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      throw ApiError.badRequest('VALIDATION_ERROR', 'Status must be ACTIVE or INACTIVE', {
        status: 'Must be ACTIVE or INACTIVE',
      });
    }

    const existingLink = await queryService.findFirst(
      'userStudentLink',
      { id },
      { include: { student: true } }
    );
    if (!existingLink) {
      throw ApiError.notFound('LINK_NOT_FOUND', 'User-student link not found');
    }
    if (existingLink.status === status) {
      return sendSuccess(res, 200, 'User-student Status already updated', existingLink);
    }

    const updatedLink = await queryService.update(
      'userStudentLink',
      { id: existingLink.id },
      { status, updatedBy: req.user?.id },
      { include: { student: true } }
    );

    return sendSuccess(res, 200, 'User-student Status updated successfully', updatedLink);
  } catch (error) {
    next(error);
  }
};

const updateUserStudentLink = async (req, res, next) => {
  try {
    const { id } = req.params; // link's own id — renamed from userid for clarity
    const { newStudentId } = req.body;

    const existingLink = await queryService.findFirst('userStudentLink', { id });
    if (!existingLink) {
      throw ApiError.notFound('LINK_NOT_FOUND', 'User-student link not found');
    }

    const newStudent = await queryService.findFirst('student', {
      id: newStudentId,
      status: 'ACTIVE',
    });
    if (!newStudent) {
      throw ApiError.notFound('STUDENT_NOT_FOUND', 'New student not found');
    }

    if (newStudentId === existingLink.studentId) {
      throw ApiError.badRequest('NO_OP', 'newStudentId is the same as the current linked student');
    }

    const duplicate = await queryService.findFirst('userStudentLink', {
      userId: existingLink.userId,
      studentId: newStudentId,
    });
    if (duplicate) {
      throw ApiError.conflict(
        'STUDENT_ALREADY_LINKED',
        'This user is already linked to the new student'
      );
    }

    const updatedLink = await queryService.update(
      'userStudentLink',
      { id: existingLink.id },
      { studentId: newStudentId, updatedBy: req.user?.id },
      { include: { student: true } }
    );

    return sendSuccess(res, 200, 'User-student link updated successfully', updatedLink);
  } catch (error) {
    next(error);
  }
};

const getUserEmployeeLink = async (req, res, next) => {
  try {
    const { userid } = req.params;

    if (!userid) {
      throw ApiError.badRequest('USER_ID_REQUIRED', 'User ID is required');
    }

    const links = await queryService.findAll(
      'userEmployeeLink',
      { userId: userid },
      { include: { employee: true } }
    );

    if (!links.length) {
      return sendSuccess(res, 200, 'User employee links retrieved successfully', []);
    }

    // const data = links.map((item)=>validator.validate('employeeResponse',item.employee))

    return sendSuccess(res, 200, 'User employee links retrieved successfully', links);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  linkUserStudent,
  getUserStudentLink,
  getUserEmployeeLink,
  updateUserStudentLink,
  updateUserStudentLinkStatus,
};
