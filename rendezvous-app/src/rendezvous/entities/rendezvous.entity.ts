import { Etablissement } from 'src/etablissement/entities/etablissement.entity';
import { Service } from 'src/service/entities/service.entity';
import { User } from 'src/user/entities/user.entity';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn } from 'typeorm';

export enum StatutRendezVous {
  EN_COURS = 'en_cours',
  ACCEPTE = 'accepte',
  REFUSE = 'refuse',
  ANNULE = "ANNULE",
}

@Entity()
export class RendezVous {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (user) => user.rendezVous)
  user: User;

  @ManyToOne(() => Etablissement)
  etablissement: Etablissement;

  @ManyToOne(() => Service)
  service: Service;

  @CreateDateColumn()
  dateDemande: Date;

  @Column({ type: 'enum', enum: StatutRendezVous, default: StatutRendezVous.EN_COURS })
  statut: StatutRendezVous;

 @Column({ type: 'text', nullable: true })
  causeRefus?: string | null;

  @Column({ nullable: true })
  motifConsultation?: string;

  @Column({ nullable: true })
  niveauUrgence?: string;

  @Column({ nullable: true })
  gouvernorat?: string;

  @Column({ type: 'timestamp', nullable: true })
  dateRdv?: Date | null;

  @Column({ type: 'varchar', length: 10, nullable: true }) // longueur selon format "HH:mm" par exemple
  heureRdv?: string | null;

  @Column({ nullable: true })
  pieceJointeUrl?: string;


}
