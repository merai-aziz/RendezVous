import { Module } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { ProfileController } from './profile.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Profile } from './entities/profile.entity';
import { User } from 'src/user/entities/user.entity';
import { RendezVous } from 'src/rendezvous/entities/rendezvous.entity';
import { MulterModule } from '@nestjs/platform-express';
import { multerConfig } from 'src/config/multer.config';

@Module({
   imports: [
    TypeOrmModule.forFeature([Profile, User, RendezVous]),
     MulterModule.register(multerConfig),   
  ],
  controllers: [ProfileController],
  providers: [ProfileService],
  exports: [ProfileService]

})
export class ProfileModule {}
