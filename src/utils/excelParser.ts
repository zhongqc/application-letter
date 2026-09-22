import * as XLSX from 'xlsx';
import type { BondData, ParsedResult } from '../types';
import { findCreditRating } from './ratingLoader';
import { normalizeParentheses } from './normalizeText';

/**
 * 必需的列名
 */
const REQUIRED_COLUMNS = [
  '主体名称',
  '债券代码',
  '债券简称',
  '期限'
];

/**
 * 解析Excel文件
 * @param file Excel文件
 * @param ratingData 信用评级数据映射
 * @returns 解析后的结果数组
 */
export async function parseExcelFile(file: File, ratingData: Map<string, string>): Promise<ParsedResult[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) {
          reject(new Error('文件读取失败'));
          return;
        }

        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];

        // 转换为JSON格式
        const jsonData = XLSX.utils.sheet_to_json<unknown[]>(worksheet, { header: 1 });

        if (jsonData.length < 2) {
          reject(new Error('Excel文件为空或格式错误'));
          return;
        }

        // 第一行是表头
        const headers = jsonData[0] as string[];

        // 验证必需的列
        const missingColumns = REQUIRED_COLUMNS.filter(col => !headers.includes(col));
        if (missingColumns.length > 0) {
          reject(new Error(`缺少必需的列: ${missingColumns.join(', ')}`));
          return;
        }

        // 获取列索引
        const columnIndices = {
          主体名称: headers.indexOf('主体名称'),
          债券代码: headers.indexOf('债券代码'),
          债券简称: headers.indexOf('债券简称'),
          申购金额: headers.indexOf('申购金额'),
          期限: headers.indexOf('期限'),
          有无担保: headers.indexOf('有无担保')
        };

        // 解析每一行数据
        const results: ParsedResult[] = [];

        for (let i = 1; i < jsonData.length; i++) {
          const row = jsonData[i].map(cell =>
            typeof cell === 'string' ? normalizeParentheses(cell) : cell
          );

          // 跳过空行
          if (row.every(cell => cell === undefined || cell === null || cell === '')) {
            continue;
          }

          const bondData: BondData = {
            主体名称: String(row[columnIndices.主体名称] || ''),
            债券代码: String(row[columnIndices.债券代码] || ''),
            债券简称: String(row[columnIndices.债券简称] || ''),
            申购金额: String(row[columnIndices.申购金额] || ''),
            期限: String(row[columnIndices.期限] || ''),
            有无担保: columnIndices.有无担保 >= 0 ? String(row[columnIndices.有无担保] || '') : undefined
          };

          // 生成文本
          const generated = generateText(bondData, ratingData);

          results.push({
            id: `row-${i}`,
            original: bondData,
            generated
          });
        }

        resolve(results);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = () => {
      reject(new Error('文件读取失败'));
    };

    reader.readAsBinaryString(file);
  });
}

/**
 * 生成文本描述
 * @param data 债券数据
 * @param ratingData 信用评级数据映射
 * @returns 生成的文本
 */
export function generateText(data: BondData, ratingData: Map<string, string>): string {
  const amount = data.申购金额?.trim() || '不超15%';
  const entityRating = findCreditRating(data.主体名称, ratingData);

  // 检查是否有担保人：有无担保字段为0表示无担保，其他值表示担保人名称
  const guarantorName = data.有无担保?.trim();
  const hasGuarantor = guarantorName && guarantorName !== '0';

  if (hasGuarantor) {
    // 主体和担保人的评级分别查询并展示。
    const guarantorRating = findCreditRating(guarantorName, ratingData);
    const rating = guarantorRating || ''; // 如果找不到评级，使用空字符串
    // 有担保人的模板，有无担保字段的值就是担保人名称
    return normalizeParentheses(`主体:${data.主体名称}${entityRating}，担保人${guarantorName}${rating}，债券名称${data.债券简称}，申购金额${amount}，期限为${data.期限}年期，已通过部门评级认定。`);
  } else {
    // 无担保人，查找主体名称的信用评级
    const rating = entityRating || ''; // 如果找不到评级，使用空字符串
    // 无担保人的模板
    return normalizeParentheses(`主体:${data.主体名称}${rating}，债券名称${data.债券简称}，申购金额${amount}，期限为${data.期限}年期，已通过部门评级认定。`);
  }
}

/**
 * 复制文本到剪贴板
 * @param text 要复制的文本
 * @returns Promise
 */
export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // 降级方案：使用传统方法
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    try {
      document.execCommand('copy');
    } catch {
      throw new Error('复制失败');
    }
    document.body.removeChild(textArea);
  }
}
