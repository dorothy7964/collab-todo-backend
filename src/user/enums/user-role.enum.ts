import { registerEnumType } from '@nestjs/graphql';

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
}
// registerEnumType은 TypeScript에서 선언한 Enum을 GraphQL 스키마에서도 사용할 수 있도록 등록하는 함수
registerEnumType(UserRole, {
  name: 'UserRole',
  description: '유저 타입',
  valuesMap: {
    ADMIN: { description: '관리자' },
    USER: { description: '회원' },
  },
});
