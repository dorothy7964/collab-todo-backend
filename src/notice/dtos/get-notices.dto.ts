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
export class GetNoticesInput {
  @Field(() => Int, { nullable: true })
  groupId?: number;
}

@ObjectType()
export class GetNoticesOutput extends PartialType(CoreOutput) {
  @Field(() => [Notice], { nullable: true })
  notices?: Notice[];
}
