import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from "typeorm";
import { Post } from "../posts/post.entity";

@Entity("departments")
export class Department {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 80 })
  name: string;

  @Column({ length: 300 })
  description: string;

  @Column({ length: 8, default: "✦" })
  icon: string;

  @Column({ length: 20, default: "120" })
  students: string;

  @OneToMany(() => Post, (post) => post.department)
  posts: Post[];
}
