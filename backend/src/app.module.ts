import 'dotenv/config';
import { Module } from '@nestjs/common';
import {ServeStaticModule} from "@nestjs/serve-static";
import {ConfigModule} from "@nestjs/config";
import { MongooseModule } from '@nestjs/mongoose';
import * as path from "node:path";

import {configProvider} from "./app.config.provider";
import { FilmsController } from './films/films.controller';
import { OrderController } from './order/order.controller';
import { OrderService } from './order/order.service';
import { FilmsService } from './films/films.service';
import { Films } from './repository/films';
import { Film, FilmSchema } from './films/dto/types';

const mongoUrl = process.env.MONGODB_URI ?? process.env.DATABASE_URL;
const isMongo = (['mongodb', 'mongo'].includes(process.env.DATABASE_DRIVER ?? '') || !!process.env.MONGODB_URI) && !!mongoUrl;

@Module({
  imports: [
    ConfigModule.forRoot({
            isGlobal: true,
            cache: true
        }),
    ServeStaticModule.forRoot({
      rootPath: path.resolve(__dirname, '../public')
    }),
    ...(isMongo ? [MongooseModule.forRoot(mongoUrl!), MongooseModule.forFeature([{ name: Film.name, schema: FilmSchema }])] : []),
  ],
  controllers: [FilmsController, OrderController],
  providers: [configProvider, OrderService, FilmsService, Films],
})
export class AppModule {}
