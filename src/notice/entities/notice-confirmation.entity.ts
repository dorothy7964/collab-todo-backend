import { CoreEntity } from '@/common/entities/core.entity';
import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Column, Entity, ManyToOne, Unique } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Notice } from './notice.entity';

@InputType('NoticeConfirmationInputType', { isAbstract: true })
@ObjectType()
@Entity()
@Unique(['notice', 'user']) // @Unique : 데이터 중복을 방지하는 제약조건
export class NoticeConfirmation extends CoreEntity {
  @Field(() => Notice)
  @ManyToOne(() => Notice, (notice) => notice.confirmations, {
    onDelete: 'CASCADE',
  })
  notice: Notice;

  @Field(() => User)
  @ManyToOne(() => User)
  user: User;

  @Field({ description: '알림 읽음 여부', defaultValue: false })
  @Column({ default: false })
  isRead: boolean;

  @Field(() => Date, {
    nullable: true,
    description: '알림 읽음 처리 시간',
  })
  @Column({ nullable: true })
  readAt?: Date;

  @Field({ description: '알림 확인 여부', defaultValue: false })
  @Column({ default: false })
  isConfirmed: boolean;

  @Field(() => Date, {
    nullable: true,
    description: '알림 확인 시간',
  })
  @Column({ nullable: true })
  confirmedAt?: Date;
}
