/* eslint-disable @typescript-eslint/no-unsafe-return */

import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { EventsService } from './events.service';
import { Event } from './entity/event.entity';
import { CreateEventDto } from './create-event.dto';

describe('EventsService', () => {
  let service: EventsService;
  type MockRepository = {
    find: jest.Mock;
    findOne: jest.Mock;
    create: jest.Mock;
    save: jest.Mock;
    update: jest.Mock;
    delete: jest.Mock;
  };

  let mockRepo: MockRepository;

  const sampleEvent = {
    id: 1,
    title: 'Seminario IA',
    description: 'Introducción a IA',
    date: '2026-12-01',
    time: '10:00',
    location: 'Auditorio',
    speaker: 'Juan Pérez',
    category: 'Conferencia',
    capacity: 50,
  };

  beforeEach(async () => {
    mockRepo = {
      find: jest.fn().mockResolvedValue([sampleEvent]),
      findOne: jest.fn().mockResolvedValue(sampleEvent),
      create: jest.fn().mockImplementation((dto) => dto),
      save: jest
        .fn()
        .mockImplementation((entity) => Promise.resolve({ id: 1, ...entity })),
      update: jest.fn().mockResolvedValue({ affected: 1 }),
      delete: jest.fn().mockResolvedValue({ affected: 1 }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EventsService,
        { provide: getRepositoryToken(Event), useValue: mockRepo },
      ],
    }).compile();

    service = module.get<EventsService>(EventsService);
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  it('findAll debería retornar la lista de eventos', async () => {
    const result = await service.findAll();
    expect(result).toEqual([sampleEvent]);
    expect(mockRepo.find).toHaveBeenCalled();
  });

  it('findOne debería retornar un evento existente', async () => {
    const result = await service.findOne(1);
    expect(result).toEqual(sampleEvent);
  });

  it('findOne debería lanzar NotFoundException si el evento no existe', async () => {
    mockRepo.findOne.mockResolvedValueOnce(null);
    await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
  });

  it('create debería guardar y retornar el nuevo evento', async () => {
    const dto: CreateEventDto = {
      title: 'Taller React',
      description: 'Intro',
      date: '2026-12-10',
      time: '14:00',
      location: 'Sala 1',
      speaker: 'Carlos Gómez',
      category: 'Taller',
      capacity: 30,
    };
    const result = await service.create(dto);
    expect(mockRepo.create).toHaveBeenCalledWith(dto);
    expect(result).toMatchObject(dto);
  });

  it('update debería actualizar y retornar el evento', async () => {
    const result = await service.update(1, { title: 'Nuevo título' });
    expect(mockRepo.update).toHaveBeenCalledWith(1, { title: 'Nuevo título' });
    expect(result).toEqual(sampleEvent);
  });

  it('remove debería eliminar el evento y confirmar el mensaje', async () => {
    const result = await service.remove(1);
    expect(mockRepo.delete).toHaveBeenCalledWith(1);
    expect(result).toEqual({ message: 'Evento eliminado correctamente' });
  });
});
