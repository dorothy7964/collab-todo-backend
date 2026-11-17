import { AuthUser } from '@/auth/auth-user.decorator';
import { Role } from '@/auth/role.decorator';
import { User } from '@/user/entities/user.entity';
import { Args, Mutation, Resolver, Subscription } from '@nestjs/graphql';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-notice.dto';
import { Notice } from './entities/notice.entity';
import { NoticeService } from './notice.service';
import { Inject } from '@nestjs/common';
import { PUB_SUB } from '@/common/pubsub.constants';
import { PubSub } from 'graphql-subscriptions';

@Resolver(() => Notice)
export class NoticeResolver {
  constructor(
    private readonly noticeService: NoticeService,
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
  ) {}

  // 새 공지 실시간 수신
  @Subscription(() => Notice)
  systemNoticeCreated() {
    return this.pubSub.asyncIterableIterator('systemNoticeCreated');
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
}
