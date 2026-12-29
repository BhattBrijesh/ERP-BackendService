-- CreateTable
CREATE TABLE `institutions` (
    `id` CHAR(36) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `website` VARCHAR(191) NULL,
    `logoUrl` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
    `email` VARCHAR(191) NOT NULL,
    `contactNumber` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `pinCode` VARCHAR(191) NULL,
    `contactPersonName` VARCHAR(191) NULL,
    `contactPersonEmail` VARCHAR(191) NULL,
    `contactPersonNumber` VARCHAR(191) NULL,
    `tenantId` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `institutions_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `branches` (
    `id` CHAR(36) NOT NULL,
    `institutionId` VARCHAR(191) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `type` ENUM('SCHOOL', 'COLLEGE') NOT NULL,
    `isMainBranch` BOOLEAN NOT NULL DEFAULT false,
    `board` VARCHAR(191) NULL,
    `contactNumber` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `address` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `state` VARCHAR(191) NOT NULL,
    `pinCode` VARCHAR(191) NOT NULL,
    `contactPersonName` VARCHAR(191) NOT NULL,
    `contactPersonEmail` VARCHAR(191) NOT NULL,
    `configurationType` VARCHAR(191) NULL,
    `sourceBranchId` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `branches_institutionId_code_key`(`institutionId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Classes` (
    `id` CHAR(36) NOT NULL,
    `code` VARCHAR(22) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `displayName` VARCHAR(100) NOT NULL,
    `institutionId` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NOT NULL,
    `academicSessionId` VARCHAR(191) NULL,
    `programId` VARCHAR(191) NOT NULL,
    `programName` VARCHAR(100) NOT NULL,
    `streamId` VARCHAR(191) NULL,
    `streamName` VARCHAR(100) NULL,
    `semesterId` VARCHAR(191) NULL,
    `semesterName` VARCHAR(100) NULL,
    `sectionId` VARCHAR(191) NOT NULL,
    `sectionName` VARCHAR(100) NOT NULL,
    `rollNumberAdded` VARCHAR(191) NULL,
    `rollNumberSequence` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `Classes_programId_idx`(`programId`),
    INDEX `Classes_streamId_idx`(`streamId`),
    INDEX `Classes_semesterId_idx`(`semesterId`),
    INDEX `Classes_sectionId_idx`(`sectionId`),
    INDEX `Classes_academicSessionId_idx`(`academicSessionId`),
    UNIQUE INDEX `Classes_institutionId_branchId_code_key`(`institutionId`, `branchId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `academic_sessions` (
    `id` CHAR(36) NOT NULL,
    `code` VARCHAR(22) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `description` VARCHAR(255) NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `institutionId` VARCHAR(191) NULL,
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `academic_sessions_branchId_idx`(`branchId`),
    UNIQUE INDEX `academic_sessions_branchId_code_key`(`branchId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `students` (
    `id` CHAR(36) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `classId` VARCHAR(191) NULL,
    `institutionId` VARCHAR(191) NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `admissionNo` VARCHAR(191) NULL,
    `rollNumber` VARCHAR(191) NULL,
    `admissionDate` DATETIME(3) NULL,
    `dateOfBirth` DATETIME(3) NOT NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    `photoUrl` VARCHAR(191) NULL,
    `status` ENUM('PROSPECT', 'APPLICANT', 'ENROLLED', 'ACTIVE', 'INACTIVE', 'ALUMNI', 'TRANSFERRED') NOT NULL DEFAULT 'ACTIVE',
    `addressLine1` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `pinCode` VARCHAR(191) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `students_admissionNo_key`(`admissionNo`),
    INDEX `students_classId_idx`(`classId`),
    INDEX `students_branchId_idx`(`branchId`),
    INDEX `students_branchId_classId_idx`(`branchId`, `classId`),
    UNIQUE INDEX `students_classId_rollNumber_key`(`classId`, `rollNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LUStudentSessionId` (
    `id` CHAR(36) NOT NULL,
    `studentId` CHAR(36) NOT NULL,
    `classId` CHAR(36) NOT NULL,
    `branchId` CHAR(36) NOT NULL,
    `institutionId` CHAR(36) NOT NULL,
    `academicSessionId` CHAR(36) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `LUStudentSessionId_classId_idx`(`classId`),
    INDEX `LUStudentSessionId_branchId_idx`(`branchId`),
    INDEX `LUStudentSessionId_institutionId_idx`(`institutionId`),
    INDEX `LUStudentSessionId_academicSessionId_idx`(`academicSessionId`),
    UNIQUE INDEX `LUStudentSessionId_studentId_academicSessionId_key`(`studentId`, `academicSessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` CHAR(36) NOT NULL,
    `module` VARCHAR(191) NOT NULL,
    `action` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NULL,
    `userRole` VARCHAR(191) NULL,
    `institutionId` VARCHAR(191) NULL,
    `previousValue` JSON NULL,
    `newValue` JSON NULL,
    `result` VARCHAR(191) NOT NULL,
    `response` JSON NULL,
    `request` JSON NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_student_links` (
    `id` CHAR(36) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `createdBy` VARCHAR(191) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL,
    `studentId` VARCHAR(191) NOT NULL,

    INDEX `user_student_links_userId_idx`(`userId`),
    INDEX `user_student_links_studentId_idx`(`studentId`),
    UNIQUE INDEX `user_student_links_userId_studentId_key`(`userId`, `studentId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `employee` (
    `id` CHAR(36) NOT NULL,
    `institutionId` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `employeeCode` VARCHAR(30) NOT NULL,
    `biometricCode` VARCHAR(30) NULL,
    `fullName` VARCHAR(150) NOT NULL,
    `type` VARCHAR(191) NOT NULL,
    `designation` VARCHAR(100) NOT NULL,
    `department` VARCHAR(100) NULL,
    `email` VARCHAR(191) NOT NULL,
    `contactNumber` VARCHAR(191) NOT NULL,
    `gender` ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    `dateOfBirth` DATETIME(3) NULL,
    `dateOfJoining` DATETIME(3) NULL,
    `photoUrl` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ON_LEAVE', 'TERMINATED') NOT NULL DEFAULT 'ACTIVE',
    `addressLine1` VARCHAR(191) NOT NULL,
    `city` VARCHAR(191) NOT NULL,
    `state` VARCHAR(191) NOT NULL,
    `pinCode` VARCHAR(191) NOT NULL,
    `aadhaarNumber` VARCHAR(191) NOT NULL,
    `panNumber` VARCHAR(191) NOT NULL,
    `uanNumber` VARCHAR(191) NOT NULL,
    `epfNumber` VARCHAR(191) NOT NULL,
    `terminationDate` DATETIME(3) NULL,
    `terminationReason` VARCHAR(500) NULL,
    `bankAccountHolderName` VARCHAR(150) NULL,
    `bankName` VARCHAR(150) NULL,
    `bankAccountNumber` VARCHAR(30) NULL,
    `bankIfscCode` VARCHAR(11) NULL,
    `bankBranchName` VARCHAR(150) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `employee_bankAccountNumber_key`(`bankAccountNumber`),
    INDEX `employee_institutionId_idx`(`institutionId`),
    INDEX `employee_type_idx`(`type`),
    UNIQUE INDEX `employee_institutionId_employeeCode_key`(`institutionId`, `employeeCode`),
    UNIQUE INDEX `employee_institutionId_biometricCode_key`(`institutionId`, `biometricCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_employee_links` (
    `id` CHAR(36) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `employeeId` VARCHAR(191) NULL,
    `institutionId` VARCHAR(191) NOT NULL,
    `relatedId` VARCHAR(191) NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `relationshipType` VARCHAR(50) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `user_employee_links_userId_idx`(`userId`),
    UNIQUE INDEX `user_employee_links_userId_employeeId_key`(`userId`, `employeeId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fee_structures` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `classId` CHAR(36) NOT NULL,
    `academicSessionId` CHAR(36) NULL,
    `gracePeriod` VARCHAR(50) NOT NULL,
    `isPublish` BOOLEAN NOT NULL DEFAULT false,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `fee_structures_classId_key`(`classId`),
    INDEX `fee_structures_classId_idx`(`classId`),
    INDEX `fee_structures_academicSessionId_idx`(`academicSessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fee_structure_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `feeStructureId` INTEGER NOT NULL,
    `feeCategoryId` VARCHAR(191) NOT NULL,
    `feeCategoryName` VARCHAR(100) NOT NULL,
    `frequency` ENUM('ONE_TIME', 'MONTHLY', 'QUARTERLY', 'HALF_YEARLY', 'YEARLY') NOT NULL,
    `occurrences` INTEGER NOT NULL,
    `feeAmount` DECIMAL(12, 2) NOT NULL,
    `isAllowPartialPayment` BOOLEAN NOT NULL DEFAULT true,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `fee_structure_items_feeCategoryId_idx`(`feeCategoryId`),
    UNIQUE INDEX `fee_structure_items_feeStructureId_feeCategoryId_key`(`feeStructureId`, `feeCategoryId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `student_fee_items` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `studentId` CHAR(36) NOT NULL,
    `feeStructureItemId` INTEGER NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,
    `paidAmount` DECIMAL(12, 2) NOT NULL DEFAULT 0,
    `status` VARCHAR(191) NOT NULL,
    `dueDate` DATETIME(3) NOT NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `student_fee_items_studentId_idx`(`studentId`),
    INDEX `student_fee_items_feeStructureItemId_idx`(`feeStructureItemId`),
    INDEX `student_fee_items_studentId_status_idx`(`studentId`, `status`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `application_requests` (
    `id` CHAR(36) NOT NULL,
    `applicationNo` VARCHAR(191) NOT NULL,
    `institutionId` CHAR(36) NULL,
    `branchId` CHAR(36) NULL,
    `academicSessionId` CHAR(36) NULL,
    `academicSessionName` VARCHAR(191) NULL,
    `classAppliedId` CHAR(36) NULL,
    `classAppliedName` VARCHAR(191) NULL,
    `fullName` VARCHAR(191) NULL,
    `dateOfBirth` DATETIME(3) NULL,
    `gender` VARCHAR(191) NULL,
    `nationality` VARCHAR(191) NULL,
    `bloodGroup` VARCHAR(191) NULL,
    `religion` VARCHAR(191) NULL,
    `category` VARCHAR(50) NULL,
    `aadhaarNumber` VARCHAR(20) NULL,
    `studentEmail` VARCHAR(254) NULL,
    `photoUrl` VARCHAR(191) NULL,
    `fatherName` VARCHAR(150) NULL,
    `fatherOccupation` VARCHAR(150) NULL,
    `fatherEmail` VARCHAR(254) NULL,
    `fatherPrimaryNumber` VARCHAR(16) NULL,
    `fatherSecondaryNumber` VARCHAR(16) NULL,
    `motherName` VARCHAR(150) NULL,
    `motherOccupation` VARCHAR(150) NULL,
    `motherEmail` VARCHAR(254) NULL,
    `motherPrimaryNumber` VARCHAR(16) NULL,
    `motherSecondaryNumber` VARCHAR(16) NULL,
    `guardianName` VARCHAR(150) NULL,
    `guardianOccupation` VARCHAR(150) NULL,
    `guardianEmail` VARCHAR(254) NULL,
    `guardianRelationship` VARCHAR(30) NULL,
    `guardianPrimaryNumber` VARCHAR(16) NULL,
    `guardianSecondaryNumber` VARCHAR(16) NULL,
    `fatherAccessApprovedAt` DATETIME(3) NULL,
    `motherAccessApprovedAt` DATETIME(3) NULL,
    `guardianAccessApprovedAt` DATETIME(3) NULL,
    `previousSchool` VARCHAR(191) NULL,
    `previousClassId` VARCHAR(191) NULL,
    `previousClassName` VARCHAR(191) NULL,
    `address` VARCHAR(191) NULL,
    `addressLine2` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `pinCode` VARCHAR(191) NULL,
    `isPermanentAddressSame` BOOLEAN NOT NULL DEFAULT false,
    `permanentAddressLine1` VARCHAR(191) NULL,
    `permanentAddressLine2` VARCHAR(191) NULL,
    `permanentCity` VARCHAR(191) NULL,
    `permanentState` VARCHAR(191) NULL,
    `permanentPinCode` VARCHAR(191) NULL,
    `hasSiblingInSchool` BOOLEAN NOT NULL DEFAULT false,
    `admissionType` VARCHAR(191) NOT NULL DEFAULT 'REGULAR',
    `sectionPreference` VARCHAR(191) NULL,
    `campusName` VARCHAR(191) NULL,
    `intendedStartDate` DATETIME(3) NULL,
    `sourceOfInfo` JSON NULL,
    `additionalInfo` TEXT NULL,
    `documents` JSON NULL,
    `status` VARCHAR(50) NOT NULL DEFAULT 'DRAFT',
    `statusHistory` JSON NULL,
    `paymentMode` VARCHAR(20) NULL,
    `feeStatus` VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
    `feeVerifiedAt` DATETIME(3) NULL,
    `paymentVerificationRef` VARCHAR(191) NULL,
    `provisioningStatus` VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    `applicantPasswordHash` VARCHAR(255) NULL,
    `submittedAt` DATETIME(3) NULL,
    `applicationId` CHAR(36) NULL,
    `convertedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `application_requests_applicationNo_key`(`applicationNo`),
    UNIQUE INDEX `application_requests_applicationId_key`(`applicationId`),
    INDEX `application_requests_fatherPrimaryNumber_idx`(`fatherPrimaryNumber`),
    INDEX `application_requests_motherPrimaryNumber_idx`(`motherPrimaryNumber`),
    INDEX `application_requests_guardianPrimaryNumber_idx`(`guardianPrimaryNumber`),
    INDEX `application_requests_status_idx`(`status`),
    INDEX `application_requests_feeStatus_idx`(`feeStatus`),
    INDEX `application_requests_provisioningStatus_idx`(`provisioningStatus`),
    INDEX `application_requests_institutionId_branchId_idx`(`institutionId`, `branchId`),
    INDEX `application_requests_academicSessionId_idx`(`academicSessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `applications` (
    `id` CHAR(36) NOT NULL,
    `applicationNo` VARCHAR(191) NOT NULL,
    `academicSessionId` CHAR(36) NOT NULL,
    `academicSessionName` VARCHAR(191) NOT NULL,
    `classAppliedId` CHAR(36) NOT NULL,
    `classAppliedName` VARCHAR(191) NOT NULL,
    `institutionId` CHAR(36) NULL,
    `branchId` CHAR(36) NOT NULL,
    `photoUrl` VARCHAR(191) NULL,
    `fullName` VARCHAR(191) NOT NULL,
    `dateOfBirth` DATETIME(3) NOT NULL,
    `gender` VARCHAR(191) NOT NULL,
    `nationality` VARCHAR(191) NOT NULL,
    `bloodGroup` VARCHAR(191) NULL,
    `religion` VARCHAR(191) NULL,
    `aadhaarNumber` VARCHAR(20) NULL,
    `category` VARCHAR(50) NULL,
    `studentEmail` VARCHAR(254) NULL,
    `previousSchool` VARCHAR(191) NULL,
    `previousClassId` VARCHAR(191) NULL,
    `previousClassName` VARCHAR(191) NULL,
    `submittedByUserId` CHAR(36) NULL,
    `submittedAt` DATETIME(3) NULL,
    `address` VARCHAR(191) NULL,
    `addressLine2` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `pinCode` VARCHAR(191) NULL,
    `isPermanentAddressSame` BOOLEAN NOT NULL DEFAULT false,
    `permanentAddressLine1` VARCHAR(191) NULL,
    `permanentAddressLine2` VARCHAR(191) NULL,
    `permanentCity` VARCHAR(191) NULL,
    `permanentState` VARCHAR(191) NULL,
    `permanentPinCode` VARCHAR(191) NULL,
    `hasSiblingInSchool` BOOLEAN NOT NULL DEFAULT false,
    `admissionType` VARCHAR(191) NOT NULL DEFAULT 'REGULAR',
    `sectionPreference` VARCHAR(191) NULL,
    `campusName` VARCHAR(191) NULL,
    `intendedStartDate` DATETIME(3) NOT NULL,
    `sourceOfInfo` JSON NULL,
    `additionalInfo` TEXT NULL,
    `applicationStatusCode` VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED',
    `applicationStatusCodeName` VARCHAR(50) NOT NULL,
    `paymentMode` VARCHAR(20) NULL,
    `feeStatus` VARCHAR(20) NOT NULL DEFAULT 'UNPAID',
    `feeVerifiedAt` DATETIME(3) NULL,
    `paymentVerificationRef` VARCHAR(191) NULL,
    `studentId` CHAR(36) NOT NULL,
    `convertedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    UNIQUE INDEX `applications_applicationNo_key`(`applicationNo`),
    INDEX `applications_studentId_idx`(`studentId`),
    INDEX `applications_applicationStatusCode_idx`(`applicationStatusCode`),
    INDEX `applications_classAppliedId_idx`(`classAppliedId`),
    INDEX `applications_academicSessionId_idx`(`academicSessionId`),
    INDEX `applications_institutionId_branchId_idx`(`institutionId`, `branchId`),
    UNIQUE INDEX `uq_application_student_branch_class_session`(`studentId`, `branchId`, `classAppliedId`, `academicSessionId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `guardians` (
    `id` CHAR(36) NOT NULL,
    `fullName` VARCHAR(150) NOT NULL,
    `occupation` VARCHAR(150) NULL,
    `email` VARCHAR(254) NULL,
    `primaryMobileNumber` VARCHAR(16) NOT NULL,
    `secondaryMobileNumber` VARCHAR(16) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `guardians_primaryMobileNumber_idx`(`primaryMobileNumber`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admission_documents` (
    `id` CHAR(36) NOT NULL,
    `applicationId` CHAR(36) NOT NULL,
    `documentName` VARCHAR(191) NOT NULL,
    `isRequired` BOOLEAN NOT NULL DEFAULT false,
    `fileName` VARCHAR(191) NULL,
    `fileKey` VARCHAR(500) NULL,
    `fileSize` INTEGER NULL,
    `uploadedAt` DATETIME(3) NULL,
    `Status` VARCHAR(191) NOT NULL DEFAULT 'PENDING',
    `verifiedAt` DATETIME(3) NULL,
    `verifiedBy` CHAR(36) NULL,
    `rejectionReason` VARCHAR(191) NULL,
    `rejectionComment` TEXT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `admission_documents_applicationId_idx`(`applicationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `student_guardians` (
    `studentId` CHAR(36) NOT NULL,
    `guardianId` CHAR(36) NOT NULL,
    `relationship` VARCHAR(30) NOT NULL,
    `isPrimaryContact` BOOLEAN NOT NULL DEFAULT false,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `student_guardians_guardianId_idx`(`guardianId`),
    PRIMARY KEY (`studentId`, `guardianId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `application_status_history` (
    `id` CHAR(36) NOT NULL,
    `applicationId` CHAR(36) NOT NULL,
    `statusCode` VARCHAR(50) NOT NULL,
    `statusName` VARCHAR(50) NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL DEFAULT 'system',

    INDEX `application_status_history_applicationId_createdAt_idx`(`applicationId`, `createdAt`),
    INDEX `application_status_history_statusCode_idx`(`statusCode`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `branches` ADD CONSTRAINT `branches_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `branches` ADD CONSTRAINT `branches_sourceBranchId_fkey` FOREIGN KEY (`sourceBranchId`) REFERENCES `branches`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_academicSessionId_fkey` FOREIGN KEY (`academicSessionId`) REFERENCES `academic_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `academic_sessions` ADD CONSTRAINT `academic_sessions_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `academic_sessions` ADD CONSTRAINT `academic_sessions_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `Classes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `Classes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LUStudentSessionId` ADD CONSTRAINT `LUStudentSessionId_academicSessionId_fkey` FOREIGN KEY (`academicSessionId`) REFERENCES `academic_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_student_links` ADD CONSTRAINT `user_student_links_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee` ADD CONSTRAINT `employee_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `employee` ADD CONSTRAINT `employee_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_employee_links` ADD CONSTRAINT `user_employee_links_employeeId_fkey` FOREIGN KEY (`employeeId`) REFERENCES `employee`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fee_structures` ADD CONSTRAINT `fee_structures_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `Classes`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fee_structures` ADD CONSTRAINT `fee_structures_academicSessionId_fkey` FOREIGN KEY (`academicSessionId`) REFERENCES `academic_sessions`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `fee_structure_items` ADD CONSTRAINT `fee_structure_items_feeStructureId_fkey` FOREIGN KEY (`feeStructureId`) REFERENCES `fee_structures`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_fee_items` ADD CONSTRAINT `student_fee_items_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_fee_items` ADD CONSTRAINT `student_fee_items_feeStructureItemId_fkey` FOREIGN KEY (`feeStructureItemId`) REFERENCES `fee_structure_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `application_requests` ADD CONSTRAINT `application_requests_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `applications`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `applications` ADD CONSTRAINT `applications_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `admission_documents` ADD CONSTRAINT `admission_documents_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_guardians` ADD CONSTRAINT `student_guardians_studentId_fkey` FOREIGN KEY (`studentId`) REFERENCES `students`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `student_guardians` ADD CONSTRAINT `student_guardians_guardianId_fkey` FOREIGN KEY (`guardianId`) REFERENCES `guardians`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `application_status_history` ADD CONSTRAINT `application_status_history_applicationId_fkey` FOREIGN KEY (`applicationId`) REFERENCES `applications`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

