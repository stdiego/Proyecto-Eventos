import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Min,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

@ValidatorConstraint({ name: 'isFutureDate', async: false })
class IsFutureDateConstraint implements ValidatorConstraintInterface {
  validate(date: string) {
    if (!date) return false;

    const d = new Date(date);
    const t = new Date();

    t.setHours(0, 0, 0, 0);

    return d >= t;
  }

  defaultMessage() {
    return 'La fecha del evento debe ser hoy o en el futuro';
  }
}

const CATEGORIES = ['Seminario', 'Taller', 'Conferencia', 'Congreso'] as const;

export class CreateEventDto {
  @ApiProperty({
    example: 'Inteligencia Artificial 2026',
    description: 'Título del evento',
  })
  @IsString()
  @IsNotEmpty({ message: 'El título es requerido' })
  title: string;

  @ApiProperty({
    example: 'Evento sobre IA aplicada',
    description: 'Descripción del evento',
  })
  @IsString()
  @IsNotEmpty({ message: 'La descripción es requerida' })
  description: string;

  @ApiProperty({
    example: '2026-08-01',
    description: 'Fecha del evento',
  })
  @IsDateString({}, { message: 'Formato de fecha inválido (YYYY-MM-DD)' })
  @Validate(IsFutureDateConstraint)
  date: string;

  @ApiProperty({
    example: '14:00',
    description: 'Hora del evento',
  })
  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'La hora debe tener formato HH:MM',
  })
  time: string;

  @ApiProperty({
    example: 'Auditorio Principal',
    description: 'Lugar del evento',
  })
  @IsString()
  @IsNotEmpty({ message: 'El lugar es requerido' })
  location: string;

  @ApiProperty({
    example: 'Dr. Juan Pérez',
    description: 'Ponente principal',
  })
  @IsString()
  @IsNotEmpty({ message: 'El ponente es requerido' })
  speaker: string;

  @ApiProperty({
    example: 'Conferencia',
    enum: CATEGORIES,
    description: 'Categoría del evento',
  })
  @IsIn(CATEGORIES, { message: 'Categoría inválida' })
  category: (typeof CATEGORIES)[number];

  @ApiProperty({
    example: 100,
    description: 'Capacidad máxima de asistentes',
  })
  @IsInt()
  @Min(1, { message: 'La capacidad debe ser al menos 1' })
  capacity: number;
}
