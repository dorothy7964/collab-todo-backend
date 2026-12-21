import { CoreEntity } from '@/common/entities/core.entity';
import { Field, InputType, Int, ObjectType } from '@nestjs/graphql';
import {
  Column,
  DeleteDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Group } from '../../group/entities/group.entity';
import { User } from '../../user/entities/user.entity';
import { NoticeType } from '../enums/notice-type.enum';
import { NoticeConfirmation } from './notice-confirmation.entity';

@InputType('NoticeInputType', { isAbstract: true })
@ObjectType()
@Entity()
export class Notice extends CoreEntity {
  @Field({ description: '공지사항 제목' })
  @Column()
  title: string;

  @Field({ description: '공지사항 상세 내용' })
  @Column('text')
  content: string;

  @Field(() => NoticeType, {
    description: '공지사항 유형',
  })
  @Column({
    type: 'enum',
    enum: NoticeType,
    default: NoticeType.SYSTEM,
  })
  type: NoticeType;

  @Field(() => Group, { description: '공지사항이 등록된 그룹' })
  @ManyToOne(() => Group)
  group: Group;

  @Field(() => User, { description: '공지사항을 작성한 사용자' })
  @ManyToOne(() => User)
  createdBy: User;

  @Field(() => [NoticeConfirmation])
  @OneToMany(() => NoticeConfirmation, (confirmation) => confirmation.notice)
  confirmations: NoticeConfirmation[];

  @Field(() => Int, { description: '공지사항을 확인한 사용자 수' })
  confirmationCount: number;

  // 삭제일
  @DeleteDateColumn({ nullable: true }) deletedAt?: Date;
}
