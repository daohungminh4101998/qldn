import React from 'react';
import { Select, Tag } from 'antd';
import { Product } from '@/types';
import { formatNumber } from '@/utils/format';

interface ProductSelectorProps {
  products: Product[];
  value?: string;
  onChange?: (productId: string, product?: Product) => void;
  priceMode?: 'sell' | 'import';
  placeholder?: string;
  disabled?: boolean;
  size?: 'small' | 'middle' | 'large';
}

export const ProductSelector: React.FC<ProductSelectorProps> = ({
  products,
  value,
  onChange,
  priceMode = 'sell',
  placeholder = 'Tìm mã hoặc tên sản phẩm...',
  disabled = false,
  size = 'middle',
}) => {
  return (
    <Select
      showSearch
      value={value || undefined}
      placeholder={placeholder}
      disabled={disabled}
      size={size}
      className="w-full"
      optionFilterProp="label"
      filterOption={(input, option) =>
        String(option?.searchText || '')
          .toLowerCase()
          .includes(input.toLowerCase())
      }
      onChange={(id) => {
        const found = products.find((p) => p.id === id);
        onChange?.(id, found);
      }}
      options={products.map((p) => ({
        value: p.id,
        label: `${p.code} - ${p.name}`,
        searchText: `${p.code} ${p.name} ${p.brand} ${p.model} ${p.category}`,
        product: p,
      }))}
      optionRender={(ori) => {
        const p = ori.data.product as Product;
        const price = priceMode === 'sell' ? p.sellPrice : p.importPrice;
        return (
          <div className="flex items-center justify-between gap-2 py-0.5">
            <div className="min-w-0">
              <div className="font-medium text-slate-800 truncate">
                <span className="text-blue-600 font-semibold mr-1.5">{p.code}</span>
                {p.name}
              </div>
              <div className="text-xs text-slate-500">
                {p.brand} • ĐVT: {p.unit} • VAT {p.vatRate}% • BH {p.warrantyMonths}T
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-xs font-semibold text-slate-900">
                {formatNumber(price)} ₫
              </div>
              <Tag
                color={p.stockQuantity > p.minStock ? 'blue' : p.stockQuantity > 0 ? 'gold' : 'red'}
                className="m-0 text-[11px]"
              >
                Tồn: {p.stockQuantity}
              </Tag>
            </div>
          </div>
        );
      }}
    />
  );
};
