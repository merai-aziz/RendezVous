import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Etablissement } from 'src/etablissement/entities/etablissement.entity';

@Entity()
export class Gouvernorat {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @OneToMany(() => Etablissement, (etablissement) => etablissement.gouvernorat)
  etablissements: Etablissement[];
}
