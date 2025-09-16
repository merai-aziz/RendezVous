import { BadRequestException, ConflictException, Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Role, User } from 'src/user/entities/user.entity';
import { Repository } from 'typeorm';
import { LoginDto } from './dto/login.dto';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { Etablissement } from 'src/etablissement/entities/etablissement.entity';



@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    @InjectRepository(Etablissement) // <-- ajoute ceci

    private etabRepo: Repository<Etablissement>,

  ) {}

//  async register(registerDto: RegisterDto) {
//     const { email, password, role,domaineEtablissement,  ...rest } = registerDto;
//     const existing = await this.userRepository.findOne({ where: { email } });
//     if (existing) throw new ConflictException('Email déjà utilisé');


//        // Vérification spécifique si role est 'admin'
//     if (role === Role.ADMIN) {
//       if (!domaineEtablissement || domaineEtablissement.trim() === '') {
//         throw new BadRequestException('Le domaine établissement est requis pour un admin');
//       }
//     }

//     const hash = await bcrypt.hash(password, 10);
//     const newUser = this.userRepository.create({
//       ...rest,
//       email,
//       password: hash,
//       role: role as Role, // ✅ cast explicite
//       domaineEtablissement: role === Role.ADMIN ? domaineEtablissement : null,

//     });
//     await this.userRepository.save(newUser);
//     return { message: 'Utilisateur enregistré avec succès' };
//   }

// auth.service.ts

async register(registerDto: RegisterDto) {
  // Log complet du DTO reçu
  console.log('📥 Register DTO reçu:', registerDto);

  const { email, password, etablissementId, ...rest } = registerDto;

  // Log de l'ID d'établissement
  console.log('🏥 ID établissement reçu:', etablissementId);

  const existing = await this.userRepository.findOne({ where: { email } });
  if (existing) throw new ConflictException('Email déjà utilisé');

  let role = Role.PATIENT;
  let etablissement: Etablissement | null = null;

  if (etablissementId) {
    etablissement = await this.etabRepo.findOne({ where: { id: etablissementId } });

    // Log si aucun établissement trouvé
    if (!etablissement) {
      console.log('❌ Établissement introuvable avec l’ID:', etablissementId);
      throw new NotFoundException('Établissement introuvable');
    }

    console.log('✅ Établissement trouvé:', etablissement.nom); // ou affiche tout l'objet si tu préfères
    role = Role.ADMIN;
  }

  console.log('🧾 Rôle assigné:', role);

  const hash = await bcrypt.hash(password, 10);

  const newUser = this.userRepository.create({
    ...rest,
    email,
    password: hash,
    role,
    etablissement: etablissement ?? undefined,
  });

  await this.userRepository.save(newUser);

  console.log('✅ Utilisateur enregistré:', {
    email: newUser.email,
    role: newUser.role,
    etablissementId: newUser.etablissement?.id ?? null,
  });

  return { message: 'Utilisateur enregistré avec succès' };
}






  async login(loginDto: LoginDto) {
  const { email, password } = loginDto;
  const user = await this.userRepository.findOne({
    where: { email },
    relations: ['etablissement'],
  });
  if (!user) throw new UnauthorizedException('Email ou mot de passe incorrect');

  const match = await bcrypt.compare(password, user.password);
  if (!match) throw new UnauthorizedException('Email ou mot de passe incorrect');

  const payload = {
    sub: user.id,
    role: user.role,
    etablissementId: user.etablissement?.id ?? null,
  };

  const token = this.jwtService.sign(payload);
  return {
    access_token: token,
    user: {
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      role: user.role,
    },
  };
}
}
