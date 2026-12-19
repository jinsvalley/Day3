import { ConflictException, Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { InjectRepository } from "@nestjs/typeorm";
import { compare, hash } from "bcryptjs";
import { Repository } from "typeorm";
import { User } from "../users/user.entity";
import { LoginDto, RegisterDto } from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwt: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.users.findOne({ where: { email } })) {
      throw new ConflictException("이미 가입된 이메일입니다.");
    }
    const user = this.users.create({ name: dto.name.trim(), email, password: await hash(dto.password, 12) });
    try {
      await this.users.save(user);
    } catch (error) {
      if ((error as { code?: string }).code === "SQLITE_CONSTRAINT") {
        throw new ConflictException("이미 가입된 이메일입니다.");
      }
      throw error;
    }
    return this.issueToken(user);
  }

  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.users.createQueryBuilder("user")
      .addSelect("user.password")
      .where("user.email = :email", { email })
      .getOne();
    if (!user || !(await compare(dto.password, user.password))) {
      throw new UnauthorizedException("이메일 또는 비밀번호를 확인해 주세요.");
    }
    return this.issueToken(user);
  }

  private async issueToken(user: User) {
    const accessToken = await this.jwt.signAsync({ sub: user.id, email: user.email });
    return { accessToken, user: { id: user.id, name: user.name, email: user.email } };
  }
}
