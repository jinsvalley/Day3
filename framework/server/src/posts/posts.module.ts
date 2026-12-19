import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { AuthModule } from "../auth/auth.module";
import { Department } from "../departments/department.entity";
import { User } from "../users/user.entity";
import { Post } from "./post.entity";
import { PostsController } from "./posts.controller";
import { PostsService } from "./posts.service";

@Module({
  imports: [TypeOrmModule.forFeature([Post, Department, User]), AuthModule],
  controllers: [PostsController],
  providers: [PostsService],
})
export class PostsModule {}
