'use strict';

module.exports = {
  academicSessionId: {
    required: 'Academic session is required',
  },
  classAppliedId: {
    required: 'Class applied for is required',
  },
  dateOfBirth: {
    required: 'Date of birth is required',
    format: 'Date of birth must be YYYY-MM-DD',
  },
  intendedStartDate: {
    required: 'Intended start date is required',
    format: 'Intended start date must be YYYY-MM-DD',
  },
  fatherName: {
    required: 'Father name is required',
  },
  fatherOccupation: {
    required: 'Father occupation is required',
  },
  fatherEmail: {
    required: 'Father email is required',
    format: 'Enter a valid father email address',
  },
  motherName: {
    required: 'Mother name is required',
  },
  motherOccupation: {
    required: 'Mother occupation is required',
  },
  primaryMobileNumber: {
    required: 'Primary mobile number is required',
    pattern: 'Mobile number must be 10 digits',
  },
};