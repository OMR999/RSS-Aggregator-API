import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async createUser(userName: string, password: string) {
    const existingUser = await this.userRepository.findOne({
      where: { userName },
    });
    if (existingUser) {
      throw new ConflictException('Username already exists.');
    }

    const salt = await bcrypt.genSalt();
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = this.userRepository.create({
      userName,
      password: hashedPassword,
    });
    const savedUser = await this.userRepository.save(newUser);
    delete (savedUser as any).password;
    return { message: 'User created Successfully.', user: savedUser };
  }

  async login(userName: string, password: string) {
    const user = await this.userRepository.findOne({ where: { userName } });

    if (user && (await bcrypt.compare(password, user.password))) {
      const payload = { userName, sub: user.id };
      return { access_token: this.jwtService.sign(payload) };
    } else {
      throw new UnauthorizedException('Invalid credentials');
    }
  }
}
