import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { ProfileModule } from './profile/profile.module';
import { UserModule } from './user/user.module';
import { PublicSubscriptionModule } from './public-subscription/public-subscription.module';
import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { ProductModule } from './product/product.module';
import { ProductImageModule } from './product-image/product-image.module';
import { CartModule } from './cart/cart.module';
import { PaymentModule } from './payment/payment.module';
import { PaymentPartModule } from './payment-part/payment-part.module';

@Module({
  imports: [
    PrismaModule,
    ProfileModule,
    UserModule,
    PublicSubscriptionModule,
    CloudinaryModule,
    ProductModule,
    ProductImageModule,
    CartModule,
    PaymentModule,
    PaymentPartModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
