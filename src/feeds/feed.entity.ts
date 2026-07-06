import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { FeedItem } from './feed-item.entity';
import { Subscription } from '../users/subscription.entity';

@Entity()
export class Feed {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  title!: string;

  @Column({ unique: true })
  url!: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @OneToMany(() => FeedItem, (item) => item.feed)
  items?: FeedItem[];

  @OneToMany(() => Subscription, (subscription) => subscription.feed)
  subscriptions?: Subscription[];
}
