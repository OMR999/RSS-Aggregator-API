import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { User } from './user.entity';
import { FeedItem } from '../feeds/feed-item.entity';

@Entity()
@Unique(['userId', 'itemId'])
export class ReadStatus {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  user!: User;

  @Column()
  userId!: number;

  @ManyToOne(() => FeedItem, { onDelete: 'CASCADE' })
  item!: FeedItem;

  @Column()
  itemId!: number;
}
