import { CoreOutput } from '@/common/dtos/output.dto';
import {
  Field,
  InputType,
  Int,
  ObjectType,
  PartialType,
} from '@nestjs/graphql';
import { NoticeType } from '../enums/notice-type.enum';
import { Notice } from '../entities/notice.entity';

@InputType()
export class GetNoticesInput {
  @Field(() => NoticeType)
  type: NoticeType;

  @Field(() => Int, { nullable: true })
  groupId?: number;
}

@ObjectType()
export class GetoticesOutput extends PartialType(CoreOutput) {
  @Field(() => [Notice], { nullable: true })
  notices?: Notice[];
}
