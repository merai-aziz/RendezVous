import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { RendezvousModule } from './rendezvous/rendezvous.module';
import { ServiceModule } from './service/service.module';
import { EtablissementModule } from './etablissement/etablissement.module';
import { AuthModule } from './auth/auth.module';
import { GouvernoratModule } from './gouvernorat/gouvernorat.module';
import { ProfileModule } from './profile/profile.module';
import { AdminModule } from './admin/admin.module';


@Module({
  imports: [
     ConfigModule.forRoot({ isGlobal: true }),
     TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres',
      password: 'aziz', // remplace par le tien
      database: 'db_rdv',
      autoLoadEntities: true,
      synchronize: true, // à mettre false en production !
    }),
     UserModule,
     RendezvousModule,
     ServiceModule,
     EtablissementModule,
     AuthModule,
     GouvernoratModule,
     ProfileModule,
     AdminModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
