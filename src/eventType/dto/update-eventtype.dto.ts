import { PartialType } from '@nestjs/mapped-types';
import { CreateEventTypeDto } from './create-eventtype.dto';

export class UpdateEventTypeDto extends PartialType(CreateEventTypeDto) {}