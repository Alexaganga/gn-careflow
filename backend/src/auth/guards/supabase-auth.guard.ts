
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  InternalServerErrorException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Request } from "express";
import {
  createRemoteJWKSet,
  jwtVerify,
  type JWTPayload,
} from "jose";

interface AuthenticatedSupabaseUser {
  id: string;
  email?: string;
}

interface AuthenticatedRequest extends Request {
  user?: AuthenticatedSupabaseUser;
}

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  private readonly supabaseIssuer: string;
  private readonly jwks: ReturnType<typeof createRemoteJWKSet>;

  constructor(private readonly configService: ConfigService) {
    const supabaseUrl = this.configService.get<string>("SUPABASE_URL");

    if (!supabaseUrl) {
      throw new InternalServerErrorException(
        "SUPABASE_URL is not configured.",
      );
    }

    let baseUrl: URL;

    try {
      baseUrl = new URL(supabaseUrl);
    } catch {
      throw new InternalServerErrorException(
        "SUPABASE_URL is invalid.",
      );
    }

    if (
      baseUrl.protocol !== "https:" &&
      baseUrl.hostname !== "localhost"
    ) {
      throw new InternalServerErrorException(
        "SUPABASE_URL must use HTTPS.",
      );
    }

    const normalizedUrl = baseUrl.origin;

    this.supabaseIssuer = `${normalizedUrl}/auth/v1`;

    const jwksUrl = new URL(
      `${this.supabaseIssuer}/.well-known/jwks.json`,
    );

    this.jwks = createRemoteJWKSet(jwksUrl);
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest>();

    const authorization = request.headers.authorization;

    if (!authorization) {
      throw new UnauthorizedException(
        "Authorization token is required.",
      );
    }

    const match = authorization.match(/^Bearer\s+(.+)$/i);

    if (!match) {
      throw new UnauthorizedException(
        "Authorization header must use Bearer token format.",
      );
    }

    const token = match[1].trim();

    if (!token) {
      throw new UnauthorizedException("Access token is empty.");
    }

    try {
      const { payload } = await jwtVerify(token, this.jwks, {
        issuer: this.supabaseIssuer,
        audience: "authenticated",
      });

      if (!payload.sub) {
        throw new UnauthorizedException(
          "Authentication token does not contain a user ID.",
        );
      }

      request.user = this.mapUser(payload);

      return true;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException(
        "Invalid or expired authentication token.",
      );
    }
  }

  private mapUser(payload: JWTPayload): AuthenticatedSupabaseUser {
    if (!payload.sub) {
      throw new UnauthorizedException("Invalid user identity.");
    }

    return {
      id: payload.sub,
      email:
        typeof payload.email === "string"
          ? payload.email
          : undefined,
    };
  }
}

declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedSupabaseUser;
    }
  }
}
