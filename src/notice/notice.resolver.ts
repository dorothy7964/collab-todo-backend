import { AuthUser } from '@/auth/auth-user.decorator';
import { Role } from '@/auth/role.decorator';
import { User } from '@/user/entities/user.entity';
import { Args, Int, Mutation, Resolver, Subscription } from '@nestjs/graphql';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-system-notice.dto';
import { Notice } from './entities/notice.entity';
import { NoticeService } from './notice.service';
import { Inject } from '@nestjs/common';
import { PUB_SUB } from '@/common/pubsub.constants';
import { PubSub } from 'graphql-subscriptions';
import {
  CreateGroupNoticeInput,
  CreateGroupNoticeOutput,
} from './dtos/create-group-notice.dto';
import { GroupNoticeCreatedSubscription } from './dtos/sub-group-create-notice.dto';

@Resolver(() => Notice)
export class NoticeResolver {
  constructor(
    private readonly noticeService: NoticeService,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  /* 새 공지 실시간 수신 이벤트 구독 */
  @Subscription(() => Notice)
  systemNoticeCreated() {
    return this.pubSub.asyncIterableIterator('systemNoticeCreated');
  }

  /* 그룹 공지사항 이벤트 구독 */
  @Subscription(() => GroupNoticeCreatedSubscription, {
    filter: (
      payload: { groupNoticeCreated: GroupNoticeCreatedSubscription },
      variables: { groupId: number },
    ) => {
      return payload.groupNoticeCreated.groupId === variables.groupId;
    },
    resolve: (payload: {
      groupNoticeCreated: GroupNoticeCreatedSubscription;
    }) => {
      return payload.groupNoticeCreated;
    },
  })
  groupNoticeCreated(@Args('groupId', { type: () => Int }) groupId: number) {
    console.log('📢 [todo.resolver.ts:todoStatusUpdated groupId]', groupId);
    return this.pubSub.asyncIterableIterator('groupNoticeCreated');
  }

  // 시스템 알림 생성
  @Role(['ADMIN'])
  @Mutation(() => CreateSystemNoticeOutput)
  async createSystemNotice(
    @AuthUser() authUser: User,
    @Args('input') createSystemNoticeInput: CreateSystemNoticeInput,
  ): Promise<CreateSystemNoticeOutput> {
    return this.noticeService.createSystemNotice(
      authUser,
      createSystemNoticeInput,
    );
  }

  // 그룹 알림 생성
  @Role(['USER'])
  @Mutation(() => CreateGroupNoticeOutput)
  async createGroupNotice(
    @AuthUser() authUser: User,
    @Args('input') createGroupNoticeInput: CreateGroupNoticeInput,
  ): Promise<CreateGroupNoticeOutput> {
    return this.noticeService.createGroupNotice(
      authUser,
      createGroupNoticeInput,
    );
  }
}
