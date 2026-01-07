import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { TokenValidationStrategy } from './token-validation-strategy.interface';
import { JwtPayload } from '../../interfaces';

/**
 * Strategy Pattern: Concrete implementation for refresh token validation.
 * Extracts refresh tokens from cookies or request body and validates them.
 */
@Injectable()
export class RefreshTokenValidationStrategy implements TokenValidationStrategy {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  extractToken(request: Request): string | null {
    // Try to extract from cookies first
    const cookieToken = request.cookies?.['refreshToken'];
    if (cookieToken) {
      return cookieToken;
    }

    // Fallback to request body
    const bodyToken = (request.body as { refreshToken?: string })?.refreshToken;
    if (bodyToken) {
      return bodyToken;
    }

    return null;
  }

  async validateToken(token: string): Promise<JwtPayload> {
    try {
      const secret = this.configService.get<string>('JWT_REFRESH_SECRET') ?? 'dev_refresh_secret';
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret,
      });

      return {
        sub: payload.sub,
        email: payload.email,
        role: payload.role,
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }
  }
}

