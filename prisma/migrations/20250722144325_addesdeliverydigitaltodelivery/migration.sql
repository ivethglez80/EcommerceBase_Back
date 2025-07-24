-- AlterTable
ALTER TABLE `Delivery` ADD COLUMN `addressId` INTEGER NULL,
    MODIFY `deliveryStatus` ENUM('INITIAL', 'ORDER_RECEIVED', 'PREPARING', 'READY_FOR_PICKUP', 'READY_FOR_SHIPMENT', 'IN_TRANSIT', 'DELIVERED', 'REJECTED') NULL;

-- CreateIndex
CREATE INDEX `Delivery_cartId_idx` ON `Delivery`(`cartId`);

-- CreateIndex
CREATE INDEX `Delivery_addressId_idx` ON `Delivery`(`addressId`);

-- AddForeignKey
ALTER TABLE `Delivery` ADD CONSTRAINT `Delivery_addressId_fkey` FOREIGN KEY (`addressId`) REFERENCES `Address`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
