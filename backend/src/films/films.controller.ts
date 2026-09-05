import { Controller, Get, Param } from '@nestjs/common';
import { FilmsService } from './films.service';

@Controller('/films')
export class FilmsController {
  constructor(private readonly filmsService: FilmsService) {}

  @Get()
  async findAll() {
    const items = await this.filmsService.findAll();
    return { total: items.length, items };
  }

  @Get('/:id/schedule')
  async getById(@Param('id') id: string) {
    const film = await this.filmsService.findSchedule(id);
    return { total: film.schedule.length, items: film.schedule };
  }
}
