import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
  Delete,
  Patch,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { RegistrationsService } from './registrations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@ApiTags('Registrations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('registrations')
export class RegistrationsController {
  constructor(private service: RegistrationsService) {}

  @ApiOperation({ summary: 'Inscribirse a un evento' })
  @ApiResponse({ status: 201, description: 'Inscripción exitosa' })
  @ApiResponse({ status: 400, description: 'Ya inscrito o sin cupos' })
  @Post()
  register(@Request() req, @Body() body: { eventId: number }) {
    return this.service.register(req.user.userId, body.eventId);
  }

  @ApiOperation({ summary: 'Ver mis inscripciones' })
  @Get('me')
  myEvents(@Request() req) {
    return this.service.findMyEvents(req.user.userId);
  }

  @ApiOperation({ summary: 'Ver todas las inscripciones (solo admin)' })
  @Roles('admin')
  @Get()
  findAll() {
    return this.service.findAll();
  }

  @ApiOperation({
    summary: 'Ver inscritos de un evento específico (solo admin)',
  })
  @Roles('admin')
  @Get('event/:eventId')
  findByEvent(@Param('eventId', ParseIntPipe) eventId: number) {
    return this.service.findByEvent(eventId);
  }

  @ApiOperation({ summary: 'Estadísticas de inscripciones (solo admin)' })
  @Roles('admin')
  @Get('stats')
  getStats() {
    return this.service.getStats();
  }

  @ApiOperation({
    summary: 'Marcar/desmarcar asistencia de un inscrito (solo admin)',
  })
  @ApiResponse({ status: 200, description: 'Asistencia actualizada' })
  @Roles('admin')
  @Patch(':id/attendance')
  markAttendance(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: { attended: boolean },
  ) {
    return this.service.markAttendance(id, body.attended);
  }

  @ApiOperation({ summary: 'Cancelar inscripción' })
  @ApiResponse({ status: 200, description: 'Inscripción cancelada' })
  @Delete(':id')
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
