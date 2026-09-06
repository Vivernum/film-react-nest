import { Body, Controller, Post } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/order.dto';

@Controller('/order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post()
  async bookPlace(@Body() order: CreateOrderDto) {
    const result = await this.orderService.create(order);
    return { total: result.tickets.length, items: result.tickets };
  }
}
