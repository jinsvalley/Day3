import { Controller, Get, Inject } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { Department } from "./department.entity";

@Controller("departments")
export class DepartmentsController {
  constructor(@InjectRepository(Department) private readonly departments: Repository<Department>) {}

  @Get()
  list() {
    return this.departments.find({ order: { id: "ASC" } });
  }
}
