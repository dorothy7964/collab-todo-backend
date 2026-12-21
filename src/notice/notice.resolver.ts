import { AuthUser } from '@/auth/auth-user.decorator';
import { Role } from '@/auth/role.decorator';
import { PUB_SUB } from '@/common/pubsub.constants';
import { User } from '@/user/entities/user.entity';
import { Inject } from '@nestjs/common';
import {
  Args,
  Int,
  Mutation,
  Query,
  Resolver,
  Subscription,
} from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import {
  CreateGroupNoticeInput,
  CreateGroupNoticeOutput,
} from './dtos/create-group-notice.dto';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-system-notice.dto';
import { GetNoticeInput, GetNoticeOutput } from './dtos/get-notice.dto';
import { GetNoticesInput, GetNoticesOutput } from './dtos/get-notices.dto';
import { GroupNoticeCreatedSubscription } from './dtos/sub-group-create-notice.dto';
import { Notice } from './entities/notice.entity';
import { NoticeService } from './notice.service';
import {
  UpdateGroupNoticeInput,
  UpdateGroupNoticeOutput,
} from './dtos/update-group-notice.dto';
import {
  DeleteNoticeInput,
  DeleteNoticeOutput,
} from './dtos/delete-notice.dto';

@Resolver(() => Notice)
export class NoticeResolver {
  constructor(
    private readonly noticeService: NoticeService,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  // 알림 목록 조회 (시스템 + 특정 그룹)
  @Role(['USER'])
  @Query(() => GetNoticesOutput)
  async getNotices(
    @AuthUser() authUser: User,
    @Args('input') getNoticesInput: GetNoticesInput,
  ): Promise<GetNoticesOutput> {
    return this.noticeService.getNotices(authUser, getNoticesInput);
  }

  // 알림 상세조회
  @Role(['USER'])
  @Query(() => GetNoticeOutput)
  async getNotice(
    @AuthUser() authUser: User,
    @Args('input') getNoticeInput: GetNoticeInput,
  ): Promise<GetNoticeOutput> {
    return this.noticeService.getNotice(authUser, getNoticeInput);
  }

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
    console.log('📢 [notice.resolver.ts:48]', groupId);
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

  // 그룹 알림 수정
  @Role(['USER'])
  @Mutation(() => UpdateGroupNoticeOutput)
  async updateNotice(
    @AuthUser() authUser: User,
    @Args('input') updateGroupNoticeInput: UpdateGroupNoticeInput,
  ): Promise<UpdateGroupNoticeOutput> {
    return this.noticeService.updateNotice(authUser, updateGroupNoticeInput);
  }

  // 시스템 알림 삭제
  @Role(['ADMIN'])
  @Mutation(() => DeleteNoticeOutput)
  async deleteSystemNotice(
    @Args('input') deleteNoticeInput: DeleteNoticeInput,
  ): Promise<DeleteNoticeOutput> {
    return this.noticeService.deleteSystemNotice(deleteNoticeInput);
  }

  // 그룹 알림 삭제
  @Role(['USER'])
  @Mutation(() => DeleteNoticeOutput)
  async deleteGroupNotice(
    @AuthUser() authUser: User,
    @Args('input') deleteNoticeInput: DeleteNoticeInput,
  ): Promise<DeleteNoticeOutput> {
    return this.noticeService.deleteGroupNotice(authUser, deleteNoticeInput);
  }
}
