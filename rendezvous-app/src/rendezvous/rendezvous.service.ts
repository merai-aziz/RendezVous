import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  RendezVous,
  StatutRendezVous,
} from './entities/rendezvous.entity';
import { Etablissement } from '../etablissement/entities/etablissement.entity';
import { Service } from '../service/entities/service.entity';
import { User } from 'src/user/entities/user.entity';

@Injectable()
export class RendezVousService {
  constructor(
    @InjectRepository(RendezVous)
    private rdvRepo: Repository<RendezVous>,
    @InjectRepository(Etablissement)
    private etabRepo: Repository<Etablissement>,
    @InjectRepository(Service)
    private serviceRepo: Repository<Service>,
    @InjectRepository(User)
    private userRepo: Repository<User>,

  ) {}

  async createRdv(
    userId: number,
    etablissementId: number,
    serviceId: number,
    gouvernorat: string,
    motifConsultation?: string,
    niveauUrgence?: string,
    pieceJointeUrl?: string,
  ) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    const etablissement = await this.etabRepo.findOneBy({ id: etablissementId });
    const service = await this.serviceRepo.findOneBy({ id: serviceId });

    if (!user || !etablissement || !service) throw new NotFoundException();

    const rdv = this.rdvRepo.create({
      user,
      etablissement,
      service,
      gouvernorat,
      motifConsultation,
      niveauUrgence,
      pieceJointeUrl,
      statut: StatutRendezVous.EN_COURS,
    });

    return this.rdvRepo.save(rdv);
  }

  findPatientRdvs(userId: number) {
    return this.rdvRepo.find({
      where: { user: { id: userId } },
      relations: ['etablissement', 'service'],
      order: { dateDemande: 'DESC' },
    });
  }

  async listAllAdminRdvsForEtablissement(adminId: number) {
    const admin = await this.userRepo.findOne({
      where: { id: adminId },
      relations: ['etablissement'],
    });

    if (!admin || !admin.etablissement) {
      throw new ForbiddenException("Cet utilisateur n'est pas lié à un établissement");
    }

    return this.rdvRepo.find({
      where: { etablissement: { id: admin.etablissement.id } },
      relations: ['etablissement', 'user', 'service'],
      order: { dateDemande: 'DESC' },
    });
  }

  async updateStatutAndDateHeure(
    rdvId: number,
    statut: StatutRendezVous,
    dateRdv?: Date,
    heureRdv?: string,
    causeRefus?: string,
  ) {
    const rdv = await this.rdvRepo.findOne({
      where: { id: rdvId },
      relations: ['user'],
    });
    if (!rdv) throw new NotFoundException();

    rdv.statut = statut;

    if (statut === StatutRendezVous.ACCEPTE) {
      rdv.dateRdv = dateRdv;
      rdv.heureRdv = heureRdv;
      rdv.causeRefus = null;
    } else if (statut === StatutRendezVous.REFUSE) {
      rdv.causeRefus = causeRefus;
      rdv.dateRdv = null;
      rdv.heureRdv = null;
    } else {
      rdv.causeRefus = null;
      rdv.dateRdv = null;
      rdv.heureRdv = null;
    }

    return this.rdvRepo.save(rdv);
  }

 async modifyByPatient(
    rdvId: number,
    userId: number,
    motifConsultation?: string,
    niveauUrgence?: string,
    pieceJointeUrl?: string,
  ) {
    const rdv = await this.rdvRepo.findOne({
      where: { id: rdvId },
      relations: ['user'],
    });
    if (!rdv) throw new NotFoundException();

    if (rdv.user.id !== userId)
      throw new ForbiddenException("Vous ne pouvez modifier que vos propres rendez-vous");

    if (rdv.statut !== StatutRendezVous.ACCEPTE)
      throw new ForbiddenException("Seuls les rendez-vous acceptés peuvent être modifiés");

    if (motifConsultation) rdv.motifConsultation = motifConsultation;
    if (niveauUrgence) rdv.niveauUrgence = niveauUrgence;
    if (pieceJointeUrl) rdv.pieceJointeUrl = pieceJointeUrl;

    // Le statut repasse à EN_COURS après modification
    rdv.statut = StatutRendezVous.EN_COURS;
    rdv.dateRdv = null;
    rdv.heureRdv = null;

    return this.rdvRepo.save(rdv);
  }


  async cancelByPatient(rdvId: number, userId: number) {
    const rdv = await this.rdvRepo.findOne({
      where: { id: rdvId },
      relations: ['user'],
    });
    if (!rdv) throw new NotFoundException();

    if (rdv.user.id !== userId)
      throw new ForbiddenException("Vous ne pouvez annuler que vos propres rendez-vous");

    if (rdv.statut !== StatutRendezVous.ACCEPTE)
      throw new ForbiddenException("Seuls les rendez-vous acceptés peuvent être annulés");

    // Changement de statut seulement (pas de suppression)
    rdv.statut = StatutRendezVous.ANNULE;
    
    return this.rdvRepo.save(rdv);
  }



