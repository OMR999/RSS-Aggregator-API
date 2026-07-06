import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Feed } from './feeds/feed.entity';
import { FeedItem } from './feeds/feed-item.entity';
import { ScheduleModule } from '@nestjs/schedule';
import { FeedsModule } from './feeds/feeds.module';
import { UsersModule } from './users/users.module';
import { User } from './users/user.entity';
import { Subscription } from './users/subscription.entity';
import { ReadStatus } from './users/read-status.entity';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mysql',
        host: configService.get<string>('DATABASE_HOST'),
        port: parseInt(configService.get<string>('DATABASE_PORT')!, 10),
        username: configService.get<string>('DATABASE_USER'), // Replace with your MySQL username
        password: configService.get<string>('DATABASE_PASSWORD'), // Replace with your MySQL password
        database: configService.get<string>('DATABASE_NAME'), // Ensure this database exists
        entities: [Feed, FeedItem, User, Subscription, ReadStatus],
        synchronize: true, // Auto-creates tables (use only in dev)})
      }),
    }),
    FeedsModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
