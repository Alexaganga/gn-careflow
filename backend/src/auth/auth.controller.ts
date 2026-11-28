
import {
  Controller,
  Get,
  Post,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
} from "@nestjs/common";
import type { Request } from "express";
import { AuthService } from "./auth.service";
import { SupabaseAuthGuard } from "./guards/supabase-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /**
   * Check whether the supplied access token is valid.
   */
  @Get("me")
  @UseGuards(SupabaseAuthGuard)
  async getCurrentUser(@Req() request: Request) {
    return this.authService.getCurrentUser(request.user);
  }

  /**
   * Check the authentication service status.
   */
  @Get("status")
  getAuthStatus() {
    return {
      success: true,
      service: "GN CareFlow Authentication",
      message: "Authentication API is running.",
    };
  }

  /**
   * Sign out from the application session.
   * The frontend must also call Supabase signOut().
   */
  @Post("logout")
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Req() request: Request) {
    return this.authService.logout(request.user);
  }
}
