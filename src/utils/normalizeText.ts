/** 统一数据和输出中的中英文圆括号。 */
export function normalizeParentheses(value: string): string {
  return value.replace(/（/g, '(').replace(/）/g, ')');
}
