import { IsString } from "class-validator";

export class PaqArLabelRequestDto {
  @IsString()
  trackingNumber!: string;  
}


export const buildLabelRequest = (tn: string): PaqArLabelRequestDto => ({
  trackingNumber: tn,
});
