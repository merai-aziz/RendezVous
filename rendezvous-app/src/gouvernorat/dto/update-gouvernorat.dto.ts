import { PartialType } from '@nestjs/mapped-types';
import { CreateGouvernoratDto } from './create-gouvernorat.dto';

export class UpdateGouvernoratDto extends PartialType(CreateGouvernoratDto) {}
