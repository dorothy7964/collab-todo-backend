import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Notice } from '../entities/notice.entity';

@ObjectType()
export class GroupNoticeCreatedSubscription extends Notice {
  @Field(() => Int)
  groupId: number;
}
