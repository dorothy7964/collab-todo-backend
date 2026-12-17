import { CoreOutput } from '@/common/dtos/output.dto';
import {
  Field,
  InputType,
  Int,
  ObjectType,
  PartialType,
} from '@nestjs/graphql';
import { Notice } from '../entities/notice.entity';

@InputType()
export class GetNoticeInput {
  @Field(() => Int, { nullable: true })
  noticeId?: number;
}

@ObjectType()
export class GetNoticeOutput extends PartialType(CoreOutput) {
  @Field(() => Notice, { nullable: true })
  notice?: Notice;
}
