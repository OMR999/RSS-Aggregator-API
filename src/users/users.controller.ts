import { Body, Controller, Post } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiProperty,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { RegisterDto } from './dto/register.dto';

class UserResponseDetails {
  /**
   * @example 1
   */
  id!: number;

  /**
   * @example omar_naguib2122
   */
  userName!: string;
}

class SignupResponseDto {
  /**
   * @example User created Successfully.
   */
  message!: string;
  @ApiProperty({
    type: UserResponseDetails,
  })
  user!: UserResponseDetails;
}

class LoginResponseDto {
  @ApiProperty({
    description: 'JWT Access Token used for authenticating requests',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  access_token!: string;
}

@ApiTags('Users')
@Controller('users')
@ApiBadRequestResponse({ description: 'Bad Request (Validation failure)' })
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @Post('signup')
  @ApiOperation({
    summary:
      'Register a new user - Creates a new user profile with hashed password credentials.',
  })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: SignupResponseDto,
  })
  @ApiResponse({ status: 409, description: 'Username already exists' })
  async signup(@Body() registerDto: RegisterDto) {
    return await this.userService.createUser(
      registerDto.userName,
      registerDto.password,
    );
  }

  @Post('login')
  @ApiOperation({
    summary: 'Login a user',
    description: 'Authenticates a user and returns a signed JWT token.',
  })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    type: LoginResponseDto,
  })
  @ApiResponse({ status: 401, description: 'Invalid credentials' })
  async login(@Body() registerDto: RegisterDto) {
    return await this.userService.login(
      registerDto.userName,
      registerDto.password,
    );
  }
}
