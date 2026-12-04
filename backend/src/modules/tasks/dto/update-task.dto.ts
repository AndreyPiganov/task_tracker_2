import { IsBoolean, ValidateIf } from 'class-validator';
import { IsTaskTitle } from '../../../common/validation/task-title.decorator';

export class UpdateTaskDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsTaskTitle()
  title?: string;

  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean({ message: 'Укажите, выполнена ли задача.' })
  completed?: boolean;
}