async findRdvsByEtablissementAdmin(adminId: number) {
  const admin = await this.userRepo.findOne({
    where: { id: adminId },
    relations: ['etablissement']
  });

  if (!admin || !admin.etablissement) {
    throw new NotFoundException('Admin non lié à un établissement');
  }

  return this.rdvRepo.find({
    where: { etablissement: { id: admin.etablissement.id } },
    relations: ['user', 'service'],
    order: { dateDemande: 'DESC' }
  });
}

async adminUpdateRdv(
  rdvId: number,
  adminId: number,
  updateData: { statut: StatutRendezVous, dateRdv?: Date, heureRdv?: string, causeRefus?: string }
) {
  const admin = await this.userRepo.findOne({
    where: { id: adminId },
    relations: ['etablissement']
  });

  if (!admin?.etablissement) {
    throw new ForbiddenException('Admin non lié à un établissement');
  }

  const rdv = await this.rdvRepo.findOne({
    where: { id: rdvId },
    relations: ['etablissement']
  });

  if (!rdv) {
    throw new NotFoundException('Rendez-vous non trouvé');
  }

  if (rdv.etablissement.id !== admin.etablissement.id) {
    throw new ForbiddenException('Vous ne pouvez pas modifier ce rendez-vous');
  }

  // Conversion des valeurs de statut en minuscules
  const statutLowerCase = updateData.statut.toLowerCase() as StatutRendezVous;
  
  rdv.statut = statutLowerCase;
  
  if (statutLowerCase === StatutRendezVous.ACCEPTE) {
    rdv.dateRdv = updateData.dateRdv;
    rdv.heureRdv = updateData.heureRdv;
    rdv.causeRefus = null;
  } else if (statutLowerCase === StatutRendezVous.REFUSE) {
    rdv.causeRefus = updateData.causeRefus;
    rdv.dateRdv = null;
    rdv.heureRdv = null;
  }

  return this.rdvRepo.save(rdv);
}


// src/rendezvous/rendezvous.service.ts






private formatTimeDifference(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return 'Il y a quelques secondes';
  if (diffInSeconds < 3600) return `Il y a ${Math.floor(diffInSeconds / 60)} min`;
  if (diffInSeconds < 86400) return `Il y a ${Math.floor(diffInSeconds / 3600)} h`;
  return `Il y a ${Math.floor(diffInSeconds / 86400)} j`;
}

private async calculateMonthGrowth(etablissementId: number): Promise<number> {
  // Utilisation des fonctions EXTRACT de PostgreSQL au lieu de MONTH
  const currentMonthCount = await this.rdvRepo
    .createQueryBuilder('rdv')
    .where('rdv.etablissementId = :etablissementId', { etablissementId })
    .andWhere('EXTRACT(MONTH FROM rdv.dateDemande) = EXTRACT(MONTH FROM CURRENT_DATE)')
    .andWhere('EXTRACT(YEAR FROM rdv.dateDemande) = EXTRACT(YEAR FROM CURRENT_DATE)')
    .getCount();

  const lastMonthCount = await this.rdvRepo
    .createQueryBuilder('rdv')
    .where('rdv.etablissementId = :etablissementId', { etablissementId })
    .andWhere('EXTRACT(MONTH FROM rdv.dateDemande) = EXTRACT(MONTH FROM CURRENT_DATE - INTERVAL \'1 month\')')
    .andWhere('EXTRACT(YEAR FROM rdv.dateDemande) = EXTRACT(YEAR FROM CURRENT_DATE - INTERVAL \'1 month\')')
    .getCount();

  if (lastMonthCount === 0) return 0;
  return Math.round(((currentMonthCount - lastMonthCount) / lastMonthCount) * 100);
}

