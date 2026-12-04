import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { UpdateTaskDto } from './dto/update-task.dto';
import { TasksRepository } from './tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasks: TasksRepository) {}

  list() {
    return this.tasks.findAll();
  }

  create(title: string) {
    return this.tasks.create(title);
  }

  async update(id: string, data: UpdateTaskDto) {
    if (data.title === undefined && data.completed === undefined) {
      throw new BadRequestException('Передайте название или состояние задачи.');
    }

    const task = await this.tasks.update(id, data);
    if (!task) {
      throw new NotFoundException('Задача не найдена.');
    }

    return task;
  }

  async delete(id: string) {
    if (!(await this.tasks.delete(id))) {
      throw new NotFoundException('Задача не найдена.');
    }
  }
}
