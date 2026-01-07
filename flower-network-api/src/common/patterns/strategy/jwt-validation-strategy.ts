import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { TokenValidationStrategy } from './token-validation-strategy.interface';
import { JwtPayload } from '../../interfaces';

/**
 * Strategy Pattern: Concrete implementation for JWT access token validation.
 * Extracts JWT tokens from the Authorization Bearer header and validates them.
 */
@Injectable()
export class JwtValidationStrategy implements TokenValidationStrategy {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  extractToken(request: Request): string | null {
    const authHeader = request.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }
    return authHeader.substring(7); // Remove 'Bearer ' prefix
  }

  async validateToken(token: string): Promise<JwtPayload> {
    try {
      const secret = this.configService.get<string>('JWT_ACCESS_SECRET') ?? 'dev_secret';
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret,
      });

      return {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired JWT token');
    }
  }
}

