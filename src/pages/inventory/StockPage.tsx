import React, { useMemo, useState } from 'react';
import { Button, Card, Modal, Select, Table, Tag } from 'antd';
import { History, PackagePlus, PackageMinus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PRODUCT_CATEGORIES, Product } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { DataTable } from '@/components/common/DataTable';
import { DOCUMENT_TYPE_LABELS } from '@/utils/accounting';
import { formatCurrency, formatDate, formatNumber } from '@/utils/format';
import { exportRowsToExcel } from '@/utils/exportUtils';

interface StockRow extends Product {
  totalImported: number;
  totalExported: number;
  stockValue: number;
}

export const StockPage: React.FC = () => {
  const { products, documents } = useApp();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [historyProduct, setHistoryProduct] = useState<Product | null>(null);

  const stockRows = useMemo<StockRow[]>(() => {
    const confirmedDocs = documents.filter((d) => d.status !== 'draft');
    return products.map((p) => {
      let totalImported = 0;
      let totalExported = 0;

      confirmedDocs.forEach((doc) => {
        if (doc.type === 'inventory_import' || doc.type === 'sales_return') {
          doc.items.forEach((it) => {
            if (it.productId === p.id) totalImported += Number(it.quantity || 0);
          });
        } else if (doc.type === 'inventory_export') {
          doc.items.forEach((it) => {
            if (it.productId === p.id) totalExported += Number(it.quantity || 0);
          });
        }
      });

      return {
        ...p,
        totalImported,
        totalExported,
        stockValue: Math.max(0, p.stockQuantity) * p.importPrice,
      };
    });
  }, [products, documents]);

  const filtered = useMemo(() => {
    return stockRows.filter((r) => {
      if (categoryFilter && r.category !== categoryFilter) return false;
      if (searchText) {
        const q = searchText.toLowerCase();
        return (
          r.code.toLowerCase().includes(q) ||
          r.name.toLowerCase().includes(q) ||
          r.brand.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [stockRows, categoryFilter, searchText]);

  const summary = useMemo(() => {
    return {
      totalSku: filtered.length,
      totalQty: filtered.reduce((s, r) => s + r.stockQuantity, 0),
      totalValue: filtered.reduce((s, r) => s + r.stockValue, 0),
      lowStock: filtered.filter((r) => r.stockQuantity <= r.minStock).length,
    };
  }, [filtered]);

  const productMovements = useMemo(() => {
    if (!historyProduct) return [];
    return documents
      .filter(
        (d) =>
          d.status !== 'draft' &&
          ['inventory_import', 'inventory_export', 'sales_return'].includes(d.type) &&
          d.items.some((i) => i.productId === historyProduct.id)
      )
      .map((d) => {
        const qty = d.items
          .filter((i) => i.productId === historyProduct.id)
          .reduce((s, i) => s + Number(i.quantity || 0), 0);
        return {
          id: d.id,
          code: d.code,
          date: d.date,
          type: d.type,
          partnerName: d.partnerName,
          direction: d.type === 'inventory_export' ? 'Xuất' : 'Nhập',
          quantity: qty,
        };
      });
  }, [historyProduct, documents]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Tổng mã hàng theo dõi</div>
          <div className="text-lg font-bold text-slate-900 mt-1">{summary.totalSku} mặt hàng</div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Tổng số lượng đơn vị tồn</div>
          <div className="text-lg font-bold text-blue-600 mt-1">
            {formatNumber(summary.totalQty)} ĐV
          </div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Tổng giá trị tồn kho (theo giá vốn)</div>
          <div className="text-lg font-bold text-emerald-600 mt-1">
            {formatCurrency(summary.totalValue)}
          </div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Cảnh báo tồn tối thiểu</div>
          <div className="text-lg font-bold text-amber-600 mt-1">
            {summary.lowStock} mặt hàng
          </div>
        </Card>
      </div>

      <DataTable<StockRow>
        title="Báo cáo Tổng hợp Tồn kho"
        subtitle="Tồn kho được kết chuyển tự động và duy nhất 1 lần từ Phiếu nhập kho, Phiếu xuất kho và Hàng bán trả lại đã xác nhận"
        dataSource={filtered}
        rowKey="id"
        searchText={searchText}
        onSearchChange={setSearchText}
        extraFilters={
          <Select
            allowClear
            placeholder="Danh mục hàng hóa"
            value={categoryFilter || undefined}
            onChange={(v) => setCategoryFilter(v || '')}
            options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))}
            className="w-full sm:w-52"
          />
        }
        extraHeaderActions={
          <>
            <Button icon={<PackagePlus size={15} />} onClick={() => navigate('/inventory/imports')}>
              Phiếu nhập kho
            </Button>
            <Button icon={<PackageMinus size={15} />} onClick={() => navigate('/inventory/exports')}>
              Phiếu xuất kho
            </Button>
          </>
        }
        onExportExcel={() =>
          exportRowsToExcel(
            filtered.map((r) => ({
              'Mã SP': r.code,
              'Tên hàng hóa': r.name,
              'Danh mục': r.category,
              ĐVT: r.unit,
              'Tồn đầu kỳ': r.initialStock,
              'Nhập trong kỳ': r.totalImported,
              'Xuất trong kỳ': r.totalExported,
              'Tồn cuối kỳ': r.stockQuantity,
              'Đơn giá vốn': r.importPrice,
              'Giá trị tồn kho': r.stockValue,
            })),
            'BaoCaoTonKho',
            'Bao_Cao_Ton_Kho_TuanThanh.xlsx'
          )
        }
        columns={[
          {
            title: 'Mã SP',
            dataIndex: 'code',
            width: 90,
            render: (c: string) => <span className="font-semibold text-blue-600">{c}</span>,
          },
          {
            title: 'Tên hàng hóa',
            dataIndex: 'name',
          },
          {
            title: 'Danh mục',
            dataIndex: 'category',
            width: 140,
          },
          {
            title: 'ĐVT',
            dataIndex: 'unit',
            width: 70,
            align: 'center',
          },
          {
            title: 'Tồn đầu',
            dataIndex: 'initialStock',
            width: 85,
            align: 'right',
          },
          {
            title: 'Tổng nhập',
            dataIndex: 'totalImported',
            width: 95,
            align: 'right',
            render: (v: number) => <span className="text-emerald-600">+{v}</span>,
          },
          {
            title: 'Tổng xuất',
            dataIndex: 'totalExported',
            width: 95,
            align: 'right',
            render: (v: number) => <span className="text-rose-600">-{v}</span>,
          },
          {
            title: 'Tồn hiện tại',
            dataIndex: 'stockQuantity',
            width: 105,
            align: 'center',
            render: (qty: number, r) => (
              <Tag color={qty <= 0 ? 'red' : qty <= r.minStock ? 'gold' : 'green'} className="font-bold">
                {qty}
              </Tag>
            ),
          },
          {
            title: 'Đơn giá vốn',
            dataIndex: 'importPrice',
            width: 120,
            align: 'right',
            render: (v: number) => formatNumber(v),
          },
          {
            title: 'Giá trị tồn kho',
            dataIndex: 'stockValue',
            width: 150,
            align: 'right',
            render: (v: number) => <span className="font-semibold">{formatCurrency(v)}</span>,
          },
          {
            title: 'Thẻ kho',
            width: 95,
            align: 'center',
            render: (_, r) => (
              <Button
                size="small"
                icon={<History size={14} />}
                onClick={() => setHistoryProduct(r)}
              >
                Thẻ kho
              </Button>
            ),
          },
        ]}
      />

      <Modal
        open={Boolean(historyProduct)}
        onCancel={() => setHistoryProduct(null)}
        footer={null}
        width={720}
        title={historyProduct ? `Thẻ kho chi tiết: ${historyProduct.code} – ${historyProduct.name}` : ''}
      >
        {historyProduct && (
          <div className="space-y-3">
            <div className="bg-slate-50 p-3 rounded-lg flex justify-between text-sm">
              <span>Tồn đầu kỳ: <strong>{historyProduct.initialStock}</strong></span>
              <span>Tồn hiện tại: <strong className="text-blue-600">{historyProduct.stockQuantity} {historyProduct.unit}</strong></span>
            </div>
            <Table
              rowKey="id"
              size="small"
              pagination={false}
              dataSource={productMovements}
              locale={{ emptyText: 'Chưa phát sinh phiếu nhập / xuất kho trong kỳ' }}
              columns={[
                { title: 'Số CT', dataIndex: 'code', width: 100 },
                { title: 'Ngày', dataIndex: 'date', width: 105, render: (d: string) => formatDate(d) },
                {
                  title: 'Loại chứng từ',
                  dataIndex: 'type',
                  render: (t: keyof typeof DOCUMENT_TYPE_LABELS) => DOCUMENT_TYPE_LABELS[t],
                },
                { title: 'Đối tác', dataIndex: 'partnerName', ellipsis: true },
                {
                  title: 'Biến động',
                  width: 100,
                  align: 'right',
                  render: (_, m) => (
                    <Tag color={m.direction === 'Nhập' ? 'green' : 'volcano'}>
                      {m.direction === 'Nhập' ? `+${m.quantity}` : `-${m.quantity}`}
                    </Tag>
                  ),
                },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};
