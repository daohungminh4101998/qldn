import React, { useMemo } from 'react';
import { Button, Card, Table, Tag } from 'antd';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  FileBadge,
  FileCheck2,
  FolderKanban,
  PackageMinus,
  Plus,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Transaction } from '@/types';

export const DashboardPage: React.FC = () => {
  const { products, transactions, documents, companySettings } = useApp();
  const navigate = useNavigate();

  const metrics = useMemo(() => {
    const activeSales = transactions.filter(
      (t) => t.type === 'sale' && t.status !== 'cancelled' && t.status !== 'draft'
    );
    const activePurchases = transactions.filter(
      (t) => t.type === 'purchase' && t.status !== 'cancelled' && t.status !== 'draft'
    );

    const totalRevenue = activeSales.reduce(
      (sum, t) => sum + (t.totalAmount - t.returnDeductionAmount),
      0
    );

    const confirmedReceipts = documents.filter(
      (d) => (d.type === 'cash_receipt' || d.type === 'bank_credit_note') && d.status !== 'draft'
    );
    const totalCollected =
      confirmedReceipts.length > 0
        ? confirmedReceipts.reduce((s, d) => s + d.totalAmount, 0)
        : activeSales.reduce((s, t) => s + t.paidAmount, 0);

    const confirmedPayments = documents.filter(
      (d) => (d.type === 'cash_payment' || d.type === 'bank_debit_note') && d.status !== 'draft'
    );
    const totalSpent =
      confirmedPayments.length > 0
        ? confirmedPayments.reduce((s, d) => s + d.totalAmount, 0)
        : activePurchases.reduce((s, t) => s + t.paidAmount, 0);

    const totalReceivable = activeSales.reduce((s, t) => s + t.remainingDebt, 0);
    const totalPayable = activePurchases.reduce((s, t) => s + t.remainingDebt, 0);

    const inventoryValue = products.reduce(
      (s, p) => s + Math.max(0, p.stockQuantity) * p.importPrice,
      0
    );

    const lowStockCount = products.filter((p) => p.stockQuantity <= p.minStock).length;

    return {
      totalRevenue,
      totalCollected,
      totalSpent,
      totalReceivable,
      totalPayable,
      txCount: transactions.length,
      docCount: documents.length,
      inventoryValue,
      lowStockCount,
    };
  }, [products, transactions, documents]);

  const monthlyChartData = useMemo(() => {
    const months = ['07/2026', '08/2026', '09/2026', '10/2026', '11/2026', '12/2026'];
    const map = new Map<string, { month: string; doanhThu: number; chiMua: number; loiNhuan: number }>();
    months.forEach((m) => map.set(m, { month: `T${m.slice(0, 2)}`, doanhThu: 0, chiMua: 0, loiNhuan: 0 }));

    transactions.forEach((tx) => {
      if (tx.status === 'cancelled' || tx.status === 'draft') return;
      const key = dayjs(tx.date).format('MM/YYYY');
      if (!map.has(key)) {
        map.set(key, {
          month: `T${dayjs(tx.date).format('MM')}`,
          doanhThu: 0,
          chiMua: 0,
          loiNhuan: 0,
        });
      }
      const entry = map.get(key)!;
      if (tx.type === 'sale') {
        entry.doanhThu += Math.round((tx.totalAmount - tx.returnDeductionAmount) / 1_000_000 * 10) / 10;
        entry.loiNhuan += Math.round((tx.grossProfit / 1_000_000) * 10) / 10;
      } else {
        entry.chiMua += Math.round((tx.totalAmount / 1_000_000) * 10) / 10;
      }
    });

    return Array.from(map.values());
  }, [transactions]);

  const recentTransactions = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 6),
    [transactions]
  );

  const kpiCards = [
    {
      label: 'Tổng doanh thu bán hàng',
      value: formatCurrency(metrics.totalRevenue),
      sub: 'Đã trừ hàng trả lại & chiết khấu',
      icon: <TrendingUp size={20} className="text-blue-600" />,
      bg: 'bg-blue-50',
    },
    {
      label: 'Tổng tiền đã thu',
      value: formatCurrency(metrics.totalCollected),
      sub: 'Phiếu thu + Giấy báo Có xác nhận',
      icon: <ArrowDownLeft size={20} className="text-emerald-600" />,
      bg: 'bg-emerald-50',
    },
    {
      label: 'Tổng tiền đã chi',
      value: formatCurrency(metrics.totalSpent),
      sub: 'Phiếu chi + Giấy báo Nợ mua hàng',
      icon: <ArrowUpRight size={20} className="text-rose-600" />,
      bg: 'bg-rose-50',
    },
    {
      label: 'Công nợ phải thu còn lại',
      value: formatCurrency(metrics.totalReceivable),
      sub: `Nợ phải trả NCC: ${formatNumber(metrics.totalPayable)} ₫`,
      icon: <Wallet size={20} className="text-amber-600" />,
      bg: 'bg-amber-50',
    },
    {
      label: 'Số lượng giao dịch',
      value: `${metrics.txCount} giao dịch`,
      sub: 'Mua hàng & Bán hàng',
      icon: <FileCheck2 size={20} className="text-indigo-600" />,
      bg: 'bg-indigo-50',
    },
    {
      label: 'Số lượng chứng từ',
      value: `${metrics.docCount} chứng từ`,
      sub: 'HĐ, Hóa đơn, Kho, Thu/Chi',
      icon: <FileBadge size={20} className="text-sky-600" />,
      bg: 'bg-sky-50',
    },
    {
      label: 'Giá trị tồn kho hiện tại',
      value: formatCurrency(metrics.inventoryValue),
      sub:
        metrics.lowStockCount > 0
          ? `${metrics.lowStockCount} mặt hàng sắp chạm mức tối thiểu`
          : `${products.length} mặt hàng đang kinh doanh`,
      icon: <Boxes size={20} className="text-teal-600" />,
      bg: 'bg-teal-50',
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900 m-0">
            Tổng quan hoạt động – {companySettings.shortName}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 mb-0">
            Theo dõi nhanh doanh thu, dòng tiền thu chi, tồn kho linh kiện máy tính và bộ hồ sơ chứng từ kế toán
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button icon={<FolderKanban size={16} />} onClick={() => navigate('/management/dossiers')}>
            Hồ sơ chứng từ
          </Button>
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => navigate('/sales/orders/new')}
          >
            Tạo giao dịch bán hàng
          </Button>
        </div>
      </div>

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpiCards.map((kpi, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
              <div className="text-lg font-bold text-slate-900 mt-1 truncate">{kpi.value}</div>
              <div className="text-xs text-slate-400 mt-1 truncate">{kpi.sub}</div>
            </div>
            <div className={`w-10 h-10 rounded-xl ${kpi.bg} flex items-center justify-center shrink-0`}>
              {kpi.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Chart + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card
          title={<span className="font-semibold text-slate-800">Biểu đồ Doanh thu, Mua hàng &amp; Lợi nhuận gộp (Triệu VNĐ)</span>}
          className="lg:col-span-2 rounded-xl border-slate-200 shadow-sm"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} unit=" tr" />
                <Tooltip
                  formatter={(value: number) => [`${value.toLocaleString('vi-VN')} triệu VNĐ`]}
                />
                <Legend />
                <Bar dataKey="doanhThu" name="Doanh thu bán hàng" fill="#1677FF" radius={[6, 6, 0, 0]} barSize={28} />
                <Bar dataKey="chiMua" name="Giá trị mua hàng" fill="#94A3B8" radius={[6, 6, 0, 0]} barSize={28} />
                <Line
                  type="monotone"
                  dataKey="loiNhuan"
                  name="Lợi nhuận gộp"
                  stroke="#10B981"
                  strokeWidth={2.5}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title={<span className="font-semibold text-slate-800">Thao tác nghiệp vụ nhanh</span>}
          className="rounded-xl border-slate-200 shadow-sm"
        >
          <div className="grid grid-cols-1 gap-2.5">
            <Button
              size="large"
              type="primary"
              icon={<Plus size={16} />}
              className="justify-start h-11"
              onClick={() => navigate('/sales/orders/new')}
            >
              1. Tạo giao dịch bán hàng mới
            </Button>
            <Button
              size="large"
              icon={<ShoppingBag size={16} className="text-indigo-600" />}
              className="justify-start h-11"
              onClick={() => navigate('/purchases/orders?create=1')}
            >
              2. Tạo giao dịch mua hàng / Nhập hàng
            </Button>
            <Button
              size="large"
              icon={<Receipt size={16} className="text-blue-600" />}
              className="justify-start h-11"
              onClick={() => navigate('/sales/vat-invoices')}
            >
              3. Quản lý &amp; Nhập XML Hóa đơn GTGT
            </Button>
            <Button
              size="large"
              icon={<ArrowDownLeft size={16} className="text-emerald-600" />}
              className="justify-start h-11"
              onClick={() => navigate('/cash-bank/receipts')}
            >
              4. Lập Phiếu thu / Giấy báo Có
            </Button>
            <Button
              size="large"
              icon={<PackageMinus size={16} className="text-amber-600" />}
              className="justify-start h-11"
              onClick={() => navigate('/inventory/exports')}
            >
              5. Lập Phiếu xuất kho / Kiểm tồn kho
            </Button>
          </div>
        </Card>
      </div>

      {/* Recent Transactions */}
      <Card
        title={<span className="font-semibold text-slate-800">Giao dịch phát sinh gần đây</span>}
        extra={
          <Button type="link" onClick={() => navigate('/sales/orders')}>
            Xem tất cả giao dịch →
          </Button>
        }
        className="rounded-xl border-slate-200 shadow-sm"
        styles={{ body: { padding: 0 } }}
      >
        <Table<Transaction>
          rowKey="id"
          dataSource={recentTransactions}
          pagination={false}
          size="middle"
          scroll={{ x: 860 }}
          columns={[
            {
              title: 'Mã GD',
              dataIndex: 'code',
              width: 110,
              render: (code: string, row) => (
                <Button
                  type="link"
                  className="p-0 font-semibold"
                  onClick={() =>
                    navigate(
                      row.type === 'sale'
                        ? `/sales/orders/${row.id}`
                        : `/purchases/orders?view=${row.id}`
                    )
                  }
                >
                  {code}
                </Button>
              ),
            },
            {
              title: 'Phân loại',
              dataIndex: 'type',
              width: 105,
              render: (type: string) =>
                type === 'sale' ? (
                  <Tag color="blue">Bán hàng</Tag>
                ) : (
                  <Tag color="purple">Mua hàng</Tag>
                ),
            },
            {
              title: 'Ngày GD',
              dataIndex: 'date',
              width: 110,
              render: (d: string) => formatDate(d),
            },
            {
              title: 'Khách hàng / Nhà cung cấp',
              dataIndex: 'partnerName',
              ellipsis: true,
            },
            {
              title: 'Tổng thanh toán',
              dataIndex: 'totalAmount',
              align: 'right',
              width: 145,
              render: (v: number) => <span className="font-semibold">{formatCurrency(v)}</span>,
            },
            {
              title: 'Công nợ còn lại',
              dataIndex: 'remainingDebt',
              align: 'right',
              width: 145,
              render: (v: number) => (
                <span className={v > 0 ? 'text-amber-600 font-semibold' : 'text-slate-400'}>
                  {formatCurrency(v)}
                </span>
              ),
            },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              width: 120,
              render: (st: Transaction['status']) => <StatusBadge status={st} />,
            },
            {
              title: 'Hồ sơ',
              width: 120,
              render: (_, row) => {
                const count = documents.filter((d) => d.transactionId === row.id).length;
                return (
                  <Button
                    size="small"
                    onClick={() => navigate(`/management/dossiers?tx=${row.id}`)}
                  >
                    {count} chứng từ
                  </Button>
                );
              },
            },
          ]}
        />
      </Card>
    </div>
  );
};
