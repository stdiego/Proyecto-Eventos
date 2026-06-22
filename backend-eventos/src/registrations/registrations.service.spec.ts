import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { RegistrationsService } from './registrations.service';
import { Registration } from './entity/registration.entity';
import { Event } from '../events/entity/event.entity';

describe('RegistrationsService', () => {
  let service: RegistrationsService;
  let mockDataSource: any;
  let mockManager: any;

  const sampleEvent = { id: 1, title: 'Seminario IA', capacity: 5 };

  beforeEach(async () => {
    mockManager = {
      findOne: jest.fn(),
      save: jest.fn(),
      create: jest.fn((entity, data) => data),
      delete: jest.fn(),
    };

    mockDataSource = {
      transaction: jest.fn((cb) => cb(mockManager)),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RegistrationsService,
        { provide: getRepositoryToken(Registration), useValue: {} },
        { provide: getRepositoryToken(Event), useValue: {} },
        { provide: DataSource, useValue: mockDataSource },
      ],
    }).compile();

    service = module.get<RegistrationsService>(RegistrationsService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  it('debería rechazar la inscripción si no hay cupos disponibles', async () => {
    mockManager.findOne.mockResolvedValueOnce({ ...sampleEvent, capacity: 0 });

    await expect(service.register(1, 1)).rejects.toThrow(BadRequestException);
    await expect(service.register(1, 1)).rejects.toThrow(
      'No hay cupos disponibles',
    );
  });

  it('debería rechazar la inscripción si el usuario ya está inscrito', async () => {
    mockManager.findOne
      .mockResolvedValueOnce({ ...sampleEvent }) // evento con cupos
      .mockResolvedValueOnce({ id: 99 }); // ya existe inscripción

    await expect(service.register(1, 1)).rejects.toThrow(BadRequestException);
    await expect(
      service.register(1, 1).catch((e) => e.message),
    ).resolves.toContain('Ya estás inscrito');
  });

  it('debería restar un cupo al inscribirse exitosamente', async () => {
    const event = { ...sampleEvent, capacity: 5 };
    mockManager.findOne
      .mockResolvedValueOnce(event) // evento
      .mockResolvedValueOnce(null); // no existe inscripción previa
    mockManager.save
      .mockResolvedValueOnce(event)
      .mockResolvedValueOnce({ id: 10 });

    await service.register(1, 1);

    expect(event.capacity).toBe(4);
    expect(mockManager.save).toHaveBeenCalled();
  });

  it('remove debería lanzar NotFoundException si la inscripción no existe', async () => {
    mockManager.findOne.mockResolvedValueOnce(null);
    await expect(service.remove(123)).rejects.toThrow(NotFoundException);
  });

  it('remove debería sumar un cupo de vuelta al cancelar', async () => {
    const registration = { id: 5, event: { id: 1 } };
    const event = { id: 1, capacity: 3 };
    mockManager.findOne
      .mockResolvedValueOnce(registration)
      .mockResolvedValueOnce(event);

    const result = await service.remove(5);

    expect(event.capacity).toBe(4);
    expect(mockManager.delete).toHaveBeenCalledWith(Registration, 5);
    expect(result).toEqual({ message: 'Inscripción cancelada correctamente' });
  });
});
