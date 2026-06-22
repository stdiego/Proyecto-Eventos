import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Registration } from './entity/registration.entity';
import { Event } from '../events/entity/event.entity';
import { Repository, DataSource } from 'typeorm';

@Injectable()
export class RegistrationsService {
  constructor(
    @InjectRepository(Registration)
    private regRepo: Repository<Registration>,
    @InjectRepository(Event)
    private eventRepo: Repository<Event>,
    private dataSource: DataSource,
  ) {}

  async register(userId: number, eventId: number) {
    return this.dataSource.transaction(async (m) => {
      const event = await m.findOne(Event, { where: { id: eventId } });
      if (!event) throw new NotFoundException('Evento no encontrado');
      if (event.capacity <= 0)
        throw new BadRequestException(
          'No hay cupos disponibles para este evento',
        );

      const exists = await m.findOne(Registration, {
        where: { user: { id: userId }, event: { id: eventId } },
      });
      if (exists)
        throw new BadRequestException('Ya estás inscrito en este evento');

      event.capacity -= 1;
      await m.save(event);

      const reg = m.create(Registration, {
        user: { id: userId },
        event: { id: eventId },
      });
      return m.save(reg);
    });
  }

  findMyEvents(userId: number) {
    return this.regRepo.find({
      where: { user: { id: userId } },
      relations: { event: true },
    });
  }

  findAll() {
    return this.regRepo.find({ relations: { event: true, user: true } });
  }

  findByEvent(eventId: number) {
    return this.regRepo.find({
      where: { event: { id: eventId } },
      relations: { event: true, user: true },
    });
  }

  async markAttendance(id: number, attended: boolean) {
    const reg = await this.regRepo.findOne({ where: { id } });
    if (!reg) throw new NotFoundException('Inscripción no encontrada');
    reg.attended = attended;
    return this.regRepo.save(reg);
  }

  async remove(id: number) {
    return this.dataSource.transaction(async (m) => {
      const reg = await m.findOne(Registration, {
        where: { id },
        relations: { event: true },
      });
      if (!reg) throw new NotFoundException('Inscripción no encontrada');

      const event = await m.findOne(Event, { where: { id: reg.event.id } });
      if (event) {
        event.capacity += 1;
        await m.save(event);
      }

      await m.delete(Registration, id);
      return { message: 'Inscripción cancelada correctamente' };
    });
  }

  async getStats() {
    const totalRegistrations = await this.regRepo.count();
    const totalAttended = await this.regRepo.count({
      where: { attended: true },
    });
    const byEvent = await this.regRepo
      .createQueryBuilder('r')
      .select('r.eventId', 'eventId')
      .addSelect('COUNT(*)', 'count')
      .addSelect(
        'SUM(CASE WHEN r.attended = true THEN 1 ELSE 0 END)',
        'attendedCount',
      )
      .groupBy('r.eventId')
      .getRawMany();
    return { totalRegistrations, totalAttended, byEvent };
  }
}
