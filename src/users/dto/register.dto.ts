import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  /**
   * The unique username of the user
   * @example omar_naguib
   */
  @IsString()
  @IsNotEmpty()
  userName!: string;

  /**
   * The password of the user (minimum 6 characters)
   * @example securePassword123
   */
  @IsString()
  @MinLength(6)
  password!: string;
}
