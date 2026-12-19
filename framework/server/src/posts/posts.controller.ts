import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post as PostRoute, Query, Req, UseGuards } from "@nestjs/common";
import { AuthGuard, AuthenticatedRequest } from "../auth/auth.guard";
import { CreatePostDto, UpdatePostDto } from "./dto/post.dto";
import { PostsService } from "./posts.service";

@Controller("posts")
export class PostsController {
  constructor(private readonly posts: PostsService) {}

  @Get()
  list(@Query("departmentId", new ParseIntPipe({ optional: true })) departmentId?: number) {
    return this.posts.list(departmentId);
  }

  @Get(":id")
  findOne(@Param("id", ParseIntPipe) id: number) {
    return this.posts.findOne(id);
  }

  @PostRoute()
  @UseGuards(AuthGuard)
  create(@Body() dto: CreatePostDto, @Req() request: AuthenticatedRequest) {
    return this.posts.create(dto, request.user.sub);
  }

  @Patch(":id")
  @UseGuards(AuthGuard)
  update(@Param("id", ParseIntPipe) id: number, @Body() dto: UpdatePostDto, @Req() request: AuthenticatedRequest) {
    return this.posts.update(id, dto, request.user.sub);
  }

  @Delete(":id")
  @UseGuards(AuthGuard)
  remove(@Param("id", ParseIntPipe) id: number, @Req() request: AuthenticatedRequest) {
    return this.posts.remove(id, request.user.sub);
  }
}
