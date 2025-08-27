import { PartialType } from '@nestjs/swagger';
import { CreateCustomerDesignDto } from './create-customer-design.dto';

export class UpdateCustomerDesignDto extends PartialType(CreateCustomerDesignDto) {}
