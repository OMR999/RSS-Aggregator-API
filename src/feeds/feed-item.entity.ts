import {
  Column,
  Entity,
  Index,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Feed } from './feed.entity';

@Unique(['feed', 'link'])
@Entity()
export class FeedItem {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column({ length: 500 })
  @Index()
  link!: string;

  @Column({ type: 'text', nullable: true })
  content?: string;

  @Column({ nullable: true })
  pubDate?: string;

  @ManyToOne(() => Feed, (feed) => feed.items, { onDelete: 'CASCADE' })
  feed?: Feed;
}
