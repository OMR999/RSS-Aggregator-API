import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity';
import { Feed } from '../feeds/feed.entity';

@Entity()
export class Subscription {
  @PrimaryGeneratedColumn()
  id!: number;

  @ManyToOne(() => User, (user) => user.subscriptions, { onDelete: 'CASCADE' })
  user!: User;

  @Column()
  userId!: number;

  @ManyToOne(() => Feed, (feed) => feed.subscriptions, { onDelete: 'CASCADE' })
  feed!: Feed;

  @Column()
  feedId!: number;
}
