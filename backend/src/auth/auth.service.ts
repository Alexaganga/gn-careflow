
import {
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

export interface AuthenticatedSupabaseUser {
  id: string;
  email?: string;
  aud?: string;
  role?: string;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Retrieve the authenticated user's GN CareFlow staff profile.
   * The Supabase user ID must match the ID stored in our User table.
   */
  async getCurrentUser(authUser: AuthenticatedSupabaseUser) {
    if (!authUser?.id) {
      throw new UnauthorizedException("Invalid authentication identity.");
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: authUser.id,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new ForbiddenException(
        "Your account has not been authorized for GN CareFlow.",
      );
    }

    if (!user.active) {
      throw new ForbiddenException(
        "Your GN CareFlow account has been deactivated.",
      );
    }

    return {
      success: true,
      message: "Authenticated successfully.",
      user,
    };
  }

  /**
   * Application logout response.
   * The frontend must also revoke the Supabase session using
   * supabase.auth.signOut().
   */
  async logout(authUser: AuthenticatedSupabaseUser) {
    if (!authUser?.id) {
      throw new UnauthorizedException("Authentication is required.");
    }

    return {
      success: true,
      message: "Application logout acknowledged.",
      userId: authUser.id,
      instruction: "Complete logout by signing out through Supabase Auth.",
    };
  }
}
