import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { Request } from "express";

export type AuthenticatedRequest = Request & { user: { sub: number; email: string } };

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const [scheme, token] = (request.headers.authorization ?? "").split(" ");
    if (scheme !== "Bearer" || !token) throw new UnauthorizedException("로그인이 필요합니다.");
    try {
      const payload = await this.jwt.verifyAsync<{ sub: number; email: string }>(token);
      if (!Number.isInteger(payload.sub)) throw new Error("Invalid token subject");
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException("로그인 정보가 유효하지 않습니다. 다시 로그인해 주세요.");
    }
  }
}
