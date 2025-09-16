import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, EntityNotFoundError } from 'typeorm';
import { Etablissement } from './entities/etablissement.entity';
import { CreateEtablissementDto } from './dto/create-etablissement.dto';
import { UpdateEtablissementDto } from './dto/update-etablissement.dto';
import { Service } from 'src/service/entities/service.entity';

@Injectable()
export class EtablissementService {
  constructor(
    @InjectRepository(Etablissement)
    private readonly etablissementRepository: Repository<Etablissement>,
  ) {}

  async create(createEtablissementDto: CreateEtablissementDto): Promise<Etablissement> {
    const etablissement = this.etablissementRepository.create(createEtablissementDto);
    return this.etablissementRepository.save(etablissement);
  }

  async findAll(): Promise<Etablissement[]> {
    return this.etablissementRepository.find({
      relations: ['gouvernorat', 'services']
    });
  }

  async findOne(id: number): Promise<Etablissement> {
    try {
      return await this.etablissementRepository.findOneOrFail({
        where: { id },
        relations: ['gouvernorat', 'services']
      });
    } catch (error) {
      if (error instanceof EntityNotFoundError) {
        throw new NotFoundException(`Établissement avec l'ID ${id} non trouvé`);
      }
      throw error;
    }
  }

  async update(id: number, updateEtablissementDto: UpdateEtablissementDto): Promise<void> {
    const result = await this.etablissementRepository.update(id, updateEtablissementDto);
    if (result.affected === 0) {
      throw new NotFoundException(`Établissement avec l'ID ${id} non trouvé`);
    }
  }

  async remove(id: number): Promise<void> {
    const result = await this.etablissementRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Établissement avec l'ID ${id} non trouvé`);
    }
  }

 async findByGouvernorat(gouvernorat: string): Promise<Etablissement[]> {
  return this.etablissementRepository.find({
    where: { gouvernorat: { nom: gouvernorat } },
    relations: ['gouvernorat', 'services']
  });
}

async findServicesByEtablissement(etablissementId: number): Promise<Service[]> {
  const etablissement = await this.etablissementRepository.findOne({
    where: { id: etablissementId },
    relations: ['services']
  });
  
  if (!etablissement) {
    throw new NotFoundException('Établissement non trouvé');
  }

  return etablissement.services;
}
}