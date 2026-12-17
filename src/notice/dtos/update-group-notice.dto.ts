import { CoreOutput } from '@/common/dtos/output.dto';
import { Field, InputType, ObjectType, PartialType } from '@nestjs/graphql';
import { CreateGroupNoticeInput } from './create-group-notice.dto';

@InputType()
export class UpdateGroupNoticeInput extends PartialType(
  CreateGroupNoticeInput,
) {
  @Field(() => Number)
  noticeId: number;
}

@ObjectType()
export class UpdateGroupNoticeOutput extends CoreOutput {}
