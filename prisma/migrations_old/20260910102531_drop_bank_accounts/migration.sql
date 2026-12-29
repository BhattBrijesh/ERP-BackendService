/*
  Warnings:

  - The primary key for the `audit_logs` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `audit_logs` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - The primary key for the `branches` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to drop the column `isActive` on the `branches` table. All the data in the column will be lost.
  - You are about to alter the column `id` on the `branches` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - The primary key for the `institutions` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `institutions` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - The primary key for the `students` table will be changed. If it partially fails, the table could be left without primary key constraint.
  - You are about to alter the column `id` on the `students` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Char(36)`.
  - You are about to drop the `academic_nodes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `bank_accounts` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `college_student_details` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `school_student_details` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[contactPersonUserId]` on the table `institutions` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `contactPersonUserId` to the `institutions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `createdBy` to the `institutions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `createdByUserId` to the `institutions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedBy` to the `institutions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedByUserId` to the `institutions` table without a default value. This is not possible if the table is not empty.
  - Added the required column `academicSessionId` to the `students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `classId` to the `students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `createdBy` to the `students` table without a default value. This is not possible if the table is not empty.
  - Added the required column `updatedBy` to the `students` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `academic_nodes` DROP FOREIGN KEY `academic_nodes_branchId_fkey`;

-- DropForeignKey
ALTER TABLE `academic_nodes` DROP FOREIGN KEY `academic_nodes_parentId_fkey`;

-- DropForeignKey
ALTER TABLE `college_student_details` DROP FOREIGN KEY `college_student_details_academicSessionId_fkey`;

-- DropForeignKey
ALTER TABLE `college_student_details` DROP FOREIGN KEY `college_student_details_programId_fkey`;

-- DropForeignKey
ALTER TABLE `college_student_details` DROP FOREIGN KEY `college_student_details_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `college_student_details` DROP FOREIGN KEY `college_student_details_semesterId_fkey`;

-- DropForeignKey
ALTER TABLE `college_student_details` DROP FOREIGN KEY `college_student_details_streamId_fkey`;

-- DropForeignKey
ALTER TABLE `college_student_details` DROP FOREIGN KEY `college_student_details_studentId_fkey`;

-- DropForeignKey
ALTER TABLE `school_student_details` DROP FOREIGN KEY `school_student_details_academicYearId_fkey`;

-- DropForeignKey
ALTER TABLE `school_student_details` DROP FOREIGN KEY `school_student_details_classId_fkey`;

-- DropForeignKey
ALTER TABLE `school_student_details` DROP FOREIGN KEY `school_student_details_sectionId_fkey`;

-- DropForeignKey
ALTER TABLE `school_student_details` DROP FOREIGN KEY `school_student_details_studentId_fkey`;

ALTER TABLE `students` DROP FOREIGN KEY `students_branchId_fkey`;

ALTER TABLE `branches` DROP FOREIGN KEY `branches_sourceBranchId_fkey`;
ALTER TABLE `branches` DROP FOREIGN KEY `branches_institutionId_fkey`;


-- AlterTable
ALTER TABLE `audit_logs` DROP PRIMARY KEY,
    MODIFY `id` CHAR(36) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `branches` DROP PRIMARY KEY,
    DROP COLUMN `isActive`,
    ADD COLUMN `status` ENUM('ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'ACTIVE',
    MODIFY `id` CHAR(36) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `institutions` DROP PRIMARY KEY,
    ADD COLUMN `contactPersonUserId` VARCHAR(191) NOT NULL,
    ADD COLUMN `createdBy` VARCHAR(191) NOT NULL,
    ADD COLUMN `createdByUserId` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedBy` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedByUserId` VARCHAR(191) NOT NULL,
    MODIFY `id` CHAR(36) NOT NULL,
    MODIFY `status` ENUM('ACTIVE', 'PENDING', 'INACTIVE', 'SUSPENDED') NOT NULL DEFAULT 'PENDING',
    ADD PRIMARY KEY (`id`);

-- AlterTable
ALTER TABLE `students` DROP PRIMARY KEY,
    ADD COLUMN `academicSessionId` VARCHAR(191) NOT NULL,
    ADD COLUMN `classId` VARCHAR(191) NOT NULL,
    ADD COLUMN `createdBy` VARCHAR(191) NOT NULL,
    ADD COLUMN `updatedBy` VARCHAR(191) NOT NULL,
    MODIFY `id` CHAR(36) NOT NULL,
    ADD PRIMARY KEY (`id`);

-- DropTable
DROP TABLE `academic_nodes`;

-- DropTable
DROP TABLE `bank_accounts`;

-- DropTable
DROP TABLE `college_student_details`;

-- DropTable
DROP TABLE `school_student_details`;

-- CreateTable
CREATE TABLE `Classes` (
    `id` CHAR(36) NOT NULL,
    `code` VARCHAR(22) NOT NULL,
    `name` VARCHAR(100) NOT NULL,
    `displayName` VARCHAR(100) NOT NULL,
    `institutionId` VARCHAR(191) NOT NULL,
    `branchId` VARCHAR(191) NOT NULL,
    `programId` VARCHAR(191) NOT NULL,
    `programName` VARCHAR(100) NOT NULL,
    `streamId` VARCHAR(191) NOT NULL,
    `streamName` VARCHAR(100) NOT NULL,
    `semesterId` VARCHAR(191) NOT NULL,
    `semesterName` VARCHAR(100) NOT NULL,
    `sectionId` VARCHAR(191) NOT NULL,
    `sectionName` VARCHAR(100) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL,

    INDEX `Classes_programId_idx`(`programId`),
    INDEX `Classes_streamId_idx`(`streamId`),
    INDEX `Classes_semesterId_idx`(`semesterId`),
    INDEX `Classes_sectionId_idx`(`sectionId`),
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
    `startDate` DATETIME(3) NOT NULL,
    `endDate` DATETIME(3) NOT NULL,
    `status` ENUM('ACTIVE', 'INACTIVE', 'ARCHIVED') NOT NULL DEFAULT 'ACTIVE',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdBy` VARCHAR(191) NOT NULL,
    `updatedAt` DATETIME(3) NOT NULL,
    `updatedBy` VARCHAR(191) NOT NULL,

    INDEX `academic_sessions_branchId_idx`(`branchId`),
    UNIQUE INDEX `academic_sessions_branchId_code_key`(`branchId`, `code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `institutions_contactPersonUserId_key` ON `institutions`(`contactPersonUserId`);

-- CreateIndex
CREATE INDEX `students_classId_idx` ON `students`(`classId`);

-- CreateIndex
CREATE INDEX `students_branchId_idx` ON `students`(`branchId`);

-- CreateIndex
CREATE INDEX `students_branchId_classId_idx` ON `students`(`branchId`, `classId`);

-- CreateIndex
CREATE INDEX `students_id_idx` ON `students`(`id`);

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Classes` ADD CONSTRAINT `Classes_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `academic_sessions` ADD CONSTRAINT `academic_sessions_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `Classes`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `students` ADD CONSTRAINT `students_academicSessionId_fkey` FOREIGN KEY (`academicSessionId`) REFERENCES `academic_sessions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `students` ADD CONSTRAINT `students_branchId_fkey` FOREIGN KEY (`branchId`) REFERENCES `branches`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `branches` ADD CONSTRAINT `branches_sourceBranchId_fkey` FOREIGN KEY (`sourceBranchId`) REFERENCES `branches`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `branches` ADD CONSTRAINT `branches_institutionId_fkey` FOREIGN KEY (`institutionId`) REFERENCES `institutions`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
