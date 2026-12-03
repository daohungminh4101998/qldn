import React from 'react';
import { Button, DatePicker, Input, Select, Table } from 'antd';
import type { TableProps } from 'antd';
import { Dayjs } from 'dayjs';
import { Download, FileSpreadsheet, Plus, RotateCcw, Search } from 'lucide-react';

const { RangePicker } = DatePicker;

export interface FilterOption {
  label: string;
  value: string;
}

interface DataTableProps<T extends object> {
  title?: string;
  subtitle?: string;
  dataSource: T[];
  columns: TableProps<T>['columns'];
  rowKey: string | ((record: T) => string);
  loading?: boolean;

  // Search & Filters
  searchText?: string;
  onSearchChange?: (val: string) => void;
  searchPlaceholder?: string;

  dateRange?: [Dayjs | null, Dayjs | null] | null;
  onDateRangeChange?: (dates: [Dayjs | null, Dayjs | null] | null) => void;

  partnerFilter?: string;
  onPartnerFilterChange?: (val: string) => void;
  partnerOptions?: FilterOption[];
  partnerPlaceholder?: string;

  statusFilter?: string;
  onStatusFilterChange?: (val: string) => void;
  statusOptions?: FilterOption[];

  extraFilters?: React.ReactNode;
  onResetFilters?: () => void;

  // Actions
  createLabel?: string;
  onCreate?: () => void;
  onExportExcel?: () => void;
  onExportPdf?: () => void;
  extraHeaderActions?: React.ReactNode;
}

export function DataTable<T extends object>({
  title,
  subtitle,
  dataSource,
  columns,
  rowKey,
  loading = false,
  searchText,
  onSearchChange,
  searchPlaceholder = 'Tìm theo mã, tên, ghi chú...',
  dateRange,
  onDateRangeChange,
  partnerFilter,
  onPartnerFilterChange,
  partnerOptions,
  partnerPlaceholder = 'Lọc theo khách hàng / đối tác',
  statusFilter,
  onStatusFilterChange,
  statusOptions,
  extraFilters,
  onResetFilters,
  createLabel,
  onCreate,
  onExportExcel,
  onExportPdf,
  extraHeaderActions,
}: DataTableProps<T>) {
  return (
    <div className="space-y-4">
      {(title || onCreate || onExportExcel || onExportPdf || extraHeaderActions) && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            {title && <h1 className="text-xl font-bold text-slate-900 m-0">{title}</h1>}
            {subtitle && <p className="text-sm text-slate-500 mt-0.5 mb-0">{subtitle}</p>}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {extraHeaderActions}
            {onExportExcel && (
              <Button
                icon={<FileSpreadsheet size={16} className="text-emerald-600" />}
                onClick={onExportExcel}
              >
                Xuất Excel
              </Button>
            )}
            {onExportPdf && (
              <Button icon={<Download size={16} />} onClick={onExportPdf}>
                Xuất PDF
              </Button>
            )}
            {onCreate && createLabel && (
              <Button type="primary" icon={<Plus size={16} />} onClick={onCreate}>
                {createLabel}
              </Button>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {(onSearchChange ||
          onDateRangeChange ||
          onPartnerFilterChange ||
          onStatusFilterChange ||
          extraFilters) && (
          <div className="p-3.5 border-b border-slate-100 bg-slate-50/60 flex flex-wrap items-center gap-2.5">
            {onSearchChange && (
              <Input
                allowClear
                value={searchText}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                prefix={<Search size={15} className="text-slate-400" />}
                className="w-full sm:w-64"
              />
            )}

            {onDateRangeChange && (
              <RangePicker
                value={dateRange}
                onChange={(vals) => onDateRangeChange(vals as [Dayjs | null, Dayjs | null] | null)}
                format="DD/MM/YYYY"
                placeholder={['Từ ngày', 'Đến ngày']}
                className="w-full sm:w-60"
              />
            )}

            {onPartnerFilterChange && partnerOptions && (
              <Select
                allowClear
                showSearch
                value={partnerFilter || undefined}
                onChange={(v) => onPartnerFilterChange(v || '')}
                placeholder={partnerPlaceholder}
                options={partnerOptions}
                optionFilterProp="label"
                className="w-full sm:w-60"
              />
            )}

            {onStatusFilterChange && statusOptions && (
              <Select
                allowClear
                value={statusFilter || undefined}
                onChange={(v) => onStatusFilterChange(v || '')}
                placeholder="Trạng thái"
                options={statusOptions}
                className="w-full sm:w-44"
              />
            )}

            {extraFilters}

            {onResetFilters && (
              <Button
                type="text"
                icon={<RotateCcw size={14} />}
                onClick={onResetFilters}
                className="text-slate-500"
              >
                Đặt lại
              </Button>
            )}
          </div>
        )}

        <Table<T>
          rowKey={rowKey}
          columns={columns}
          dataSource={dataSource}
          loading={loading}
          scroll={{ x: 900 }}
          size="middle"
          pagination={{
            defaultPageSize: 10,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '50'],
            showTotal: (total, range) => `${range[0]}-${range[1]} / ${total} bản ghi`,
          }}
        />
      </div>
    </div>
  );
}
