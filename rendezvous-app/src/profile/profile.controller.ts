// src/profile/profile.controller.ts
import { Controller, Get, Post, Body, UseGuards, Req, UseInterceptors, UploadedFile } from '@nestjs/common';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from 'src/auth/jwt.guard';
import { RequestWithUser } from 'src/auth/types/request-with-user.interface';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('profile')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  async getProfile(@Req() req: any) {
    const userId = req.user.id;
    return this.profileService.getCompleteProfile(userId);
  }

  @Post()
  async updateProfile(@Req() req: any, @Body() profileData: any) {
    const userId = req.user.id;
    return this.profileService.updateProfile(userId, profileData);
  }

  @Post('photo')
  @UseInterceptors(FileInterceptor('photo'))
  async uploadProfilePhoto(@Req() req: any, @UploadedFile() file: Express.Multer.File) {
    const userId = req.user.id;
    return this.profileService.updateProfilePhoto(userId, file);
  }
}