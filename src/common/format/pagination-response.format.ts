import { PaginationTypeProps } from './pagination.format';
import { ApiProperty } from '@nestjs/swagger';

class PaginationResponse implements PaginationTypeProps {
  constructor(
    offset: number | null,
    limit: number | null,
    total: number | null,
    count: number | null,
  ) {
    this.offset = offset;
    this.limit = limit;
    this.total = total;
    this.count = count;
  }

  @ApiProperty({
    description: '조회 시작점(초기값 0)',
    type: Number,
    required: false,
  })
  offset: number | null;

  @ApiProperty({
    description: '페이지 크기(초기값 10)',
    type: Number,
    required: false,
  })
  limit?: number | null;

  @ApiProperty({
    description: '전체 데이터 개수',
    type: Number,
    required: false,
  })
  total?: number | null;

  @ApiProperty({
    description: '필터된 데이터 개수',
    type: Number,
    required: false,
  })
  count?: number | null;
}

export interface ApiListResponse<T> {
  data: T[];
  pagination: PaginationResponse;
}
