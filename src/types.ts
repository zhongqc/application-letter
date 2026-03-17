/**
 * 债券数据接口
 */
export interface BondData {
  主体名称: string;
  债券代码: string;
  债券简称: string;
  申购金额: string;
  期限: string;
  有无担保?: string;
}

/**
 * 解析结果接口
 */
export interface ParsedResult {
  id: string;
  original: BondData;
  generated: string;
}

/**
 * Excel行数据
 */
export type ExcelRowData = Record<string, string | number | boolean>;
