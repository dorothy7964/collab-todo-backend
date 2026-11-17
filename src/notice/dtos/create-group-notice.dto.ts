import { CoreOutput } from '@/common/dtos/output.dto';
import {
  Field,
  InputType,
  Int,
  ObjectType,
  PartialType,
  PickType,
} from '@nestjs/graphql';
import { Notice } from '../entities/notice.entity';
import { NoticeType } from '../enums/notice-type.enum';

@InputType()
export class CreateGroupNoticeInput extends PickType(Notice, [
  'title',
  'content',
]) {
  @Field(() => Int)
  groupId: number;

  @Field(() => NoticeType, { nullable: true })
  type?: NoticeType;
}

@ObjectType()
export class CreateGroupNoticeOutput extends PartialType(CoreOutput) {
  @Field(() => Int, { nullable: true })
  noticeId?: number;
}
