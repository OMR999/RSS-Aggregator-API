import { IsNotEmpty, IsString, IsUrl } from 'class-validator';

export class CreateFeedDto {
  /**
   * The URL of the RSS feed to subscribe to
   * @example https://news.ycombinator.com/rss
   */
  @IsString()
  @IsNotEmpty()
  @IsUrl({}, { message: 'Must be a valid URL' })
  readonly url!: string;
}
