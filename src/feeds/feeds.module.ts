import { Module } from '@nestjs/common';
import { FeedsService } from './feeds.service';
import { FeedsController } from './feeds.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeedItem } from './feed-item.entity';
import { Feed } from './feed.entity';
import { Subscription } from '../users/subscription.entity';
import { ReadStatus } from '../users/read-status.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Feed, FeedItem, Subscription, ReadStatus]),
  ],
  providers: [FeedsService],
  controllers: [FeedsController],
})
export class FeedsModule {}
