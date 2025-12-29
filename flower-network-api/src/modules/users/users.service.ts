import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UserResponseDto, UpdateUserDto, FilterUsersDto } from './dto';
import { ERROR_MESSAGES, BCRYPT_SALT_ROUNDS } from '../../common';
import * as bcrypt from 'bcrypt';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async list(filters?: FilterUsersDto): Promise<UserResponseDto[]> {
    const where: Prisma.UserWhereInput = {};

    // Apply filters
    if (filters) {
      if (filters.role) {
        where.role = filters.role;
      }

      // Search by email, fullName, or phone
      if (filters.search) {
        where.OR = [
          { email: { contains: filters.search } },
          { fullName: { contains: filters.search } },
          { phone: { contains: filters.search } },
        ];
      }
    }

    const users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        card: {
          select: {
            id: true,
            type: true,
            bonusBalance: true,
            discountPercent: true,
            freeDelivery: true,
            updatedAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((user) => new UserResponseDto(user));
  }

  async getById(id: string): Promise<UserResponseDto> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        card: {
          select: {
            id: true,
            type: true,
            bonusBalance: true,
            discountPercent: true,
            freeDelivery: true,
            updatedAt: true,
          },
        },
      },
    });

    if (!user) throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);

    return new UserResponseDto(user);
  }

  async update(id: string, dto: UpdateUserDto): Promise<UserResponseDto> {
    const existingUser = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser)
      throw new NotFoundException(ERROR_MESSAGES.USER_NOT_FOUND);

    if (dto.email && dto.email !== existingUser.email) {
      const emailExists = await this.prisma.user.findUnique({
        where: { email: dto.email },
      });
      if (emailExists) throw new ConflictException(ERROR_MESSAGES.EMAIL_IN_USE);
    }

    const updateData: any = {
      email: dto.email,
      fullName: dto.fullName,
      phone: dto.phone,
    };

    if (dto.password) {
      updateData.passwordHash = await bcrypt.hash(
        dto.password,
        BCRYPT_SALT_ROUNDS,
      );
    }

    const user = await this.prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        fullName: true,
        phone: true,
        role: true,
        createdAt: true,
        card: {
          select: {
            id: true,
            type: true,
            bonusBalance: true,
            discountPercent: true,
            freeDelivery: true,
            updatedAt: true,
          },
        },
      },
    });

    return new UserResponseDto(user);
  }
}
