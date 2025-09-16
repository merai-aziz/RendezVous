// src/profile/profile.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Profile } from './entities/profile.entity';
import { User } from '../user/entities/user.entity';
import { RendezVous } from '../rendezvous/entities/rendezvous.entity';
import * as path from 'path'; // Assurez-vous que cet import est présent
import * as fs from 'fs';


@Injectable()
export class ProfileService {
  constructor(
    @InjectRepository(Profile)
    private profileRepository: Repository<Profile>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(RendezVous)
    private rendezVousRepository: Repository<RendezVous>,
  ) {}

  async getCompleteProfile(userId: number) {
    let user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['profile', 'rendezVous', 'etablissement']
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create profile if doesn't exist
    if (!user.profile) {
      user.profile = this.profileRepository.create({});
      await this.profileRepository.save(user.profile);
      // Re-fetch user with profile
      const updatedUser = await this.userRepository.findOne({
        where: { id: userId },
        relations: ['profile', 'rendezVous', 'etablissement']
      });
      
      if (!updatedUser) {
        throw new NotFoundException('User not found after profile creation');
      }
      user = updatedUser;
    }

    const consultationCount = await this.rendezVousRepository.count({
      where: { user: { id: userId } }
    });

    const etablissementCount = user.etablissement ? 1 : 0;

    return {
      user: {
        id: user.id,
        nom: user.nom,
        prenom: user.prenom,
        email: user.email,
        telephone: user.telephone,
        createdAt: user.createdAt,
        role: user.role
      },
      profile: user.profile,
      stats: {
        consultations: consultationCount,
        etablissements: etablissementCount
      }
    };
  }

  async updateProfile(userId: number, profileData: Partial<Profile>) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['profile']
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    let profile = await this.profileRepository.findOne({
      where: { user: { id: userId } }
    });

    if (!profile) {
      // créer un nouveau profil lié à l'utilisateur
      profile = this.profileRepository.create({
        ...profileData,
        user: user
      });
    } else {
      // mettre à jour les champs existants
      this.profileRepository.merge(profile, profileData);
    }

    await this.profileRepository.save(profile);

    return this.getCompleteProfile(userId);
  }

  async updateProfilePhoto(userId: number, file: Express.Multer.File) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Créer le dossier uploads s'il n'existe pas
    const uploadDir = path.join(__dirname, '..', '..', 'uploads', 'profiles');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Générer un nom de fichier unique
    const fileExtension = path.extname(file.originalname);
    const fileName = `${userId}-${Date.now()}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    // Sauvegarder le fichier
    fs.writeFileSync(filePath, file.buffer);

    // Construire l'URL de la photo
    const photoUrl = `/uploads/profiles/${fileName}`;

    let profile = await this.profileRepository.findOne({
      where: { user: { id: userId } },
      relations: ['user']
    });

    if (!profile) {
      // Créer un nouveau profil lié à l'utilisateur
      profile = this.profileRepository.create({
        photo: photoUrl,
        user: user
      });
    } else {
      // Supprimer l'ancienne photo si elle existe
      if (profile.photo) {
        const oldPhotoPath = path.join(__dirname, '..', '..', profile.photo);
        if (fs.existsSync(oldPhotoPath)) {
          fs.unlinkSync(oldPhotoPath);
        }
      }
      
      // Mettre à jour la photo
      profile.photo = photoUrl;
    }

    const savedProfile = await this.profileRepository.save(profile);
    return { photoUrl: savedProfile.photo };
  }
}