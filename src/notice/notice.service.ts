import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notice } from './entities/notice.entity';
import { User } from '@/user/entities/user.entity';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-notice.dto';
import { NoticeType } from './enums/notice-type.enum';
import { PUB_SUB } from '@/common/pubsub.constants';
import { PubSub } from 'graphql-subscriptions';

@Injectable()
export class NoticeService {
  constructor(
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
    @InjectRepository(Notice)
    private readonly notice: Repository<Notice>,
  ) {}

  // 시스템 알림 생성
  async createSystemNotice(
    owner: User,
    createSystemNoticeInput: CreateSystemNoticeInput,
  ): Promise<CreateSystemNoticeOutput> {
    try {
      const { title, content } = createSystemNoticeInput;

      const newNotice = this.notice.create({
        type: NoticeType.SYSTEM,
        title,
        content,
      });
      newNotice.createdBy = owner;

      const notice = await this.notice.save(newNotice);

      // 시스템 공지 생성 이벤트 발행
      await this.pubSub.publish('systemNoticeCreated', {
        systemNoticeCreated: notice,
      });

      return { ok: true, noticeId: notice.id };
    } catch {
      return {
        ok: false,
        error: '알림을 만들 수 없습니다.',
      };
    }
  }
}
