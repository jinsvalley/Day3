import { Module, OnModuleInit } from "@nestjs/common";
import { InjectRepository, TypeOrmModule } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Department } from "./department.entity";
import { DepartmentsController } from "./departments.controller";

@Module({
  imports: [TypeOrmModule.forFeature([Department])],
  controllers: [DepartmentsController],
})
export class DepartmentsModule implements OnModuleInit {
  constructor(@InjectRepository(Department) private readonly departments: Repository<Department>) {}

  async onModuleInit() {
    const samples = [
      { name: "컴퓨터공학과", description: "소프트웨어와 인공지능으로 더 나은 내일을 설계합니다.", icon: "⌘", students: "286" },
      { name: "디지털미디어학과", description: "기술과 콘텐츠를 연결하는 창의적인 디지털 경험을 만듭니다.", icon: "◉", students: "214" },
      { name: "정보보안학과", description: "안전한 디지털 세상을 위한 보안 전문가를 키웁니다.", icon: "⬡", students: "178" },
      { name: "데이터사이언스학과", description: "데이터에서 의미를 발견하고 세상의 질문에 답합니다.", icon: "◌", students: "193" },
      { name: "스마트융합학과", description: "다양한 기술을 융합해 새로운 가치를 만들어갑니다.", icon: "✳", students: "162" },
      { name: "AI소프트웨어학과", description: "인공지능과 소프트웨어의 미래를 함께 탐구합니다.", icon: "✦", students: "245" },
    ];
    for (const sample of samples) {
      if (!(await this.departments.exist({ where: { name: sample.name } }))) {
        await this.departments.save(this.departments.create(sample));
      }
    }
  }
}
