import { Injectable, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from '../users/entity/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { RegisterDto } from './register.dto';
import { LoginDto } from './login.dto';

const ADMIN_SECRET = 'unicauca2026'; // ← cambia por tu clave real

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(data: RegisterDto & { adminCode?: string }) {
    const exists = await this.userRepository.findOne({
      where: { email: data.email },
    });
    if (exists) throw new BadRequestException('El usuario ya existe');

    const hashed = await bcrypt.hash(data.password, 10);
    const role = data.adminCode === ADMIN_SECRET ? 'admin' : 'participant';

    const user = this.userRepository.create({
      name: data.name,
      email: data.email,
      password: hashed,
      role,
    });

    const saved = await this.userRepository.save(user);
    return { message: `Usuario creado como ${role}`, id: saved.id, role };
  }

  async login(data: LoginDto) {
    const user = await this.userRepository.findOne({
      where: { email: data.email },
    });
    if (!user) throw new BadRequestException('Usuario no existe');

    const valid = await bcrypt.compare(data.password, user.password);
    if (!valid) throw new BadRequestException('Contraseña incorrecta');

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };
    return {
      access_token: this.jwtService.sign(payload),
      name: user.name,
      role: user.role,
    };
  }
}
