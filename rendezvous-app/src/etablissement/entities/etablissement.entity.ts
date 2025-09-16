// etablissement.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, ManyToMany, JoinTable } from 'typeorm';
import { Gouvernorat } from 'src/gouvernorat/entities/gouvernorat.entity';
import { Service } from 'src/service/entities/service.entity';

@Entity()
export class Etablissement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nom: string;

  @ManyToOne(() => Gouvernorat, (gouvernorat) => gouvernorat.etablissements, {
    nullable: false,
    onDelete: 'CASCADE',
    eager: true, // ajoute ça pour charger automatiquement
  })
  gouvernorat: Gouvernorat;

  @ManyToMany(() => Service, (service) => service.etablissements, { cascade: true })
  @JoinTable()
  services: Service[];
}
