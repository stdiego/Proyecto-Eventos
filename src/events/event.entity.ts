import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column()
  description: string;

  @Column({ type: 'date' })
  date: string;

  @Column({ default: '09:00' })
  time: string;

  @Column({ default: 'Por confirmar' })
  location: string;

  @Column({ default: 'Por confirmar' })
  speaker: string;

  @Column({ default: 'Seminario' })
  category: string;

  @Column()
  capacity: number;
}
