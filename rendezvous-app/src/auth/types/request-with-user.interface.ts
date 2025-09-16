// src/auth/types/request-with-user.interface.ts
import { User } from '../../user/entities/user.entity';
import { Request } from 'express';

export interface RequestWithUser extends Request {
  user: User;
}