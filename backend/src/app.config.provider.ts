import { ConfigModule } from '@nestjs/config';

export const configProvider = {
    imports: [ConfigModule.forRoot()],
    provide: 'CONFIG',
  useFactory: (): AppConfig => ({
    database: {
      driver: process.env.DATABASE_DRIVER ?? (process.env.MONGODB_URI ? 'mongodb' : 'memory'),
      url: process.env.MONGODB_URI ?? process.env.DATABASE_URL ?? '',
    },
  }),
};

export interface AppConfig {
    database: AppConfigDatabase
}

export interface AppConfigDatabase {
    driver: string
    url: string
}
