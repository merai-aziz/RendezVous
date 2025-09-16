import { Module } from '@nestjs/common';
import { EtablissementService } from './etablissement.service';
import { EtablissementController } from './etablissement.controller';
import { Etablissement } from './entities/etablissement.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
   imports: [
    TypeOrmModule.forFeature([Etablissement]), // Ajoutez cette ligne
  ],
  controllers: [EtablissementController],
  providers: [EtablissementService],
})
export class EtablissementModule {}
