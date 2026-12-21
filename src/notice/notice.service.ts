import { PUB_SUB } from '@/common/pubsub.constants';
import { GroupMemberService } from '@/group-member/group-member.service';
import { GroupService } from '@/group/group.service';
import { User } from '@/user/entities/user.entity';
import { UserRole } from '@/user/enums/user-role.enum';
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
import {
  DeleteNoticeInput,
  DeleteNoticeOutput,
} from './dtos/delete-notice.dto';
import { GetNoticeInput, GetNoticeOutput } from './dtos/get-notice.dto';
import { GetNoticesInput, GetNoticesOutput } from './dtos/get-notices.dto';
import {
  UpdateGroupNoticeInput,
  UpdateGroupNoticeOutput,
} from './dtos/update-group-notice.dto';
import { Notice } from './entities/notice.entity';
import { NoticeType } from './enums/notice-type.enum';
import { NoticeConfirmation } from './entities/notice-confirmation.entity';

@Injectable()
export class NoticeService {
  constructor(
    @Inject(PUB_SUB) private readonly pubSub: PubSub,
    @InjectRepository(Notice)
    private readonly notice: Repository<Notice>,
    @InjectRepository(NoticeConfirmation)
    private readonly noticeConfirmation: Repository<NoticeConfirmation>,
    private readonly groupService: GroupService,
    private readonly groupMemberService: GroupMemberService,
  ) {}

  // 알림 목록 조회 (시스템 + 특정 그룹)
  async getNotices(
    user: User,
    getNoticesInput: GetNoticesInput,
  ): Promise<GetNoticesOutput> {
    try {
      const { groupId } = getNoticesInput;

      // 그룹 멤버 여부 확인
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

      // 시스템 알림 + 해당 그룹 알림 통합 조회
      const notices = await this.notice
        .createQueryBuilder('notice')
        .where('notice.type = :systemType', {
          systemType: NoticeType.SYSTEM,
        })
        .orWhere('notice.type = :groupType AND notice.groupId = :groupId', {
          groupType: NoticeType.GROUP,
          groupId,
        })
        .orderBy(`CASE WHEN notice.type = :systemType THEN 0 ELSE 1 END`, 'ASC')
        .addOrderBy('notice.createdAt', 'DESC')
        .setParameter('systemType', NoticeType.SYSTEM)
        .getMany();

      if (notices.length === 0 || notices === null) {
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

  // 알림 상세조회
  async getNotice(
    user: User,
    getNoticesInput: GetNoticeInput,
  ): Promise<GetNoticeOutput> {
    try {
      const { noticeId } = getNoticesInput;

      const notice = await this.notice.findOne({
        where: { id: noticeId },
      });

      if (!notice) {
        return {
          ok: false,
          error: '알림을 찾을 수 없습니다.',
        };
      }

      if (notice.type === NoticeType.GROUP) {
        // 그룹 멤버 여부 확인
        const isGroupMember = await this.groupMemberService.findGroupMember(
          notice.group.id,
          user.id,
        );

        if (!isGroupMember) {
          return {
            ok: false,
            error: '그룹 멤버만 알림 목록을 조회할 수 있습니다.',
          };
        }
      }

      return { ok: true, notice };
    } catch {
      return {
        ok: false,
        error: '알림 상세 목록을 조회할 수 없습니다.',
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

      if (owner.role !== UserRole.ADMIN) {
        return {
          ok: false,
          error: '관리자만 시스템 알림을 생성할 수 있습니다',
        };
      }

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

      // 그룹 멤버 조회
      const groupMembers =
        await this.groupMemberService.findMembersByGroupId(groupId);

      // 알림 확인 기록 생성
      const confirmations = groupMembers.map((member) =>
        this.noticeConfirmation.create({
          notice,
          user: member.user,
          isRead: false,
          isConfirmed: false,
        }),
      );

      await this.noticeConfirmation.save(confirmations);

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

  // 그룹 알림 수정
  async updateNotice(
    user: User,
    updateGroupNoticeInput: UpdateGroupNoticeInput,
  ): Promise<UpdateGroupNoticeOutput> {
    try {
      const { noticeId, title, content } = updateGroupNoticeInput;

      const notice = await this.notice.findOne({
        where: { id: noticeId },
        relations: { group: true },
      });

      if (!notice) {
        return {
          ok: false,
          error: '그룹 알림이 존재하지 않습니다.',
        };
      }

      if (notice.type === NoticeType.SYSTEM) {
        return {
          ok: false,
          error: '시스템 알림은 관리자만 수정할 수 있습니다.',
        };
      }

      // 그룹장 수정 가능
      const isOwner =
        notice.group.ownerId === user.id && notice.type === NoticeType.GROUP;
      if (!isOwner) {
        return {
          ok: false,
          error: '그룹장만 공지사항을 수정할 수 있습니다.',
        };
      }

      // 알림 수정
      notice.title = title;
      notice.content = content;

      await this.notice.save(notice);

      return { ok: true };
    } catch {
      return {
        ok: false,
        error: '그룹 공지사항을 수정할 수 없습니다.',
      };
    }
  }

  // 시스템 알림 삭제
  async deleteSystemNotice(
    deleteNoticeInput: DeleteNoticeInput,
  ): Promise<DeleteNoticeOutput> {
    try {
      const { noticeId } = deleteNoticeInput;

      const systemNotice = await this.notice.findOne({
        where: { id: noticeId },
      });

      if (!systemNotice) {
        return {
          ok: false,
          error: '해당 시스템 알림은 존재하지 않습니다.',
        };
      }

      if (systemNotice.type !== NoticeType.SYSTEM) {
        return {
          ok: false,
          error: '시스템 알림만 삭제할 수 있습니다.',
        };
      }

      // 시스템 알림 soft Delete
      await this.notice.softRemove(systemNotice);
      return {
        ok: true,
      };
    } catch {
      return {
        ok: false,
        error: '시스템 알림을 삭제할 수 없습니다.',
      };
    }
  }

  // 그룹 알림 삭제
  async deleteGroupNotice(
    authUser: User,
    deleteNoticeInput: DeleteNoticeInput,
  ): Promise<DeleteNoticeOutput> {
    try {
      const { noticeId } = deleteNoticeInput;

      const groupNotice = await this.notice.findOne({
        where: { id: noticeId },
        relations: { group: true },
      });

      if (!groupNotice) {
        return {
          ok: false,
          error: '해당 그룹 알림은 존재하지 않습니다.',
        };
      }

      if (groupNotice.type !== NoticeType.GROUP) {
        return {
          ok: false,
          error: '그룹 알림만 삭제할 수 있습니다.',
        };
      }

      // 그룹장만 삭제 가능
      const isOwner = groupNotice.group.ownerId === authUser.id;
      if (!isOwner) {
        return {
          ok: false,
          error: '그룹장만 공지사항을 삭제할 수 있습니다.',
        };
      }

      // 그룹 알림 soft Delete
      await this.notice.softRemove(groupNotice);
      return {
        ok: true,
      };
    } catch {
      return {
        ok: false,
        error: '그룹 알림을 삭제할 수 없습니다.',
      };
    }
  }
}
