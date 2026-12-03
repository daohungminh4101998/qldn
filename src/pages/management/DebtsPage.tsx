import React, { useMemo, useState } from 'react';
import { Button, Card, Input, Space, Table, Tabs } from 'antd';
import { ArrowDownLeft, ArrowUpRight, FileSpreadsheet, Landmark, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { DocumentType, Transaction } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { StatusBadge } from '@/components/common/StatusBadge';
import { DocumentForm } from '@/components/common/DocumentForm';
import { formatCurrency, formatDate } from '@/utils/format';
import { exportRowsToExcel } from '@/utils/exportUtils';

export const DebtsPage: React.FC = () => {
  const { transactions } = useApp();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [quickVoucher, setQuickVoucher] = useState<{
    txId: string;
    docType: DocumentType;
  } | null>(null);

  const receivableTxs = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'sale' && t.status !== 'cancelled' && t.status !== 'draft')
        .filter(
          (t) =>
            !search ||
            t.code.toLowerCase().includes(search.toLowerCase()) ||
            t.partnerName.toLowerCase().includes(search.toLowerCase())
        ),
    [transactions, search]
  );

  const payableTxs = useMemo(
    () =>
      transactions
        .filter((t) => t.type === 'purchase' && t.status !== 'cancelled' && t.status !== 'draft')
        .filter(
          (t) =>
            !search ||
            t.code.toLowerCase().includes(search.toLowerCase()) ||
            t.partnerName.toLowerCase().includes(search.toLowerCase())
        ),
    [transactions, search]
  );

  const totalReceivable = receivableTxs.reduce((s, t) => s + t.remainingDebt, 0);
  const totalPayable = payableTxs.reduce((s, t) => s + t.remainingDebt, 0);

  const renderDebtTable = (rows: Transaction[], isSale: boolean) => (
    <Table<Transaction>
      rowKey="id"
      dataSource={rows}
      size="middle"
      scroll={{ x: 960 }}
      columns={[
        {
          title: 'Mã GD',
          dataIndex: 'code',
          width: 105,
          render: (code: string, r) => (
            <Button
              type="link"
              className="p-0 font-semibold"
              onClick={() =>
                navigate(isSale ? `/sales/orders/${r.id}` : `/purchases/orders?view=${r.id}`)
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
          dataIndex: 'partnerName',
        },
        {
          title: 'Giá trị giao dịch',
          dataIndex: 'totalAmount',
          width: 145,
          align: 'right',
          render: (v: number) => formatCurrency(v),
        },
        {
          title: 'Giảm trừ / Trả hàng',
          dataIndex: 'returnDeductionAmount',
          width: 135,
          align: 'right',
          render: (v: number) => (v > 0 ? `- ${formatCurrency(v)}` : '—'),
        },
        {
          title: isSale ? 'Đã thu' : 'Đã chi',
          dataIndex: 'paidAmount',
          width: 145,
          align: 'right',
          render: (v: number) => (
            <span className="text-emerald-600 font-medium">{formatCurrency(v)}</span>
          ),
        },
        {
          title: 'Công nợ còn lại',
          dataIndex: 'remainingDebt',
          width: 150,
          align: 'right',
          render: (v: number) => (
            <span className={v > 0 ? 'font-bold text-amber-600' : 'text-slate-400'}>
              {formatCurrency(v)}
            </span>
          ),
        },
        {
          title: 'Trạng thái TT',
          width: 145,
          render: (_, r) => (
            <StatusBadge
              status={
                r.remainingDebt <= 0 ? 'paid' : r.paidAmount > 0 ? 'partial' : 'unpaid'
              }
            />
          ),
        },
        {
          title: 'Thu / Chi nhanh',
          width: 190,
          render: (_, r) =>
            r.remainingDebt > 0 ? (
              <Space size={4}>
                <Button
                  size="small"
                  type="primary"
                  ghost
                  icon={isSale ? <ArrowDownLeft size={13} /> : <ArrowUpRight size={13} />}
                  onClick={() =>
                    setQuickVoucher({
                      txId: r.id,
                      docType: isSale ? 'cash_receipt' : 'cash_payment',
                    })
                  }
                >
                  {isSale ? 'Phiếu thu' : 'Phiếu chi'}
                </Button>
                <Button
                  size="small"
                  icon={<Landmark size={13} />}
                  onClick={() =>
                    setQuickVoucher({
                      txId: r.id,
                      docType: isSale ? 'bank_credit_note' : 'bank_debit_note',
                    })
                  }
                >
                  {isSale ? 'Báo Có' : 'Báo Nợ'}
                </Button>
              </Space>
            ) : (
              <span className="text-xs text-slate-400">Đã tất toán</span>
            ),
        },
      ]}
    />
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 m-0">Quản lý &amp; Đối chiếu Công nợ</h1>
          <p className="text-sm text-slate-500 mt-0.5 mb-0">
            Theo dõi công nợ phải thu khách hàng và công nợ phải trả nhà cung cấp theo từng giao dịch
          </p>
        </div>
        <Button
          icon={<FileSpreadsheet size={16} className="text-emerald-600" />}
          onClick={() =>
            exportRowsToExcel(
              [...receivableTxs, ...payableTxs].map((t) => ({
                'Mã GD': t.code,
                Loại: t.type === 'sale' ? 'Phải thu KH' : 'Phải trả NCC',
                Ngày: formatDate(t.date),
                'Đối tác': t.partnerName,
                'Tổng giá trị': t.totalAmount,
                'Đã thanh toán': t.paidAmount,
                'Giảm trừ': t.returnDeductionAmount,
                'Còn nợ': t.remainingDebt,
              })),
              'SoCongNo',
              'Bao_Cao_Cong_No_TuanThanh.xlsx'
            )
          }
        >
          Xuất Excel Công nợ
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Tổng công nợ phải thu Khách hàng (TK 131)</div>
          <div className="text-xl font-bold text-amber-600 mt-1">
            {formatCurrency(totalReceivable)}
          </div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Tổng công nợ phải trả Nhà cung cấp (TK 331)</div>
          <div className="text-xl font-bold text-rose-600 mt-1">
            {formatCurrency(totalPayable)}
          </div>
        </Card>
      </div>

      <Card className="rounded-xl border-slate-200 shadow-sm">
        <div className="mb-3">
          <Input
            allowClear
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            prefix={<Search size={15} className="text-slate-400" />}
            placeholder="Tìm theo mã giao dịch hoặc tên đối tác..."
            className="max-w-sm"
          />
        </div>
        <Tabs
          items={[
            {
              key: 'receivable',
              label: `Công nợ phải thu khách hàng (${receivableTxs.filter((x) => x.remainingDebt > 0).length} đơn còn nợ)`,
              children: renderDebtTable(receivableTxs, true),
            },
            {
              key: 'payable',
              label: `Công nợ phải trả nhà cung cấp (${payableTxs.filter((x) => x.remainingDebt > 0).length} đơn còn nợ)`,
              children: renderDebtTable(payableTxs, false),
            },
          ]}
        />
      </Card>

      {quickVoucher && (
        <DocumentForm
          open={Boolean(quickVoucher)}
          docType={quickVoucher.docType}
          initialTransactionId={quickVoucher.txId}
          onClose={() => setQuickVoucher(null)}
        />
      )}
    </div>
  );
};
