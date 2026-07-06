import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Subscription } from '../users/subscription.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id!: number;

  // @Column()
  // name!: string;

  @Column({ unique: true })
  userName!: string;

  @Column()
  password!: string;

  @OneToMany(() => Subscription, (subscription) => subscription.user)
  subscriptions?: Subscription[];
}
