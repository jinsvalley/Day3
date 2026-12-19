import { ForbiddenException, Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Department } from "../departments/department.entity";
import { User } from "../users/user.entity";
import { CreatePostDto, UpdatePostDto } from "./dto/post.dto";
import { Post } from "./post.entity";

@Injectable()
export class PostsService {
  constructor(
    @InjectRepository(Post) private readonly posts: Repository<Post>,
    @InjectRepository(Department) private readonly departments: Repository<Department>,
    @InjectRepository(User) private readonly users: Repository<User>,
  ) {}

  async list(departmentId?: number) {
    const query = this.posts.createQueryBuilder("post")
      .leftJoinAndSelect("post.author", "author")
      .leftJoinAndSelect("post.department", "department")
      .orderBy("post.createdAt", "DESC");
    if (departmentId) query.andWhere("department.id = :departmentId", { departmentId });
    return query.getMany();
  }

  async findOne(id: number) {
    const post = await this.posts.findOne({ where: { id }, relations: { author: true, department: true } });
    if (!post) throw new NotFoundException("게시글을 찾을 수 없습니다.");
    return post;
  }

  async create(dto: CreatePostDto, authorId: number) {
    const author = await this.users.findOne({ where: { id: authorId } });
    if (!author) throw new NotFoundException("사용자를 찾을 수 없습니다. 다시 로그인해 주세요.");
    const department = dto.departmentId ? await this.departments.findOne({ where: { id: dto.departmentId } }) : null;
    if (dto.departmentId && !department) throw new NotFoundException("선택한 학과를 찾을 수 없습니다.");
    const post = this.posts.create({ title: dto.title, content: dto.content, author, department });
    return this.posts.save(post);
  }

  async update(id: number, dto: UpdatePostDto, userId: number) {
    const post = await this.findOne(id);
    this.assertOwner(post, userId);
    if (dto.title !== undefined) post.title = dto.title;
    if (dto.content !== undefined) post.content = dto.content;
    if (dto.departmentId !== undefined) {
      const department = await this.departments.findOne({ where: { id: dto.departmentId } });
      if (!department) throw new NotFoundException("선택한 학과를 찾을 수 없습니다.");
      post.department = department;
    }
    return this.posts.save(post);
  }

  async remove(id: number, userId: number) {
    const post = await this.findOne(id);
    this.assertOwner(post, userId);
    await this.posts.remove(post);
    return { message: "게시글이 삭제되었습니다." };
  }

  private assertOwner(post: Post, userId: number) {
    if (post.author.id !== userId) throw new ForbiddenException("본인이 작성한 게시글만 수정하거나 삭제할 수 있습니다.");
  }
}
