import React from 'react';
import { Tag } from 'antd';
import { DossierItemStatus, TransactionStatus } from '@/types';

interface StatusBadgeProps {
  status: DossierItemStatus | TransactionStatus | 'paid' | 'partial' | 'unpaid';
}

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string }
> = {
  not_created: { label: 'Chưa tạo', color: 'default' },
  draft: { label: 'Bản nháp', color: 'gold' },
  confirmed: { label: 'Đã xác nhận', color: 'processing' },
  attached: { label: 'Đã đính kèm chứng từ gốc', color: 'success' },
  not_applicable: { label: 'Không áp dụng', color: 'default' },
  completed: { label: 'Hoàn tất', color: 'success' },
  cancelled: { label: 'Đã hủy', color: 'error' },
  paid: { label: 'Đã thanh toán đủ', color: 'success' },
  partial: { label: 'Thanh toán một phần', color: 'warning' },
  unpaid: { label: 'Chưa thanh toán', color: 'error' },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const cfg = STATUS_CONFIG[status] || { label: status, color: 'default' };
  return (
    <Tag color={cfg.color} className="m-0 font-medium rounded-md px-2.5 py-0.5 text-xs">
      {cfg.label}
    </Tag>
  );
};
