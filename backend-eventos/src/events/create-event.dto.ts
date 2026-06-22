import {
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsString,
  Matches,
  Min,
  Validate,
} from 'class-validator';
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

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
  @IsString()
  @IsNotEmpty({ message: 'El título es requerido' })
  title: string;

  @IsString()
  @IsNotEmpty({ message: 'La descripción es requerida' })
  description: string;

  @IsDateString({}, { message: 'Formato de fecha inválido (YYYY-MM-DD)' })
  @Validate(IsFutureDateConstraint)
  date: string;

  @Matches(/^([01]\d|2[0-3]):([0-5]\d)$/, {
    message: 'La hora debe tener formato HH:MM',
  })
  time: string;

  @IsString()
  @IsNotEmpty({ message: 'El lugar es requerido' })
  location: string;

  @IsString()
  @IsNotEmpty({ message: 'El ponente es requerido' })
  speaker: string;

  @IsIn(CATEGORIES, { message: 'Categoría inválida' })
  category: (typeof CATEGORIES)[number];

  @IsInt()
  @Min(1, { message: 'La capacidad debe ser al menos 1' })
  capacity: number;
}
