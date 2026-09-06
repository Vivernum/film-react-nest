import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';
import { Films, SeatReservation } from '../repository/films';
import { CreateOrderDto, TicketDto } from './dto/order.dto';

@Injectable()
export class OrderService {
  constructor(private readonly films: Films) {}

  async create(order: CreateOrderDto): Promise<CreateOrderDto> {
    if (!order || !Array.isArray(order.tickets) || order.tickets.length === 0) {
      throw new BadRequestException('Нужно передать хотя бы один билет');
    }

    const tickets = order.tickets.map((ticket) => this.validateTicket(ticket));
    const keys = new Set<string>();
    for (const ticket of tickets) {
      const key = `${ticket.film}:${ticket.session}:${ticket.row}:${ticket.seat}`;
      if (keys.has(key))
        throw new ConflictException('Одно место нельзя забронировать дважды');
      keys.add(key);
    }

    const reserved: SeatReservation[] = [];
    for (const ticket of tickets) {
      if (await this.films.reserveSeat(ticket)) {
        reserved.push(ticket);
        continue;
      }
      await Promise.all(
        reserved.map((reservedTicket) =>
          this.films.releaseSeat(reservedTicket),
        ),
      );
      throw new ConflictException('Место уже занято либо не существует');
    }
    return { tickets };
  }

  private validateTicket(ticket: TicketDto): SeatReservation {
    if (
      !ticket ||
      typeof ticket.film !== 'string' ||
      typeof ticket.session !== 'string' ||
      !Number.isInteger(ticket.row) ||
      !Number.isInteger(ticket.seat) ||
      ticket.row < 1 ||
      ticket.seat < 1
    ) {
      throw new BadRequestException('Некорректные данные билета');
    }
    return {
      film: ticket.film,
      session: ticket.session,
      row: ticket.row,
      seat: ticket.seat,
    };
  }
}
