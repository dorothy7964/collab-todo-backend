import { PUB_SUB } from '@/common/pubsub.constants';
import { GroupService } from '@/group/group.service';
import { User } from '@/user/entities/user.entity';
import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { PubSub } from 'graphql-subscriptions';
import { Repository } from 'typeorm';
import {
  CreateGroupNoticeInput,
  CreateGroupNoticeOutput,
} from './dtos/create-group-notice.dto';
import {
  CreateSystemNoticeInput,
  CreateSystemNoticeOutput,
} from './dtos/create-system-notice.dto';
import { Notice } from './entities/notice.entity';
import { NoticeType } from './enums/notice-type.enum';
import { GetNoticesInput, GetoticesOutput } from './dtos/get-notices.dto';
import { GroupMemberService } from '@/group-member/group-member.service';

@Injectable()
export class NoticeService {
  constructor(
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
    @InjectRepository(Notice)
    private readonly notice: Repository<Notice>,
    private readonly groupService: GroupService,
    private readonly groupMemberService: GroupMemberService,
  ) {}

  // 알림 목록 조회
  async getNotices(
    user: User,
    getNoticesInput: GetNoticesInput,
  ): Promise<GetoticesOutput> {
    try {
      const { type, groupId } = getNoticesInput;

      let notices: Notice[] = [];
      switch (type) {
        case NoticeType.SYSTEM:
          notices = await this.notice.find({
            where: { type: NoticeType.SYSTEM },
            order: { createdAt: 'DESC' },
          });
          break;
        case NoticeType.GROUP:
          notices = await this.notice.find({
            where: { type: NoticeType.GROUP, group: { id: groupId } },
            order: { createdAt: 'DESC' },
          });
          break;

        default:
          break;
      }

      // 그룹 멤버 여부 확인
      if (type === NoticeType.GROUP) {
        const isGroupMember = await this.groupMemberService.findGroupMember(
          groupId,
          user.id,
        );

        if (!isGroupMember) {
          return {
            ok: false,
            error: '그룹 멤버만 알림 목록을 조회할 수 있습니다.',
          };
        }
      }

      if (notices.length === 0) {
        return {
          ok: false,
          error: '조회된 알림이 없습니다.',
        };
      }

      return { ok: true, notices };
    } catch {
      return {
        ok: false,
        error: '알림 목록을 조회할 수 없습니다.',
      };
    }
  }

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
        error: '시스템 공지사항을 만들 수 없습니다.',
      };
    }
  }

  // 그룹 알림 생성
  async createGroupNotice(
    user: User,
    createGroupNoticeInput: CreateGroupNoticeInput,
  ): Promise<CreateGroupNoticeOutput> {
    try {
      const { groupId, title, content } = createGroupNoticeInput;

      const group = await this.groupService.getGroupById(groupId);

      if (!group) {
        return {
          ok: false,
          error: '그룹 정보를 찾을 수 없습니다.',
        };
      }

      // 그룹 오너만 공지사항 가능
      const isOwner = group.ownerId === user.id;
      if (!isOwner) {
        return {
          ok: false,
          error: '그룹장만 공지사항을 만들 수 있습니다.',
        };
      }

      const newNotice = this.notice.create({
        type: NoticeType.GROUP,
        title,
        content,
      });
      newNotice.createdBy = user;
      newNotice.group = group;

      const notice = await this.notice.save(newNotice);

      // 그룹 공지 생성 이벤트 발행
      await this.pubSub.publish('groupNoticeCreated', {
        groupNoticeCreated: {
          ...notice,
          groupId: group.id,
        },
      });

      return { ok: true, noticeId: notice.id };
    } catch {
      return {
        ok: false,
        error: '그룹 공지사항을 만들 수 없습니다.',
      };
    }
  }
}
