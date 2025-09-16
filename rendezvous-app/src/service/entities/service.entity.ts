import { Entity, PrimaryGeneratedColumn, Column, ManyToMany } from 'typeorm';
import { Etablissement } from 'src/etablissement/entities/etablissement.entity';

@Entity()
export class Service {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @ManyToMany(() => Etablissement, (etablissement) => etablissement.services)
  etablissements: Etablissement[];
}
