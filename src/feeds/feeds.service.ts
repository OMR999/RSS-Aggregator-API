import {
  BadRequestException,
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import Parser from 'rss-parser';
import { Feed } from './feed.entity';
import { FeedItem } from './feed-item.entity';
import { Repository } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Subscription } from '../users/subscription.entity';
import { ReadStatus } from '../users/read-status.entity';

@Injectable()
export class FeedsService {
  private parser = new Parser({
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    },
  });

  constructor(
    @InjectRepository(Feed)
    private feedRepository: Repository<Feed>,
    @InjectRepository(FeedItem)
    private feedItemRepository: Repository<FeedItem>,
    @InjectRepository(Subscription)
    private subscriptionRepository: Repository<Subscription>,
    @InjectRepository(ReadStatus)
    private readStatusRepository: Repository<ReadStatus>,
  ) {}

  async fetchFeed(url: string) {
    let parsedFeed: any;
    try {
      parsedFeed = await this.parser.parseURL(url);
    } catch (error) {
      throw new BadRequestException(
        'Failed to fetch or parse the RSS feed from the provided URL.',
      );
    }

    let feed = await this.feedRepository.findOne({ where: { url } });
    if (!feed) {
      feed = this.feedRepository.create({
        title: parsedFeed.title || url || 'Untitled Feed',
        url: url,
        description: parsedFeed.description,
      });
      feed = await this.feedRepository.save(feed);
    } else {
      feed.title = parsedFeed.title || feed.title;
      feed.description = parsedFeed.description || feed.description;
      feed = await this.feedRepository.save(feed);
    }

    // 1 query instead of N
    const existingLinks = await this.feedItemRepository.find({
      where: { feed: { id: feed.id } },
      select: ['link'],
    });
    const existingLinkSet = new Set(existingLinks.map((item) => item.link));

    // collect new items without any DB calls
    const newItems = parsedFeed.items
      .filter((item) => !existingLinkSet.has(item.link || ''))
      .map((item) =>
        this.feedItemRepository.create({
          title: item.title || 'No Title',
          link: item.link || '',
          content: item.contentSnippet || item.content || '',
          pubDate: item.pubDate,
          feed: feed,
        }),
      );

    // 1 query to save all new items
    await this.feedItemRepository.save(newItems);

    return {
      feed,
      newArticles: newItems.length,
      totalArticles: parsedFeed.items.length,
    };
  }

  async followFeed(url: string, userId: number, userName: string) {
    try {
      const result = await this.fetchFeed(url);
      const isSubscribed = await this.subscriptionRepository.findOneBy({
        userId,
        feedId: result.feed.id,
      });
      if (isSubscribed) {
        throw new ConflictException(
          'This user already subscribed to this feed.',
        );
      }
      const newSubscription = this.subscriptionRepository.create({
        userId: userId,
        feedId: result.feed.id,
      });
      await this.subscriptionRepository.save(newSubscription);
      return {
        message: `Feed processed and User: ${userName} subscribed to it successfully.`,
        feed: result.feed,
      };
    } catch (error: unknown) {
      // 1. Safe: Check for NestJS HttpExceptions first
      if (error instanceof HttpException) {
        throw error; // Re-throw it directly so NestJS handles the 409 response
      }
      // 2. Safe: Check for TypeORM/Database errors (which are child classes of Error)
      if (error instanceof Error) {
        // Now TypeScript knows 'error' has a .message property
        // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-member-access
        const dbErrorCode = (error as any).code;
        // 3. Handle database-level unique constraint violations (safety net for race conditions)
        if (dbErrorCode === 'ER_DUP_ENTRY' || dbErrorCode === '23505') {
          throw new ConflictException('You are already subscribed.');
        }

        // 4. Log unexpected system errors for debugging (database down, syntax error, etc.)
        console.error('Unexpected subscription error:', error);
        // 5. Turn unknown errors into a 500 Internal Server Error
        throw new InternalServerErrorException(
          'An unexpected error occurred on the server.',
        );
      }

      // 3. Fallback: Handles strings, numbers, or completely unexpected shapes
      console.error('An unmapped primitive or object was thrown:', error);
      throw new InternalServerErrorException('An anonymous error occurred.');
    }
  }

  async findAllFeeds() {
    return await this.feedRepository.find({
      relations: ['items'],
    });
  }

  async getMyFeeds(userId: number) {
    const myFeeds = await this.subscriptionRepository.find({
      where: { userId },
      relations: ['feed', 'feed.items'],
    });
    const itemsRead = await this.readStatusRepository.find({
      where: { userId },
      select: ['itemId'],
    });
    const itemsReadSet = new Set(itemsRead.map((status) => status.itemId));
    return myFeeds.map((sub) => ({
      ...sub.feed,
      items: sub.feed.items?.map((item) => ({
        ...item,
        isRead: itemsReadSet.has(item.id), // True if ID is in our Set
      })),
    }));
  }

  async findOneFeed(id: number) {
    return await this.feedRepository.findOne({
      where: { id },
      relations: ['items'], // This loads the articles associated with the feed
    });
  }

  async markAsRead(userId: number, itemId: number) {
    const itemExists = await this.feedItemRepository.existsBy({ id: itemId });
    if (!itemExists) {
      throw new NotFoundException('Feed item not found.');
    }

    const existing = await this.readStatusRepository.findOneBy({
      userId,
      itemId,
    });
    if (existing) return { message: 'Already marked as read' };

    const newReadStatus = this.readStatusRepository.create({
      userId,
      itemId,
    });
    await this.readStatusRepository.save(newReadStatus);
    return { message: 'Article marked as read for this user successfully.' };
  }

  async removeFeed(id: number) {
    const result = await this.feedRepository.delete(id);

    if (result.affected === 0) {
      throw new NotFoundException(`Article with ID ${id} not found`);
    }
    return { message: 'Feed deleted successfully' };
  }

  async unfollowFeed(userId: number, feedId: number) {
    const result = await this.subscriptionRepository.delete({ userId, feedId });
    if (result.affected === 0) {
      throw new NotFoundException('Subscription not found');
    }
    return { message: 'Unfollowed successfully' };
  }

  @Cron(CronExpression.EVERY_10_MINUTES)
  async handleCron() {
    console.log('Running background feed update...');
    const feeds = await this.feedRepository.find();

    for (const feed of feeds) {
      console.log(`Updating feed: ${feed.title}`);
      try {
        await this.fetchFeed(feed.url);
      } catch (error) {
        console.log(
          'failed to update this feed with id: ',
          feed.id,
          'error: ',
          error,
        );
      }
    }
    console.log('Background update complete.');
  }
}
