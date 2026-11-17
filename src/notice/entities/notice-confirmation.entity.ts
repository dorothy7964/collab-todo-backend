import { CoreEntity } from '@/common/entities/core.entity';
import { Field, InputType, ObjectType } from '@nestjs/graphql';
import { Entity, ManyToOne, Unique } from 'typeorm';
import { User } from '../../user/entities/user.entity';
import { Notice } from './notice.entity';

@InputType('NoticeConfirmationInputType', { isAbstract: true })
@ObjectType()
@Entity()
@Unique(['notice', 'user'])
export class NoticeConfirmation extends CoreEntity {
  @Field(() => Notice)
  @ManyToOne(() => Notice, (notice) => notice.confirmations, {
    onDelete: 'CASCADE',
  })
  notice: Notice;

  @Field(() => User)
  @ManyToOne(() => User)
  user: User;
}
