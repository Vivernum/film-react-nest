import { Inject, Injectable, Optional } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AppConfig } from '../app.config.provider';
import { CreateFilmDto } from '../films/dto/films.dto';
import { toFilmDto, toFilmEntity } from '../films/film.converter';
import { Film, FilmDocument, Schedule } from '../films/dto/types';

export interface SeatReservation {
  film: string;
  session: string;
  row: number;
  seat: number;
}

@Injectable()
export class Films {
  private readonly memory = new Map<string, CreateFilmDto>();

  constructor(
    @Inject('CONFIG') private readonly config: AppConfig,
    @Optional()
    @InjectModel(Film.name)
    private readonly model?: Model<FilmDocument>,
  ) {}

  async findAll(): Promise<CreateFilmDto[]> {
    if (this.usesMongo()) {
      const films = await this.model!.find().lean().exec();
      return films.map((film) => toFilmDto(film));
    }
    return [...this.memory.values()].map((film) => this.copy(film));
  }

  async findById(id: string): Promise<CreateFilmDto | null> {
    if (this.usesMongo()) {
      const film = await this.model!.findOne({ id }).lean().exec();
      return film ? toFilmDto(film) : null;
    }
    const film = this.memory.get(id);
    return film ? this.copy(film) : null;
  }

  async save(film: CreateFilmDto): Promise<void> {
    if (this.usesMongo()) {
      await this.model!.findOneAndUpdate({ id: film.id }, toFilmEntity(film), {
        upsert: true,
      }).exec();
      return;
    }
    this.memory.set(film.id, this.copy(film));
  }

  async reserveSeat(ticket: SeatReservation): Promise<boolean> {
    const place = `${ticket.row}:${ticket.seat}`;
    if (this.usesMongo()) {
      const result = await this.model!.updateOne(
        {
          id: ticket.film,
          schedule: {
            $elemMatch: {
              id: ticket.session,
              rows: { $gte: ticket.row },
              seats: { $gte: ticket.seat },
              taken: { $ne: place },
            },
          },
        },
        { $addToSet: { 'schedule.$.taken': place } },
      ).exec();
      return result.modifiedCount === 1;
    }

    const film = this.memory.get(ticket.film);
    const session = film?.schedule.find((item) => item.id === ticket.session);
    if (
      !session ||
      !this.validPlace(session, ticket) ||
      session.taken.includes(place)
    )
      return false;
    session.taken.push(place);
    return true;
  }

  async releaseSeat(ticket: SeatReservation): Promise<void> {
    const place = `${ticket.row}:${ticket.seat}`;
    if (this.usesMongo()) {
      await this.model!.updateOne(
        { id: ticket.film, 'schedule.id': ticket.session },
        { $pull: { 'schedule.$.taken': place } },
      ).exec();
      return;
    }
    const session = this.memory
      .get(ticket.film)
      ?.schedule.find((item) => item.id === ticket.session);
    if (session)
      session.taken = session.taken.filter((taken) => taken !== place);
  }

  private usesMongo(): boolean {
    return (
      ['mongodb', 'mongo'].includes(this.config.database.driver) && !!this.model
    );
  }

  private validPlace(session: Schedule, ticket: SeatReservation): boolean {
    return (
      Number.isInteger(ticket.row) &&
      Number.isInteger(ticket.seat) &&
      ticket.row >= 1 &&
      ticket.row <= session.rows &&
      ticket.seat >= 1 &&
      ticket.seat <= session.seats
    );
  }

  private copy(film: CreateFilmDto): CreateFilmDto {
    return toFilmDto(film);
  }
}
