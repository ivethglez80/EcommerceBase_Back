/*
  Warnings:

  - You are about to alter the column `method` on the `PaymentPart` table. The data in that column could be lost. The data in that column will be cast from `VarChar(191)` to `Enum(EnumId(3))`.

*/
-- AlterTable
ALTER TABLE `PaymentPart` MODIFY `method` ENUM('CASH', 'TRANSFER', 'MERCADO_PAGO', 'TARJETA', 'PAYPAL') NOT NULL;
