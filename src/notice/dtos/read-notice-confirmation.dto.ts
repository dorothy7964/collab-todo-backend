import { CoreOutput } from '@/common/dtos/output.dto';
import {
  Field,
  InputType,
  Int,
  ObjectType,
  PartialType,
} from '@nestjs/graphql';

@InputType()
export class ReadNoticeConfirmationInput {
  @Field(() => Int)
  noticeId: number;
}

@ObjectType()
export class ReadNoticeConfirmationOutput extends PartialType(CoreOutput) {}
