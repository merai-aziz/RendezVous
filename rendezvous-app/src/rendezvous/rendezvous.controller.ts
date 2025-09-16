import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  UseGuards,
  Req,
  Patch,
  UseInterceptors,
  UploadedFile,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { RendezVousService } from './rendezvous.service';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { Role } from 'src/user/entities/user.entity';
import { CreateRendezVousDto } from './dto/create-rendezvous.dto';
import { Express } from 'express';
import { StatutRendezVous } from './entities/rendezvous.entity';


@Controller('rendezvous')
@UseGuards(JwtAuthGuard)
export class RendezVousController {
  constructor(private readonly rdvService: RendezVousService) {}

  @Post('create')
  @UseInterceptors(
    FileInterceptor('pieceJointe', {
      storage: diskStorage({
        destination: './uploads/pieces-jointe',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
          return cb(new ForbiddenException('Format de fichier non supporté'), false);
        }
        cb(null, true);
      },
    }),
  )
  async create(
    @Req() req,
    @Body() body: CreateRendezVousDto,
    @UploadedFile() pieceJointe?: Express.Multer.File,
  ) {
    const pieceJointeUrl = pieceJointe
      ? `/uploads/pieces-jointe/${pieceJointe.filename}`
      : undefined;
    return this.rdvService.createRdv(
    +req.user.id,                        // conversion en number
  +body.etablissementId,              // idem
  +body.serviceId,
  body.gouvernorat,
  body.motifConsultation,
  body.niveauUrgence,
  pieceJointeUrl,
    );
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getMyRdvs(@Req() req) {
    return this.rdvService.findPatientRdvs(req.user.id);
  }

  @Get('all')
  async getAll(@Req() req) {
    if (req.user.role !== Role.ADMIN) throw new ForbiddenException('Non autorisé');
    return this.rdvService.listAllAdminRdvsForEtablissement(req.user.sub);
  }

  @Patch('etat/:id')
  async updateEtat(@Req() req, @Param('id') id: number, @Body() body) {
    if (req.user.role !== Role.ADMIN) throw new ForbiddenException('Non autorisé');
    return this.rdvService.updateStatutAndDateHeure(
      +id,
      body.statut,
      body.dateRdv ? new Date(body.dateRdv) : undefined,
      body.heureRdv,
      body.causeRefus,
    );
  }

 
 @Patch('patient-modifier/:id')
  @UseInterceptors(
    FileInterceptor('pieceJointe', {
      storage: diskStorage({
        destination: './uploads/pieces-jointe',
        filename: (req, file, cb) => {
          const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|pdf)$/)) {
          return cb(new ForbiddenException('Format de fichier non supporté'), false);
        }
        cb(null, true);
      },
    }),
  )
  async patientModifierRdv(
    @Req() req,
    @Param('id') id: number,
    @Body() body,
    @UploadedFile() pieceJointe?: Express.Multer.File,
  ) {
    const pieceJointeUrl = pieceJointe
      ? `/uploads/pieces-jointe/${pieceJointe.filename}`
      : undefined;

    return this.rdvService.modifyByPatient(
      +id,
      req.user.id,
      body.motifConsultation,
      body.niveauUrgence,
      pieceJointeUrl,
    );
  }

  @Patch('patient-annuler/:id')
  async patientAnnulerRdv(@Req() req, @Param('id') id: number) {
    return this.rdvService.cancelByPatient(+id, req.user.id);
  }


@Get('admin/etablissement')
@UseGuards(JwtAuthGuard)
async getAdminRdvs(@Req() req) {
  if (req.user.role !== Role.ADMIN) {
    throw new ForbiddenException('Accès réservé aux administrateurs');
  }
  return this.rdvService.findRdvsByEtablissementAdmin(req.user.id);
}

@Patch('admin/update/:id')
@UseGuards(JwtAuthGuard)
async updateRdvByAdmin(
  @Req() req,
  @Param('id') rdvId: number,
  @Body() updateData: { statut: StatutRendezVous, dateRdv?: Date, heureRdv?: string, causeRefus?: string }
) {
  if (req.user.role !== Role.ADMIN) {
    throw new ForbiddenException('Accès réservé aux administrateurs');
  }
  
  return this.rdvService.adminUpdateRdv(
    +rdvId,
    req.user.id,
    updateData
  );
}

@Get('admin/dashboard')
@UseGuards(JwtAuthGuard)
async getDashboardData(@Req() req) {
  if (req.user.role !== Role.ADMIN) {
    throw new ForbiddenException('Accès réservé aux administrateurs');
  }
  return this.rdvService.getDashboardStats(req.user.id);
}

@Get('admin/recent-appointments')
@UseGuards(JwtAuthGuard)
async getRecentAppointments(@Req() req) {
  if (req.user.role !== Role.ADMIN) {
    throw new ForbiddenException('Accès réservé aux administrateurs');
  }
  return this.rdvService.getRecentAppointments(req.user.id);
}


}
