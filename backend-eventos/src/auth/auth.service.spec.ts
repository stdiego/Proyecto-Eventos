import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { User } from '../users/entity/user.entity';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn().mockReturnValue('mock.jwt.token'),
  };

  const mockConfigService = {
    get: jest.fn((key: string) => {
      if (key === 'ADMIN_SECRET') return 'unicauca2026';
      return null;
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(User), useValue: mockUserRepo },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  // ── REGISTER ───────────────────────────────────────────────────────────────

  it('register debería crear un usuario con rol participant por defecto', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    mockUserRepo.create.mockImplementation((data) => data);
    mockUserRepo.save.mockResolvedValue({ id: 1, role: 'participant' });

    const result = await service.register({
      name: 'Ana García',
      email: 'ana@test.com',
      password: 'password123',
    });

    expect(result.role).toBe('participant');
    expect(result.message).toContain('participant');
    expect(mockUserRepo.save).toHaveBeenCalled();
  });

  it('register debería asignar rol admin si el adminCode es correcto', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    mockUserRepo.create.mockImplementation((data) => data);
    mockUserRepo.save.mockResolvedValue({ id: 2, role: 'admin' });

    const result = await service.register({
      name: 'Carlos Admin',
      email: 'admin@test.com',
      password: 'adminpass',
      adminCode: 'unicauca2026',
    });

    expect(result.role).toBe('admin');
    expect(result.message).toContain('admin');
  });

  it('register debería rechazar si el email ya existe', async () => {
    mockUserRepo.findOne.mockResolvedValue({ id: 1, email: 'ana@test.com' });

    await expect(
      service.register({ name: 'Ana', email: 'ana@test.com', password: '123' }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.register({ name: 'Ana', email: 'ana@test.com', password: '123' }),
    ).rejects.toThrow('El usuario ya existe');
  });

  it('register debería guardar la contraseña hasheada (no en texto plano)', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);
    mockUserRepo.create.mockImplementation((data) => data);
    mockUserRepo.save.mockResolvedValue({ id: 3, role: 'participant' });

    await service.register({
      name: 'Luis',
      email: 'luis@test.com',
      password: 'mipassword',
    });

    const createdUser = mockUserRepo.create.mock.calls[0][0];
    expect(createdUser.password).not.toBe('mipassword');
    const isHashed = await bcrypt.compare('mipassword', createdUser.password);
    expect(isHashed).toBe(true);
  });

  // ── LOGIN ──────────────────────────────────────────────────────────────────

  it('login debería retornar access_token, name y role si las credenciales son correctas', async () => {
    const hashed = await bcrypt.hash('correct_pass', 10);
    mockUserRepo.findOne.mockResolvedValue({
      id: 1,
      name: 'Ana García',
      email: 'ana@test.com',
      password: hashed,
      role: 'participant',
    });

    const result = await service.login({
      email: 'ana@test.com',
      password: 'correct_pass',
    });

    expect(result.access_token).toBe('mock.jwt.token');
    expect(result.name).toBe('Ana García');
    expect(result.role).toBe('participant');
  });

  it('login debería lanzar BadRequestException si el usuario no existe', async () => {
    mockUserRepo.findOne.mockResolvedValue(null);

    await expect(
      service.login({ email: 'noexiste@test.com', password: '123' }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.login({ email: 'noexiste@test.com', password: '123' }),
    ).rejects.toThrow('Usuario no existe');
  });

  it('login debería lanzar BadRequestException si la contraseña es incorrecta', async () => {
    const hashed = await bcrypt.hash('correct_pass', 10);
    mockUserRepo.findOne.mockResolvedValue({
      id: 1,
      name: 'Ana',
      email: 'ana@test.com',
      password: hashed,
      role: 'participant',
    });

    await expect(
      service.login({ email: 'ana@test.com', password: 'wrong_pass' }),
    ).rejects.toThrow(BadRequestException);

    await expect(
      service.login({ email: 'ana@test.com', password: 'wrong_pass' }),
    ).rejects.toThrow('Contraseña incorrecta');
  });
});
