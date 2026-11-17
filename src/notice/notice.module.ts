import { GroupModule } from '@/group/group.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notice } from './entities/notice.entity';
import { NoticeResolver } from './notice.resolver';
import { NoticeService } from './notice.service';
import { GroupMemberModule } from '@/group-member/group-member.module';

@Module({
  imports: [TypeOrmModule.forFeature([Notice]), GroupModule, GroupMemberModule],
  providers: [NoticeService, NoticeResolver],
})
export class NoticeModule {}
