import { Test, TestingModule } from '@nestjs/testing';
import { EventsController } from './events.controller';
import { EventsService } from './events.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';

describe('EventsController', () => {
  let controller: EventsController;

  const mockEventsService = {
    findAll: jest.fn().mockResolvedValue([]),
    create: jest.fn().mockResolvedValue({ id: 1 }),
    update: jest.fn().mockResolvedValue({ id: 1 }),
    remove: jest
      .fn()
      .mockResolvedValue({ message: 'Evento eliminado correctamente' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [EventsController],
      providers: [{ provide: EventsService, useValue: mockEventsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard)
      .useValue({ canActivate: () => true })
      .compile();

    controller = module.get<EventsController>(EventsController);
  });

  it('debería estar definido', () => {
    expect(controller).toBeDefined();
  });

  it('findAll debería llamar al servicio y retornar eventos', async () => {
    const result = await controller.findAll();
    expect(mockEventsService.findAll).toHaveBeenCalled();
    expect(result).toEqual([]);
  });

  it('create debería delegar en el servicio', async () => {
    const dto = {
      title: 'Test',
      description: 'Desc',
      date: '2026-12-01',
      capacity: 10,
    };
    await controller.create(dto as any);
    expect(mockEventsService.create).toHaveBeenCalledWith(dto);
  });
});
