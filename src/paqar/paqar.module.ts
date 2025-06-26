import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { PaqArService } from './paqar.service';
import { PaqArController } from './paqar.controller';

@Module({
  imports: [HttpModule],
  controllers: [PaqArController],
  providers: [PaqArService],
  exports: [PaqArService],
})
export class PaqArModule {}
