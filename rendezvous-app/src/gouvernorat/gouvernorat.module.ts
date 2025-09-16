import { Module } from '@nestjs/common';
import { GouvernoratService } from './gouvernorat.service';
import { GouvernoratController } from './gouvernorat.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Gouvernorat } from './entities/gouvernorat.entity';

@Module({
   imports: [TypeOrmModule.forFeature([Gouvernorat])], // << OBLIGATOIRE
  controllers: [GouvernoratController],
  providers: [GouvernoratService],
  exports: [GouvernoratService],
})
export class GouvernoratModule {}
