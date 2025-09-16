import { Module } from '@nestjs/common';
import { RendezVousController } from './rendezvous.controller';
import { RendezVousService } from './rendezvous.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RendezVous } from './entities/rendezvous.entity';
import { Etablissement } from 'src/etablissement/entities/etablissement.entity';
import { Service } from 'src/service/entities/service.entity';
import { User } from 'src/user/entities/user.entity';


@Module({
  imports: [
  TypeOrmModule.forFeature([RendezVous, Etablissement, Service, User])],

  controllers: [RendezVousController],
  providers: [RendezVousService],
})
export class RendezvousModule {}
