import { Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { TypeOrmModule } from "@nestjs/typeorm";
import { resolve } from "node:path";
import { AuthModule } from "./auth/auth.module";
import { Department } from "./departments/department.entity";
import { DepartmentsModule } from "./departments/departments.module";
import { Post } from "./posts/post.entity";
import { PostsModule } from "./posts/posts.module";
import { User } from "./users/user.entity";
import { HealthController } from "./health.controller";

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: "sqlite",
      driver: require("sqlite3"),
      database: resolve(process.env.DATABASE_PATH ?? "./data/sisa.sqlite"),
      entities: [User, Department, Post],
      synchronize: true,
      logging: false,
    }),
    JwtModule.register({
      global: true,
      secret: process.env.JWT_SECRET ?? "local-development-secret-change-before-deploying",
      signOptions: { expiresIn: "7d" },
    }),
    AuthModule,
    DepartmentsModule,
    PostsModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
