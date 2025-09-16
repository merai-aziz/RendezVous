import { IsEmail, IsOptional, IsPhoneNumber, IsString, IsNotEmpty } from 'class-validator';

export class RegisterDto {
  @IsString()
  @IsNotEmpty()
  nom: string;

  @IsString()
  @IsNotEmpty()
  prenom: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  password: string;

  @IsOptional()
  @IsPhoneNumber('TN', { message: 'Numéro de téléphone invalide' })
  telephone?: string;

  @IsOptional()
  etablissementId?: number;
}
