import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PaqArCreateOrderDto } from './dto/create-paqar-order.dto';
import { PaqArLabelRequestDto } from './dto/label-request.dto';
import { PaqArTrackingRequestDto } from './dto/tracking-request.dto';
import { PaqArRateRequestDto } from './dto/quote-request.dto';

@Injectable()
export class PaqArService {
  private readonly apiUrl = 'https://api.correoargentino.com.ar/paq-ar/v2';
  private readonly agreement = process.env.PAQ_AR_AGREEMENT!;
  private readonly token = process.env.PAQ_AR_TOKEN!;

  constructor(private readonly http: HttpService) {}

  private getHeaders() {
    return {
      Authorization: `Bearer ${this.token}`,
      'Content-Type': 'application/json',
      acuerdo: this.agreement,
    };
  }

  async createOrder(dto: PaqArCreateOrderDto): Promise<any> {
    const response = await this.http.axiosRef.post(
      `${this.apiUrl}/envios`,
      dto,
      { headers: this.getHeaders() },
    );
    return response.data;
  }

  async getLabel(dto: PaqArLabelRequestDto): Promise<any> {
    const response = await this.http.axiosRef.post(
      `${this.apiUrl}/etiquetas`,
      dto,
      { headers: this.getHeaders() },
    );
    return response.data;
  }

  async trackOrder(dto: PaqArTrackingRequestDto): Promise<any> {
    const response = await this.http.axiosRef.post(
      `${this.apiUrl}/tracking`,
      dto,
      { headers: this.getHeaders() },
    );
    return response.data;
  }

 async getRates(dto: PaqArRateRequestDto): Promise<any> {
  const response = await this.http.axiosRef.post(
    `${this.apiUrl}/rates`,
    dto,
    { headers: this.getHeaders() },
  );
  return response.data;
}

}
