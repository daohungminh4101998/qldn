import React, { useMemo, useState } from 'react';
import { Button, Popconfirm, Space, Tooltip, message } from 'antd';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import { Copy, Edit3, Eye, FolderKanban, Trash2 } from 'lucide-react';
import { Transaction } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { DataTable } from '@/components/common/DataTable';
import { StatusBadge } from '@/components/common/StatusBadge';
import { PAYMENT_METHOD_LABELS, generateNextCode } from '@/utils/accounting';
import { formatCurrency, formatDate, generateId } from '@/utils/format';
import { exportRowsToExcel } from '@/utils/exportUtils';

interface TransactionsListPageProps {
  txType: 'sale' | 'purchase';
}

export const TransactionsListPage: React.FC<TransactionsListPageProps> = ({ txType }) => {
  const {
    transactions,
    documents,
    partners,
    templateSettings,
    upsertTransaction,
    deleteTransaction,
  } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchText, setSearchText] = useState(searchParams.get('q') || '');
  const [dateRange, setDateRange] = useState<[Dayjs | null, Dayjs | null] | null>(null);
  const [partnerFilter, setPartnerFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const isSale = txType === 'sale';

  const filtered = useMemo(() => {
    return transactions
      .filter((t) => t.type === txType)
      .filter((t) => {
        if (searchText) {
          const q = searchText.toLowerCase();
          const hit =
            t.code.toLowerCase().includes(q) ||
            t.partnerName.toLowerCase().includes(q) ||
            t.partnerTaxCode.toLowerCase().includes(q) ||
            (t.notes || '').toLowerCase().includes(q);
          if (!hit) return false;
        }
        if (partnerFilter && t.partnerId !== partnerFilter) return false;
        if (statusFilter && t.status !== statusFilter) return false;
        if (dateRange && dateRange[0] && dateRange[1]) {
          const d = dayjs(t.date);
          if (
            d.isBefore(dateRange[0].startOf('day')) ||
            d.isAfter(dateRange[1].endOf('day'))
          ) {
            return false;
          }
        }
        return true;
      });
  }, [transactions, txType, searchText, partnerFilter, statusFilter, dateRange]);

  const handleDuplicate = async (tx: Transaction) => {
    const prefix = isSale
      ? templateSettings.prefixes.salesOrder
      : templateSettings.prefixes.purchaseOrder;
    const nextCode = generateNextCode(
      prefix,
      transactions.filter((t) => t.type === txType).map((t) => t.code)
    );
    const copyTx: Transaction = {
      ...tx,
      id: generateId('tx'),
      code: nextCode,
      date: dayjs().format('YYYY-MM-DD'),
      status: 'draft',
      initialPaidAmount: 0,
      paidAmount: 0,
      returnDeductionAmount: 0,
      remainingDebt: tx.totalAmount,
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const saved = await upsertTransaction(copyTx);
    message.success(`Đã sao chép sang bản nháp ${saved.code}`);
  };

  const partnerOptions = useMemo(
    () =>
      partners
        .filter((p) => p.type === (isSale ? 'customer' : 'supplier') || p.type === 'both')
        .map((p) => ({ value: p.id, label: `${p.code} - ${p.name}` })),
    [partners, isSale]
  );

  return (
    <DataTable<Transaction>
      title={isSale ? 'Quản lý Giao dịch Bán hàng' : 'Quản lý Giao dịch Mua hàng'}
      subtitle={
        isSale
          ? 'Nhập giao dịch bán hàng 01 lần để tái sử dụng xuyên suốt Hợp đồng, Phiếu xuất kho, Biên bản giao nhận, Hóa đơn GTGT và Thu tiền'
          : 'Theo dõi đơn nhập máy tính & linh kiện từ nhà cung cấp, liên kết Phiếu nhập kho, Hóa đơn đầu vào và Thanh toán'
      }
      dataSource={filtered}
      rowKey="id"
      searchText={searchText}
      onSearchChange={setSearchText}
      dateRange={dateRange}
      onDateRangeChange={setDateRange}
      partnerFilter={partnerFilter}
      onPartnerFilterChange={setPartnerFilter}
      partnerOptions={partnerOptions}
      partnerPlaceholder={isSale ? 'Lọc theo khách hàng' : 'Lọc theo nhà cung cấp'}
      statusFilter={statusFilter}
      onStatusFilterChange={setStatusFilter}
      statusOptions={[
        { value: 'draft', label: 'Bản nháp' },
        { value: 'confirmed', label: 'Đã xác nhận (Còn công nợ)' },
        { value: 'completed', label: 'Hoàn tất' },
      ]}
      onResetFilters={() => {
        setSearchText('');
        setDateRange(null);
        setPartnerFilter('');
        setStatusFilter('');
      }}
      createLabel={isSale ? 'Tạo giao dịch bán hàng' : 'Tạo giao dịch mua hàng'}
      onCreate={() =>
        navigate(isSale ? '/sales/orders/new' : '/purchases/orders/new')
      }
      onExportExcel={() =>
        exportRowsToExcel(
          filtered.map((t) => ({
            'Mã GD': t.code,
            'Ngày GD': formatDate(t.date),
            'Đối tác': t.partnerName,
            MST: t.partnerTaxCode,
            'Tiền trước thuế': t.amountBeforeTax,
            'Thuế GTGT': t.totalVat,
            'Tổng thanh toán': t.totalAmount,
            'Đã thanh toán': t.paidAmount,
            'Còn nợ': t.remainingDebt,
            ...(isSale ? { 'Lợi nhuận gộp': t.grossProfit } : {}),
            'Phương thức TT': PAYMENT_METHOD_LABELS[t.paymentMethod],
          })),
          isSale ? 'GiaoDichBanHang' : 'GiaoDichMuaHang',
          isSale ? 'Giao_Dich_Ban_Hang_TuanThanh.xlsx' : 'Giao_Dich_Mua_Hang_TuanThanh.xlsx'
        )
      }
      columns={[
        {
          title: 'Mã GD',
          dataIndex: 'code',
          width: 105,
          render: (code: string, row) => (
            <Button
              type="link"
              className="p-0 font-bold"
              onClick={() =>
                navigate(isSale ? `/sales/orders/${row.id}` : `/purchases/orders/${row.id}`)
              }
            >
              {code}
            </Button>
          ),
        },
        {
          title: 'Ngày GD',
          dataIndex: 'date',
          width: 105,
          render: (d: string) => formatDate(d),
        },
        {
          title: isSale ? 'Khách hàng' : 'Nhà cung cấp',
          render: (_, row) => (
            <div>
              <div className="font-medium text-slate-800">{row.partnerName}</div>
              <div className="text-xs text-slate-400">
                MST: {row.partnerTaxCode || '—'} • {row.items.length} mặt hàng
              </div>
            </div>
          ),
        },
        {
          title: 'Tổng thanh toán',
          dataIndex: 'totalAmount',
          width: 145,
          align: 'right',
          render: (v: number) => <span className="font-semibold">{formatCurrency(v)}</span>,
        },
        {
          title: isSale ? 'Đã thu' : 'Đã chi',
          dataIndex: 'paidAmount',
          width: 135,
          align: 'right',
          render: (v: number) => (
            <span className="text-emerald-600">{formatCurrency(v)}</span>
          ),
        },
        {
          title: 'Công nợ còn lại',
          dataIndex: 'remainingDebt',
          width: 140,
          align: 'right',
          render: (v: number) => (
            <span className={v > 0 ? 'font-semibold text-amber-600' : 'text-slate-400'}>
              {formatCurrency(v)}
            </span>
          ),
        },
        {
          title: 'Trạng thái',
          dataIndex: 'status',
          width: 115,
          render: (st: Transaction['status']) => <StatusBadge status={st} />,
        },
        {
          title: 'Hồ sơ CT',
          width: 105,
          align: 'center',
          render: (_, row) => {
            const count = documents.filter((d) => d.transactionId === row.id).length;
            return (
              <Button
                size="small"
                icon={<FolderKanban size={13} />}
                onClick={() =>
                  navigate(isSale ? `/sales/orders/${row.id}` : `/purchases/orders/${row.id}`)
                }
              >
                {count} CT
              </Button>
            );
          },
        },
        {
          title: 'Thao tác',
          width: 135,
          fixed: 'right',
          render: (_, row) => (
            <Space size={2}>
              <Tooltip title="Xem chi tiết & Tạo chứng từ">
                <Button
                  size="small"
                  type="text"
                  icon={<Eye size={15} className="text-blue-600" />}
                  onClick={() =>
                    navigate(isSale ? `/sales/orders/${row.id}` : `/purchases/orders/${row.id}`)
                  }
                />
              </Tooltip>
              <Tooltip title="Chỉnh sửa">
                <Button
                  size="small"
                  type="text"
                  icon={<Edit3 size={15} />}
                  onClick={() =>
                    navigate(
                      isSale
                        ? `/sales/orders/${row.id}/edit`
                        : `/purchases/orders/${row.id}/edit`
                    )
                  }
                />
              </Tooltip>
              <Tooltip title="Sao chép">
                <Button
                  size="small"
                  type="text"
                  icon={<Copy size={15} />}
                  onClick={() => handleDuplicate(row)}
                />
              </Tooltip>
              {row.status === 'draft' && (
                <Popconfirm
                  title="Xóa bản nháp giao dịch này?"
                  onConfirm={async () => {
                    try {
                      await deleteTransaction(row.id);
                      message.success('Đã xóa bản nháp giao dịch');
                    } catch (err) {
                      message.error(err instanceof Error ? err.message : 'Không thể xóa');
                    }
                  }}
                >
                  <Button size="small" type="text" danger icon={<Trash2 size={15} />} />
                </Popconfirm>
              )}
            </Space>
          ),
        },
      ]}
    />
  );
};
