import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { BadRequestException } from '@nestjs/common';



async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
   const allowedOrigins = [
    'http://localhost:3000',         
    'https://diaespecial.vercel.app', 
  ];
  app.enableCors({
     origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origen no permitido: ${origin}`));
      }
    },
    credentials: true,
  })
   const config = new DocumentBuilder()
    .setTitle('DiaEspecialAPI')
    .setDescription('Endpoints')
    .setVersion('1.0')
    .addCookieAuth('token') 
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);

//   app.useGlobalPipes(
//   new ValidationPipe({
//     whitelist: true, 
//     forbidNonWhitelisted: true, 
//     transform: true, 
//   }),
// );
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    exceptionFactory: (errors) => {
      console.error('❌ Validación fallida:', errors);
      return new BadRequestException('Error de validación personalizada');
    },
  }),
);
  
app.use((req, res, next) => {
  console.log('🧪 Query sin procesar:', req.query, "type of query:", typeof(req.query));
  next();
});


  await app.listen(process.env.PORT ?? 3001);
}
bootstrap();
