import { AuthUser } from '@/auth/auth-user.decorator';
import { Role } from '@/auth/role.decorator';
import { User } from '@/user/entities/user.entity';
import { Args, Mutation, Resolver } from '@nestjs/graphql';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-notice.dto';
import { Notice } from './entities/notice.entity';
import { NoticeService } from './notice.service';

@Resolver(() => Notice)
export class NoticeResolver {
  constructor(private readonly noticeService: NoticeService) {}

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
