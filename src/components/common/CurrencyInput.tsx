import React from 'react';
import { InputNumber } from 'antd';

interface CurrencyInputProps {
  value?: number;
  onChange?: (value: number) => void;
  placeholder?: string;
  disabled?: boolean;
  min?: number;
  max?: number;
  showSuffix?: boolean;
  size?: 'small' | 'middle' | 'large';
  className?: string;
}

export const CurrencyInput: React.FC<CurrencyInputProps> = ({
  value,
  onChange,
  placeholder = '0',
  disabled = false,
  min = 0,
  max,
  showSuffix = true,
  size = 'middle',
  className = 'w-full',
}) => {
  return (
    <InputNumber<number>
      value={value}
      min={min}
      max={max}
      size={size}
      disabled={disabled}
      placeholder={placeholder}
      className={className}
      addonAfter={showSuffix ? 'VNĐ' : undefined}
      formatter={(val) => {
        if (val === undefined || val === null) return '';
        return `${val}`.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
      }}
      parser={(val) => {
        if (!val) return 0;
        const cleaned = val.replace(/\./g, '').replace(/[^\d-]/g, '');
        const parsed = Number(cleaned);
        return Number.isNaN(parsed) ? 0 : parsed;
      }}
      onChange={(val) => onChange?.(Number(val || 0))}
    />
  );
};
