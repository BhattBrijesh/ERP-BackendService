/*
  Warnings:

  - A unique constraint covering the columns `[institutionId,branchId,academicSessionId,classAppliedId,fullName,dateOfBirth,fatherPrimaryNumber,motherPrimaryNumber]` on the table `application_requests` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `uq_application_request_student` ON `application_requests`(`institutionId`, `branchId`, `academicSessionId`, `classAppliedId`, `fullName`, `dateOfBirth`, `fatherPrimaryNumber`, `motherPrimaryNumber`);
