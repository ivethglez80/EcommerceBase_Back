import { IsString } from "class-validator";

export class PaqArTrackingRequestDto {
  @IsString()
  trackingNumber!: string;
}

export const buildTrackingRequest = (trackingNumber: string): PaqArTrackingRequestDto => ({
  trackingNumber,
});