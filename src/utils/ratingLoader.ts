import * as XLSX from 'xlsx';
import { normalizeParentheses } from './normalizeText';

/**
 * 信用评级数据接口
 */
export interface CreditRating {
  主体名称: string;
  华鑫评级: string;
}

/**
 * 信用评级数据缓存
 */
let ratingCache: Map<string, string> | null = null;

/**
 * 加载信用评级数据
 * @returns Promise<Map<string, string>> - 主体名称到评级的映射
 */
export async function loadCreditRatingData(): Promise<Map<string, string>> {
  if (ratingCache) {
    return ratingCache;
  }

  try {
    const response = await fetch('/application-letter/rating.xlsx');
    const arrayBuffer = await response.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];

    // 转换为JSON格式
    const jsonData: CreditRating[] = XLSX.utils.sheet_to_json(worksheet);

    // 名称和评级统一使用英文括号，去除首尾空格。
    const ratingMap = new Map<string, string>();

    jsonData.forEach(item => {
      if (item.主体名称 && item.华鑫评级) {
        const name = normalizeParentheses(item.主体名称.trim());
        const rating = normalizeParentheses(item.华鑫评级.trim());
        ratingMap.set(name, rating);
      }
    });

    ratingCache = ratingMap;
    console.log(`已加载 ${ratingMap.size} 条信用评级数据`);
    return ratingMap;
  } catch (error) {
    console.error('加载信用评级数据失败:', error);
    return new Map();
  }
}

/**
 * 根据主体名称查找信用评级
 * @param name 主体名称或担保人名称
 * @param ratingData 信用评级数据映射
 * @returns 找到的评级，未找到返回空字符串
 */
export function findCreditRating(name: string, ratingData: Map<string, string>): string {
  if (!name || !ratingData) {
    return '';
  }

  const trimmedName = normalizeParentheses(name.trim());

  // 精确匹配
  if (ratingData.has(trimmedName)) {
    return normalizeParentheses(ratingData.get(trimmedName) || '');
  }

  // 尝试去除可能的空格后匹配
  const nameWithoutSpaces = trimmedName.replace(/\s+/g, '');
  for (const [key, value] of ratingData.entries()) {
    const keyWithoutSpaces = normalizeParentheses(key).replace(/\s+/g, '');
    if (keyWithoutSpaces === nameWithoutSpaces) {
      return normalizeParentheses(value);
    }
  }

  // 如果还是找不到，返回空字符串
  console.warn(`未找到主体 "${trimmedName}" 的信用评级`);
  return '';
}

/**
 * 清除信用评级缓存（用于数据更新）
 */
export function clearRatingCache(): void {
  ratingCache = null;
}
