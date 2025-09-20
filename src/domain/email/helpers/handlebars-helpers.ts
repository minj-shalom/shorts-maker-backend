export const handlebarsHelpers = {
  length: (array: any[]) => (Array.isArray(array) ? array.length : 0),
  gt: (a: number, b: number) => a > b,
  gte: (a: number, b: number) => a >= b,
  lt: (a: number, b: number) => a < b,
  lte: (a: number, b: number) => a <= b,
  ne: (a: any, b: any) => a != b,
  bne: (a: boolean, b: boolean) => a != b,
  eq: (a: any, b: any) => a == b,
};
