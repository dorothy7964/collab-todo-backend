import { registerEnumType } from '@nestjs/graphql';

export enum NoticeType {
  SYSTEM = 'SYSTEM',
  TODO = 'TODO',
  GROUP = 'GROUP',
  COMMENT = 'COMMENT',
}

// registerEnumType은 TypeScript에서 선언한 Enum을 GraphQL 스키마에서도 사용할 수 있도록 등록하는 함수
registerEnumType(NoticeType, {
  name: 'NoticeType',
  description: '시스템 공지 타입',
  valuesMap: {
    SYSTEM: { description: '시스템 알림' },
    TODO: { description: '할 일 관련 알림' },
    GROUP: { description: '그룹 관련 알림' },
    COMMENT: { description: '댓글 관련 알림' },
  },
});
