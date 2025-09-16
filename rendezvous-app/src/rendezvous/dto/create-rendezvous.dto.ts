import { IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateRendezVousDto {
  @IsNotEmpty()
  @IsUUID()
  etablissementId: string; // utilisé dans le service

  @IsNotEmpty()
  @IsUUID()
  serviceId: string; // utilisé dans le service

  @IsNotEmpty()
  @IsString()
  gouvernorat: string;

  @IsNotEmpty()
  @IsString()
  motifConsultation: string;

  @IsOptional()
  @IsString()
  niveauUrgence?: string; // appelé depuis le controller

  @IsOptional()
  @IsString()
  fichier?: string;
}
