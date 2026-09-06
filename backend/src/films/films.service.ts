import { Injectable, NotFoundException } from '@nestjs/common';
import { Films } from '../repository/films';
import { CreateFilmDto } from './dto/films.dto';

@Injectable()
export class FilmsService {
  constructor(private readonly films: Films) {}

  findAll(): Promise<CreateFilmDto[]> {
    return this.films.findAll();
  }

  async findSchedule(id: string): Promise<CreateFilmDto> {
    const film = await this.films.findById(id);
    if (!film) throw new NotFoundException(`Фильм с id ${id} не найден`);
    return film;
  }
}
