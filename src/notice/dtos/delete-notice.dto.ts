import { CoreOutput } from '@/common/dtos/output.dto';
import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';

@InputType()
export class DeleteNoticeInput {
  @Field(() => Int)
  noticeId: number;
}

@ObjectType()
export class DeleteNoticeOutput extends CoreOutput {}
