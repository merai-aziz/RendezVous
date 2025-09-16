import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Service } from './entities/service.entity';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';

@Injectable()
export class ServiceService {
  constructor(
    @InjectRepository(Service)
    private serviceRepository: Repository<Service>,
  ) {}

  // Créer un nouveau service
  async create(createServiceDto: CreateServiceDto): Promise<Service> {
    const service = this.serviceRepository.create(createServiceDto);
    return this.serviceRepository.save(service);
  }

  // Récupérer tous les services
  async findAll(): Promise<Service[]> {
    return this.serviceRepository.find();
  }

  // Récupérer un service par son ID
  async findOne(id: number): Promise<Service> {
    const service = await this.serviceRepository.findOneBy({ id });
    if (!service) {
      throw new NotFoundException(`Service avec ID ${id} non trouvé`);
    }
    return service;
  }

  // Mettre à jour un service
  async update(id: number, updateServiceDto: UpdateServiceDto): Promise<Service> {
    await this.serviceRepository.update(id, updateServiceDto);
    return this.findOne(id); // Retourne le service mis à jour
  }

  // Supprimer un service
  async remove(id: number): Promise<void> {
    const result = await this.serviceRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Service avec ID ${id} non trouvé`);
    }
  }

  // Trouver les services par établissement (relation ManyToMany)
  async findByEtablissement(etablissementId: number): Promise<Service[]> {
    return this.serviceRepository.find({
      where: { etablissements: { id: etablissementId } },
    });
  }
}