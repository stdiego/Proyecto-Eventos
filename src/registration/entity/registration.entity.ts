import { Entity, PrimaryGeneratedColumn, ManyToOne, Column } from 'typeorm';
import { User } from '../../users/entity/user.entity';
import { Event } from '../../events/entity/event.entity';

@Entity()
export class Registration {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, { eager: true })
  user: User;

  @ManyToOne(() => Event, { eager: true })
  event: Event;

  @Column({ default: false })
  attended: boolean;
}
