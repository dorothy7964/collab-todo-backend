import { GroupModule } from '@/group/group.module';
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Notice } from './entities/notice.entity';
import { NoticeResolver } from './notice.resolver';
import { NoticeService } from './notice.service';
import { GroupMemberModule } from '@/group-member/group-member.module';
import { NoticeConfirmation } from './entities/notice-confirmation.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Notice, NoticeConfirmation]),
    GroupModule,
    GroupMemberModule,
  ],
  providers: [NoticeService, NoticeResolver],
})
export class NoticeModule {}
