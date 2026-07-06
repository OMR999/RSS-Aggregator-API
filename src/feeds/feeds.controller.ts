import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { FeedsService } from './feeds.service';
import { CreateFeedDto } from './create-feed.dto';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiProperty,
  ApiParam,
} from '@nestjs/swagger';

class FeedItemResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'NestJS v11 Released' })
  title!: string;

  @ApiProperty({ example: 'https://nestjs.com/news/11' })
  link!: string;

  @ApiProperty({ example: 'NestJS v11 details...' })
  content!: string;

  @ApiProperty({ example: 'Sat, 20 Jun 2026 12:00:00 GMT', nullable: true })
  pubDate?: string;
}

class FeedResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'NestJS Blog' })
  title!: string;

  @ApiProperty({ example: 'https://nestjs.com/rss' })
  url!: string;

  @ApiProperty({
    example: 'Official news and updates about NestJS framework.',
    nullable: true,
  })
  description?: string;

  @ApiProperty({ example: '2026-06-20T12:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ type: [FeedItemResponseDto], required: false })
  items?: FeedItemResponseDto[];
}

class FollowFeedResponseDto {
  @ApiProperty({
    example: 'Feed processed and User: john_doe subscribed to it successfully.',
  })
  message!: string;

  @ApiProperty({ type: FeedResponseDto })
  feed!: FeedResponseDto;
}

class FeedItemWithReadStatusDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'NestJS v11 Released' })
  title!: string;

  @ApiProperty({ example: 'https://nestjs.com/news/11' })
  link!: string;

  @ApiProperty({ example: 'NestJS v11 details...' })
  content!: string;

  @ApiProperty({ example: 'Sat, 20 Jun 2026 12:00:00 GMT', nullable: true })
  pubDate?: string;

  @ApiProperty({ example: false })
  isRead!: boolean;
}

class SubscribedFeedResponseDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'NestJS Blog' })
  title!: string;

  @ApiProperty({ example: 'https://nestjs.com/rss' })
  url!: string;

  @ApiProperty({
    example: 'Official news and updates about NestJS framework.',
    nullable: true,
  })
  description?: string;

  @ApiProperty({ example: '2026-06-20T12:00:00.000Z' })
  createdAt!: Date;

  @ApiProperty({ type: [FeedItemWithReadStatusDto] })
  items?: FeedItemWithReadStatusDto[];
}

class MessageResponseDto {
  @ApiProperty({ example: 'Operation completed successfully' })
  message!: string;
}

@ApiTags('Feeds')
@Controller('feeds')
@ApiResponse({ status: 400, description: 'Bad Request (Validation failure)' })
export class FeedsController {
  constructor(private readonly feedService: FeedsService) {}

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Post('subscribe')
  @ApiOperation({
    summary: 'Subscribe to a new feed',
    description:
      'Fetches the RSS feed from the URL, creates it in the database if it does not exist, registers new items, and subscribes the user.',
  })
  @ApiResponse({
    status: 201,
    description: 'Subscription created successfully',
    type: FollowFeedResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({
    status: 409,
    description: 'User already subscribed to this feed',
  })
  async subscribe(@Body() createFeedDto: CreateFeedDto, @Req() req: any) {
    /* eslint-disable @typescript-eslint/no-unsafe-member-access*/
    console.log('User making request:', req.user);
    return await this.feedService.followFeed(
      createFeedDto.url,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      req.user.userId,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
      req.user.userName,
    );
    /* eslint-enable @typescript-eslint/no-unsafe-member-access */
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Get('my-subscriptions')
  @ApiOperation({
    summary: 'Get user subscriptions',
    description:
      'Returns all feeds the current user is subscribed to, along with their articles decorated with read/unread statuses.',
  })
  @ApiResponse({
    status: 200,
    description: 'List of subscribed feeds returned successfully',
    type: [SubscribedFeedResponseDto],
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getMySubscriptions(@Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return await this.feedService.getMyFeeds(req.user.userId);
  }

  @Get()
  @ApiOperation({
    summary: 'Get all feeds',
    description:
      'Returns all feeds registered in the database, along with all their articles (public access).',
  })
  @ApiResponse({
    status: 200,
    description: 'All feeds returned successfully',
    type: [FeedResponseDto],
  })
  async getAllFeeds() {
    return await this.feedService.findAllFeeds();
  }

  @Get(':id')
  @ApiOperation({
    summary: 'Get feed by ID',
    description:
      'Fetches a single feed along with its feed items by its ID (public access).',
  })
  @ApiParam({ name: 'id', description: 'The unique ID of the feed' })
  @ApiResponse({
    status: 200,
    description: 'Feed returned successfully',
    type: FeedResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Feed not found' })
  async getFeedById(@Param('id', ParseIntPipe) id: number) {
    return await this.feedService.findOneFeed(id);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Patch('items/:id/read')
  @ApiOperation({
    summary: 'Mark item as read',
    description:
      'Marks a specific feed item as read for the authenticated user.',
  })
  @ApiParam({ name: 'id', description: 'The unique ID of the feed item' })
  @ApiResponse({
    status: 200,
    description: 'Item marked as read successfully',
    type: MessageResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Item not found' })
  async markAsRead(@Param('id', ParseIntPipe) itemId: number, @Req() req: any) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    return await this.feedService.markAsRead(req.user.userId, itemId);
  }

  @ApiBearerAuth()
  @UseGuards(AuthGuard('jwt'))
  @Delete('unfollow/:id')
  @ApiOperation({
    summary: 'Unfollow a feed',
    description:
      'Deletes the user subscription association for the specified feed ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique ID of the feed to unfollow',
  })
  @ApiResponse({
    status: 200,
    description: 'Unfollowed successfully',
    type: MessageResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 404, description: 'Subscription not found' })
  async unfollowFeed(
    @Param('id', ParseIntPipe) feedId: number,
    @Req() req: any,
  ) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument
    return await this.feedService.unfollowFeed(req.user.userId, feedId);
  }
}