async getDashboardStats(adminId: number) {
  const admin = await this.userRepo.findOne({
    where: { id: adminId },
    relations: ['etablissement'],
    select: {
      id: true,
      prenom: true,
      nom: true,
      etablissement: {
        id: true,
        nom: true
      }
    }
  });

  if (!admin || !admin.etablissement) {
    throw new NotFoundException("Administrateur ou établissement non trouvé");
  }

  const etablissementId = admin.etablissement.id;

  // Récupération des statistiques de base
  const statsResult = await this.rdvRepo
    .createQueryBuilder('rdv')
    .select('COUNT(rdv.id)', 'total')
    .addSelect(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.EN_COURS}' THEN 1 ELSE 0 END)`, 'en_cours')
    .addSelect(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.ACCEPTE}' THEN 1 ELSE 0 END)`, 'accepte')
    .addSelect(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.REFUSE}' THEN 1 ELSE 0 END)`, 'refuse')
    .addSelect(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.ANNULE}' THEN 1 ELSE 0 END)`, 'annule')
    .where('rdv.etablissementId = :etablissementId', { etablissementId })
    .andWhere('rdv.dateDemande >= :startOfMonth', { 
      startOfMonth: new Date(new Date().getFullYear(), new Date().getMonth(), 1) 
    })
    .getRawOne();

  // Statistiques pour aujourd'hui
  const todayStatsResult = await this.rdvRepo
    .createQueryBuilder('rdv')
    .select(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.EN_COURS}' THEN 1 ELSE 0 END)`, 'en_cours')
    .addSelect(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.ACCEPTE}' THEN 1 ELSE 0 END)`, 'accepte')
    .addSelect(`SUM(CASE WHEN rdv.statut = '${StatutRendezVous.REFUSE}' THEN 1 ELSE 0 END)`, 'refuse')
    .where('rdv.etablissementId = :etablissementId', { etablissementId })
    .andWhere('DATE(rdv.dateDemande) = CURRENT_DATE')
    .getRawOne();

  // Statistiques par service
  const servicesStats = await this.rdvRepo
    .createQueryBuilder('rdv')
    .select('service.nom', 'nom')
    .addSelect('COUNT(rdv.id)', 'count')
    .leftJoin('rdv.service', 'service')
    .where('rdv.etablissementId = :etablissementId', { etablissementId })
    .andWhere('rdv.dateDemande >= :startOfWeek', { 
      startOfWeek: new Date(new Date().setDate(new Date().getDate() - 7)) 
    })
    .groupBy('service.nom')
    .orderBy('count', 'DESC')
    .limit(5)
    .getRawMany();

  // Calcul du max pour les graphiques
  const maxServiceCount = servicesStats.length > 0 
    ? Math.max(...servicesStats.map(s => s.count)) 
    : 0;

  // Activités récentes
  const recentActivities = await this.rdvRepo
    .createQueryBuilder('rdv')
    .select(['rdv.statut', 'user.prenom', 'user.nom', 'rdv.dateDemande'])
    .leftJoin('rdv.user', 'user')
    .where('rdv.etablissementId = :etablissementId', { etablissementId })
    .orderBy('rdv.dateDemande', 'DESC')
    .limit(5)
    .getMany();

  const formattedActivities = recentActivities.map(rdv => ({
    type: rdv.statut === StatutRendezVous.ACCEPTE ? 'confirmed' : 'new',
    patient: `${rdv.user.prenom} ${rdv.user.nom}`,
    time: this.formatTimeDifference(rdv.dateDemande)
  }));

  // Calcul de la croissance mensuelle
  const growth = await this.calculateMonthGrowth(etablissementId);

  return {
    etablissement: admin.etablissement.nom, // Nom garanti
    adminName: `${admin.prenom} ${admin.nom}`,
    stats: {
      total: statsResult?.total || 0,
      en_cours: statsResult?.en_cours || 0,
      accepte: statsResult?.accepte || 0,
      refuse: statsResult?.refuse || 0,
      annule: statsResult?.annule || 0
    },
    todayStats: {
      en_cours: todayStatsResult?.en_cours || 0,
      accepte: todayStatsResult?.accepte || 0,
      refuse: todayStatsResult?.refuse || 0
    },
    servicesStats,
    recentActivities: formattedActivities,
    monthGrowth: growth,
    maxServiceCount
  };
}

async getRecentAppointments(adminId: number) {
  const admin = await this.userRepo.findOne({
    where: { id: adminId },
    relations: ['etablissement']
  });

  if (!admin?.etablissement) {
    throw new ForbiddenException('Admin non lié à un établissement');
  }

  return this.rdvRepo.find({
    where: { 
      etablissement: { id: admin.etablissement.id },
      statut: StatutRendezVous.EN_COURS
    },
    relations: ['user', 'service'],
    order: { dateDemande: 'DESC' },
    take: 5
  });
}

}
