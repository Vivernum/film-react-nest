import { CreateFilmDto, CreateScheduleDto } from './dto/films.dto';
import { Film } from './dto/types';

export function toFilmDto(film: Film | CreateFilmDto): CreateFilmDto {
  return {
    id: film.id,
    rating: film.rating,
    director: film.director,
    tags: [...film.tags],
    image: film.image,
    cover: film.cover,
    title: film.title,
    about: film.about,
    description: film.description,
    schedule: film.schedule.map(
      (session) =>
        ({
          id: session.id,
          daytime: session.daytime,
          hall: session.hall,
          rows: session.rows,
          seats: session.seats,
          price: session.price,
          taken: [...session.taken],
        }) as CreateScheduleDto,
    ),
  };
}

export function toFilmEntity(dto: CreateFilmDto): CreateFilmDto {
  return toFilmDto(dto);
}
