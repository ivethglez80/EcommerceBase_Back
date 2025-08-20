import { IsString, IsNumber, IsOptional, IsEnum, IsInt, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export enum PaqArServiceType {
  CP = 'CP', // A domicilio
  EP = 'EP', // A sucursal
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

  @IsInt()
  @Min(1)
  pesoTotal!: number; // en gramos

  @IsInt()
  @Min(1)
  alto!: number; // cm

  @IsInt()
  @Min(1)
  ancho!: number; // cm

  @IsInt()
  @Min(1)
  largo!: number; // cm (depth)

  @IsOptional()
  @IsString()
  observaciones?: string;
}

export function buildPaqArOrderDto(
  cartId: number,
  sender: PaqArOrderSenderDto,
  recipient: PaqArOrderRecipientDto,
  pesoTotal: number,
  alto: number,
  ancho: number,
  largo: number,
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
    alto,
    ancho,
    largo,
    servicio,
    sucursalRetiro,
    observaciones,
  };
}
