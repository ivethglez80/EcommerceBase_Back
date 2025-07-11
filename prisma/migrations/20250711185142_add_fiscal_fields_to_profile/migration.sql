-- AlterTable
ALTER TABLE `Profile` ADD COLUMN `cuit` VARCHAR(191) NULL,
    ADD COLUMN `documentNumber` VARCHAR(191) NULL,
    ADD COLUMN `documentType` VARCHAR(191) NULL,
    ADD COLUMN `taxCategory` VARCHAR(191) NULL;
