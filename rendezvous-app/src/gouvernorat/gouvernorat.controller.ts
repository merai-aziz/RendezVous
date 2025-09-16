import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { GouvernoratService } from './gouvernorat.service';
import { CreateGouvernoratDto } from './dto/create-gouvernorat.dto';

@Controller('gouvernorat')
export class GouvernoratController {
  constructor(private readonly gouvernoratService: GouvernoratService) {}

  @Post()
  create(@Body() dto: CreateGouvernoratDto) {
    return this.gouvernoratService.create(dto);
  }

  @Get()
  findAll() {
    return this.gouvernoratService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.gouvernoratService.findOne(id);
  }
}
