/*
  Warnings:

  - Added the required column `department` to the `Address` table without a default value. This is not possible if the table is not empty.
  - Added the required column `floor` to the `Address` table without a default value. This is not possible if the table is not empty.
  - Added the required column `observation` to the `Address` table without a default value. This is not possible if the table is not empty.
  - Added the required column `streetNumber` to the `Address` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `Address` ADD COLUMN `department` VARCHAR(191) NOT NULL,
    ADD COLUMN `floor` VARCHAR(191) NOT NULL,
    ADD COLUMN `observation` TEXT NOT NULL,
    ADD COLUMN `streetNumber` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `Profile` MODIFY `bio` TEXT NULL;
