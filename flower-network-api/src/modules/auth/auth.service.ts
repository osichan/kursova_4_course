import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { RegisterDto, LoginDto, AuthResponseDto } from './dto';
import { BCRYPT_SALT_ROUNDS, ERROR_MESSAGES, UserRole } from '../../common';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponseDto> {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (exists) throw new ConflictException(ERROR_MESSAGES.EMAIL_IN_USE);

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        fullName: dto.fullName,
        phone: dto.phone,
        card: {
          create: {
            type: 'BONUS',
            bonusBalance: 0,
            discountPercent: 0,
            freeDelivery: false,
          },
        },
      },
    });

    return this.sign(user.id, user.email, user.role);
  }

  async login(dto: LoginDto): Promise<AuthResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!user)
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);

    const isPasswordValid = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!isPasswordValid)
      throw new UnauthorizedException(ERROR_MESSAGES.INVALID_CREDENTIALS);

    return this.sign(user.id, user.email, user.role);
  }

  private sign(
    id: string,
    email: string,
    role: UserRole,
  ): AuthResponseDto {
    const accessToken = this.jwt.sign({
      sub: id,
      email,
      role,
    });

    return new AuthResponseDto(accessToken);
  }
}
