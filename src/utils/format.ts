import dayjs from 'dayjs';

export function formatCurrency(value: number | undefined | null, suffix = 'VNĐ'): string {
  const num = Number(value || 0);
  const formatted = Math.round(num).toLocaleString('vi-VN');
  return suffix ? `${formatted} ${suffix}` : formatted;
}

export function formatNumber(value: number | undefined | null): string {
  const num = Number(value || 0);
  return Math.round(num).toLocaleString('vi-VN');
}

export function formatDate(dateStr?: string | null): string {
  if (!dateStr) return '—';
  const parsed = dayjs(dateStr);
  return parsed.isValid() ? parsed.format('DD/MM/YYYY') : dateStr;
}

export function formatVietnameseDateLong(dateStr?: string | null): string {
  const parsed = dateStr ? dayjs(dateStr) : dayjs();
  if (!parsed.isValid()) return '';
  return `Ngày ${parsed.format('DD')} tháng ${parsed.format('MM')} năm ${parsed.format('YYYY')}`;
}

const DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function readThreeDigits(num: number, showZeroHundred: boolean): string {
  const hundred = Math.floor(num / 100);
  const ten = Math.floor((num % 100) / 10);
  const unit = num % 10;
  const parts: string[] = [];

  if (hundred > 0 || showZeroHundred) {
    parts.push(`${DIGITS[hundred]} trăm`);
  }

  if (ten > 1) {
    parts.push(`${DIGITS[ten]} mươi`);
    if (unit === 1) {
      parts.push('mốt');
    } else if (unit === 4) {
      parts.push('tư');
    } else if (unit === 5) {
      parts.push('lăm');
    } else if (unit > 0) {
      parts.push(DIGITS[unit]);
    }
  } else if (ten === 1) {
    parts.push('mười');
    if (unit === 5) {
      parts.push('lăm');
    } else if (unit > 0) {
      parts.push(DIGITS[unit]);
    }
  } else if (ten === 0 && unit > 0) {
    if (hundred > 0 || showZeroHundred) {
      parts.push('lẻ');
    }
    parts.push(DIGITS[unit]);
  }

  return parts.join(' ');
}

export function numberToVietnameseWords(amount: number | undefined | null): string {
  const raw = Math.round(Number(amount || 0));
  if (raw === 0) return 'Không đồng';

  const isNegative = raw < 0;
  let remaining = Math.abs(raw);

  const units = ['', 'nghìn', 'triệu', 'tỷ', 'nghìn tỷ', 'triệu tỷ'];
  const groups: number[] = [];

  while (remaining > 0) {
    groups.push(remaining % 1000);
    remaining = Math.floor(remaining / 1000);
  }

  const parts: string[] = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    const groupVal = groups[i];
    if (groupVal === 0) continue;
    const showZeroHundred = i < groups.length - 1;
    const groupText = readThreeDigits(groupVal, showZeroHundred);
    const unitLabel = units[i] || '';
    parts.push(unitLabel ? `${groupText} ${unitLabel}` : groupText);
  }

  let sentence = parts.join(' ').replace(/\s+/g, ' ').trim();
  if (isNegative) {
    sentence = `Âm ${sentence}`;
  } else {
    sentence = sentence.charAt(0).toUpperCase() + sentence.slice(1);
  }

  return `${sentence} đồng chẵn.`;
}

export function generateId(prefix = 'id'): string {
  const rand = Math.random().toString(36).substring(2, 8);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}
