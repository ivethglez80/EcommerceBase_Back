/*
  Warnings:

  - You are about to alter the column `documentType` on the `Profile` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(1))`.
  - You are about to alter the column `taxCategory` on the `Profile` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(2))`.

*/
-- AlterTable
ALTER TABLE `Profile` MODIFY `documentType` ENUM('DNI', 'CUIL', 'CUIT', 'OTRO') NULL,
    MODIFY `taxCategory` ENUM('CONSUMIDOR_FINAL', 'RESPONSABLE_INSCRIPTO', 'OTRO') NULL;
