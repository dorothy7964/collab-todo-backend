import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notice } from './entities/notice.entity';
import { User } from '@/user/entities/user.entity';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-notice.dto';
import { NoticeType } from './enums/notice-type.enum';

@Injectable()
export class NoticeService {
  constructor(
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
      const noticeExists = await this.notice.findOne({
        where: { content },
      });
      if (noticeExists) {
        return {
          ok: false,
          error: '해당 알림의 내용은 이미 있습니다',
        };
      }

      const newNotice = this.notice.create({
        type: NoticeType.SYSTEM,
        title,
        content,
      });
      newNotice.createdBy = owner;

      await this.notice.save(newNotice);

      return { ok: true, noticeId: newNotice.id };
    } catch {
      return {
        ok: false,
        error: '알림을 만들 수 없습니다.',
      };
    }
  }
}
