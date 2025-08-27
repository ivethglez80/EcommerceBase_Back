import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';

import { AuthModule } from './auth/auth.module';
import { CartModule } from './cart/cart.module';

import { CdcolorModule } from './cdcolor/cdcolor.module';
import { CddesignimageModule } from './CDDesignImage/cddesignimage.module';
import { CdfontModule } from './cdfont/cdfont.module';

import { CloudinaryModule } from './cloudinary/cloudinary.module';
import { CouponModule } from './coupon/coupon.module';
import { DeliveryModule } from './Delivery/delivery.module';
import { DeliveryImageModule } from './deliveryImage/delivery-image.module';
import { EventType } from '@prisma/client';
import { PaymentModule } from './payment/payment.module';
import { PaymentPartModule } from './payment-part/payment-part.module';
import { ProductModule } from './product/product.module';
import { RefundModule } from './product_refund/refund.module';
import { ProductCategoryModule } from './product-category/product-category.module';
import { ProductImageModule } from './product-image/product-image.module';
import { ProfileModule } from './profile/profile.module';
import { ProvincesModule } from './provinces/provinces.module';
import { PublicSubscriptionModule } from './public-subscription/public-subscription.module';
import { StoreModule } from './store/store.module';
import { ThemesModule } from './theme/theme.module';
import { UserModule } from './user/user.module';
import { AddressModule } from './userAddress/address.module';
import { FavoriteModule } from './favorite/favorite.module';

import { MercadoPagoModule } from './mercado-pago/mercado-pago.module';
import { EventTypeModule } from './eventType/eventtype.module';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    PrismaModule,

    AuthModule,
    CartModule,

    CdcolorModule,
    CddesignimageModule,
    CdfontModule,

    CloudinaryModule,
    CouponModule,
    DeliveryModule,
    DeliveryImageModule,
    EventTypeModule,
    PaymentModule,
    PaymentPartModule,
    ProductModule,
    RefundModule,
    ProductCategoryModule,
    ProductImageModule,
    ProfileModule,
    ProvincesModule,
    PublicSubscriptionModule,
    StoreModule,
    ThemesModule,
    UserModule,
    AddressModule,
    FavoriteModule,

    MercadoPagoModule,
  ],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
