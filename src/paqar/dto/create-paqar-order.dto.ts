// src/paqar/dto/create-paqar-order.dto.ts

import { IsString, IsNumber, IsOptional, IsEnum, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum PaqArServiceType {
  CP = 'CP',   // Paq.ar - Domicilio
  EP = 'EP',   // Paq.ar - Sucursal
  
  
}

export class PaqArOrderSenderDto {
  @IsString()
  calle!: string;

  @IsString()
  localidad!: string;

  @IsString()
  provincia!: string;

  @IsString()
  codigoPostal!: string;

  @IsString()
  nombreApellido!: string;

  @IsString()
  email!: string;

  @IsString()
  telefono!: string;
}

export class PaqArOrderRecipientDto {
  @IsString()
  calle!: string;

  @IsString()
  localidad!: string;

  @IsString()
  provincia!: string;

  @IsString()
  codigoPostal!: string;

  @IsString()
  nombreApellido!: string;

  @IsString()
  email!: string;

  @IsString()
  telefono!: string;
}

export class PaqArCreateOrderDto {
  @IsEnum(PaqArServiceType)
  servicio!: PaqArServiceType;

  @IsString()
  idOperacion!: string;

  @IsOptional()
  @IsString()
  sucursalRetiro?: string;

  @ValidateNested()
  @Type(() => PaqArOrderSenderDto)
  remitente!: PaqArOrderSenderDto;

  @ValidateNested()
  @Type(() => PaqArOrderRecipientDto)
  destinatario!: PaqArOrderRecipientDto;

  @IsString()
  contenido!: string;

  @IsNumber()
  pesoTotal!: number; // en gramos

  @IsOptional()
  @IsString()
  observaciones?: string;
}


export function buildPaqArOrderDto(
  cartId: number,
  sender: PaqArOrderSenderDto,
  recipient: PaqArOrderRecipientDto,
  pesoTotal: number,
  servicio: PaqArServiceType,
  sucursalRetiro?: string,
  observaciones?: string
): PaqArCreateOrderDto {
  return {
    idOperacion: `cart-${cartId}`,
    remitente: sender,
    destinatario: recipient,
    contenido: 'Productos de tienda online',
    pesoTotal,
    servicio,
    sucursalRetiro,
    observaciones,
  };
}
