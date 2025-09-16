// src/profile/entities/profile.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn } from 'typeorm';
import { User } from '../../user/entities/user.entity';

@Entity()
export class Profile {
  @PrimaryGeneratedColumn()
  id: number;

  @OneToOne(() => User, user => user.profile)
  @JoinColumn()
  user: User;

  @Column({ type: 'date', nullable: true })
  dateNaissance: Date;

  @Column({ nullable: true })
  sexe: string;

  @Column({ nullable: true })
  adresse: string;

  @Column({ nullable: true })
  groupeSanguin: string;

  @Column({ type: 'float', nullable: true })
  poids: number;

  @Column({ type: 'float', nullable: true })
  taille: number;

  @Column({ nullable: true })
  medecinTraitant: string;

  @Column({ type: 'text', nullable: true })
  allergies: string;

  @Column({ type: 'text', nullable: true })
  antecedents: string;

  @Column({ nullable: true })
  photo: string; // Ajoutez cette ligne
}