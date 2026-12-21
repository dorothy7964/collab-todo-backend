import { CoreEntity } from '@/common/entities/core.entity';
import { GroupMember } from '@/group-member/entities/group-member.entity';
import { Group } from '@/group/entities/group.entity';
import { Todo } from '@/todo/entities/todo.entity';
import { InternalServerErrorException } from '@nestjs/common';
import { Field, InputType, ObjectType } from '@nestjs/graphql';
import * as bcrypt from 'bcrypt';
import { IsEnum, IsString } from 'class-validator';
import { BeforeInsert, BeforeUpdate, Column, Entity, OneToMany } from 'typeorm';
import { UserRole } from '../enums/user-role.enum';
import { PersonalCategory } from '@/personal-category/entities/personal-category.entity';
import { NoticeConfirmation } from '@/notice/entities/notice-confirmation.entity';

@InputType('UserInputType', { isAbstract: true })
@ObjectType()
@Entity()
export class User extends CoreEntity {
  @Column({ unique: true })
  @Field(() => String)
  @IsString()
  email: string;

  @Column()
  @Field(() => String)
  @IsString()
  password: string;

  @Column({ type: 'enum', enum: UserRole })
  @Field(() => UserRole)
  @IsEnum(UserRole)
  role: UserRole;

  @Column({ unique: true })
  @Field(() => String)
  @IsString()
  nickname: string;

  @Column({ default: 'default-profile.png' })
  @Field(() => String)
  @IsString()
  profileImage: string;

  @OneToMany(() => Group, (group) => group.owner)
  // User는 여러 개의 Group을 소유할 수 있다.
  // 각 Group은 한 명의 소유자(Owner)를 가진다.
  ownedGroups: Group[];

  @OneToMany(() => GroupMember, (member) => member.user)
  groupMembers: GroupMember[];

  // 담당한 Todo 목록
  @OneToMany(() => Todo, (todo) => todo.assignee)
  assignedTodos: Todo[];

  // 사용자의 개인 카테고리 목록
  @OneToMany(
    () => PersonalCategory,
    (personalCategory) => personalCategory.user,
  )
  personalCategories: PersonalCategory[];

  // 사용자의 알림 확인 기록 목록
  @OneToMany(() => NoticeConfirmation, (confirmation) => confirmation.user)
  noticeConfirmations: NoticeConfirmation[];

  @BeforeInsert()
  @BeforeUpdate()
  async hashPassword(): Promise<void> {
    try {
      this.password = await bcrypt.hash(this.password, 10);
      console.log('📢 [user.entity.ts:60]', this.password);
    } catch (e: unknown) {
      console.log('📢 [user.entity.ts][hashPassword]', e);
      throw new InternalServerErrorException(); // throw 한 건 service파일 내부에서 catch 할 것이다.
    }
  }

  async checkPassword(aPassword: string): Promise<boolean> {
    try {
      const ok = await bcrypt.compare(aPassword, this.password);
      return ok;
    } catch (e) {
      console.log('📢 [user.entity.ts][checkPassword]', e);
      throw new InternalServerErrorException();
    }
  }
}
