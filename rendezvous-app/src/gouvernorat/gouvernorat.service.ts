import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Gouvernorat } from './entities/gouvernorat.entity';
import { Repository } from 'typeorm';
import { CreateGouvernoratDto } from './dto/create-gouvernorat.dto';

@Injectable()
export class GouvernoratService {
  constructor(
    @InjectRepository(Gouvernorat)
    private readonly repo: Repository<Gouvernorat>,
  ) {}

  create(dto: CreateGouvernoratDto) {
    const gouvernorat = this.repo.create(dto);
    return this.repo.save(gouvernorat);
  }

  findAll() {
    return this.repo.find({ relations: ['etablissements'] });
  }

  findOne(id: number) {
    return this.repo.findOne({ where: { id }, relations: ['etablissements'] });
  }
}
