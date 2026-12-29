// userStudents.response.schema.js
// Drop-in replacement for `userStudentsResponseSchema` (same $id: 'userStudentsResponse').
//
// Self-contained: student, class, branch and institution are defined INSIDE this schema
// (under `definitions`), so it does not depend on whichever `studentResponse` schema
// happens to be registered elsewhere, and it registers no extra $ids that could collide.
//
// Needs your Ajv instance to have `removeAdditional: true` (as your other response schemas do):
// anything not listed below is dropped from the response.

const text = { type: ['string', 'null'] };
// ISO string, or a Prisma Date object (res.json turns it into an ISO string)
const dateLike = { type: ['string', 'object', 'null'] };

const nullable = (name) => ({ oneOf: [{ type: 'null' }, { $ref: `#/definitions/${name}` }] });

const userStudentsResponseSchema = {
  $id: 'userStudentsResponse',
  type: 'object',
  additionalProperties: false,
  properties: {
    id: { type: 'string' },
    status: { type: 'string' },
    userId: { type: 'string' },
    studentId: { type: 'string' },
    createdAt: dateLike,
    student: nullable('student'),
  },

  definitions: {
    student: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string' },
        branchId: { type: 'string' },
        classId: { type: 'string' },
        institutionId: text, // Student.institutionId is optional

        fullName: { type: 'string' },
        admissionNo: { type: 'string' },
        rollNumber: text, // Student.rollNumber is optional
        admissionDate: dateLike,
        dateOfBirth: dateLike,
        gender: { type: 'string' },
        photoUrl: text,
        status: { type: 'string' },

        addressLine1: { type: 'string' },
        city: { type: 'string' },
        state: { type: 'string' },
        pinCode: { type: 'string' },

        parentName: { type: 'string' },
        parentContact: { type: 'string' },
        parentEmail: text,
        relationship: { type: 'string' },

        createdAt: dateLike,
        updatedAt: dateLike,

        class: nullable('class'),
        branch: nullable('branch'),
        institution: nullable('institution'),
      },
    },

    class: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string' },
        code: { type: 'string' },
        name: { type: 'string' },
        displayName: { type: 'string' },
        programName: { type: 'string' },
        streamName: text,
        semesterName: text,
        sectionName: { type: 'string' },
        status: { type: 'string' },
      },
    },

    branch: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        code: { type: 'string' },
        type: { type: 'string' },
        board: text,
        contactNumber: text,
        email: text,
        address: text,
        city: text,
        state: text,
        pinCode: text,
        status: { type: 'string' },
      },
    },

    institution: {
      type: 'object',
      additionalProperties: false,
      properties: {
        id: { type: 'string' },
        name: { type: 'string' },
        code: { type: 'string' },
        website: text,
        logoUrl: text,
        email: text,
        status: { type: 'string' },
      },
    },
  },
};

module.exports = { userStudentsResponseSchema };