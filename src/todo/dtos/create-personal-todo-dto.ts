import { CoreOutput } from '@/common/dtos/output.dto';
import {
  Field,
  InputType,
  Int,
  ObjectType,
  PartialType,
  PickType,
} from '@nestjs/graphql';

import { Todo } from '../entities/todo.entity';

@InputType()
export class CreatePersonalTodoInput extends PickType(Todo, [
  'title',
  'memo',
  'place',
  'latitude',
  'longitude',
]) {
  @Field(() => Int)
  personalCategoryId: number;
}

@ObjectType()
export class CreatePersonalTodoOutput extends PartialType(CoreOutput) {
  @Field(() => Int, { nullable: true })
  todoId?: number;
}
