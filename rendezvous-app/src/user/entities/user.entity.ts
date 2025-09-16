import { Entity, PrimaryGeneratedColumn, Column, OneToMany, ManyToOne, OneToOne, JoinColumn } from 'typeorm';
import { IsEmail, IsEnum, IsOptional, IsPhoneNumber } from 'class-validator';
import { RendezVous } from 'src/rendezvous/entities/rendezvous.entity';
import { Etablissement } from 'src/etablissement/entities/etablissement.entity';
import { Profile } from 'src/profile/entities/profile.entity';

export enum Role {
  PATIENT = 'patient',
  ADMIN = 'admin',
}

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @Column()
  prenom: string;

  @Column({ unique: true })
  @IsEmail()
  email: string;

  @Column()
  password: string;

  @Column({ type: 'enum', enum: Role, default: Role.PATIENT })
  @IsEnum(Role)
  role: Role;

  @Column({ nullable: true })
  @IsOptional()
  @IsPhoneNumber('TN', { message: 'Numéro de téléphone invalide (format TN requis).' })
  telephone?: string;


  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;


  @OneToMany(() => RendezVous, (rendezVous) => rendezVous.user)
  rendezVous: RendezVous[];

  @ManyToOne(() => Etablissement, { nullable: true })
  etablissement?: Etablissement;


  @OneToOne(() => Profile, profile => profile.user, { cascade: true })
  @JoinColumn()
  profile: Profile;
  
}
