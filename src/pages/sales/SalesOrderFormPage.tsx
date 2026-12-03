import React, { useEffect, useState } from 'react';
import {
  Button,
  Card,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Select,
  Space,
  Table,
  Tag,
  message,
} from 'antd';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { ArrowLeft, CheckCircle2, Plus, Save, Trash2 } from 'lucide-react';
import { PaymentMethod, Transaction, TransactionItem, TransactionStatus } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { CustomerSelector } from '@/components/common/CustomerSelector';
import { ProductSelector } from '@/components/common/ProductSelector';
import { CurrencyInput } from '@/components/common/CurrencyInput';
import {
  PAYMENT_METHOD_LABELS,
  calculateTransactionTotals,
  generateNextCode,
} from '@/utils/accounting';
import { formatCurrency, formatNumber, generateId } from '@/utils/format';

interface TransactionFormPageProps {
  txType?: 'sale' | 'purchase';
}

export const SalesOrderFormPage: React.FC<TransactionFormPageProps> = ({ txType = 'sale' }) => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { products, transactions, templateSettings, upsertTransaction } = useApp();
  const [form] = Form.useForm();

  const isSale = txType === 'sale';
  const editingTx = id ? transactions.find((t) => t.id === id) : undefined;

  const [items, setItems] = useState<TransactionItem[]>([]);
  const [paidAmount, setPaidAmount] = useState<number>(0);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingTx) {
      setItems(editingTx.items);
      setPaidAmount(editingTx.paidAmount);
      form.setFieldsValue({
        code: editingTx.code,
        date: dayjs(editingTx.date),
        deliveryDate: editingTx.deliveryDate ? dayjs(editingTx.deliveryDate) : undefined,
        partnerId: editingTx.partnerId,
        partnerName: editingTx.partnerName,
        partnerTaxCode: editingTx.partnerTaxCode,
        partnerAddress: editingTx.partnerAddress,
        partnerPhone: editingTx.partnerPhone,
        partnerContact: editingTx.partnerContact,
        paymentMethod: editingTx.paymentMethod,
        notes: editingTx.notes,
      });
      return;
    }

    const prefix = isSale
      ? templateSettings.prefixes.salesOrder
      : templateSettings.prefixes.purchaseOrder;
    const nextCode = generateNextCode(
      prefix,
      transactions.filter((t) => t.type === txType).map((t) => t.code)
    );

    form.setFieldsValue({
      code: nextCode,
      date: dayjs(),
      deliveryDate: dayjs(),
      paymentMethod: 'bank_transfer' as PaymentMethod,
    });

    setItems([
      {
        id: generateId('titem'),
        productId: '',
        productCode: '',
        productName: '',
        unit: 'Chiếc',
        quantity: 1,
        unitPrice: 0,
        costPrice: 0,
        discountPercent: 0,
        discountAmount: 0,
        vatRate: 10,
        warrantyMonths: 12,
      },
    ]);
    setPaidAmount(0);
  }, [editingTx, isSale, txType, templateSettings.prefixes, transactions, form]);

  const addLine = () => {
    setItems((prev) => [
      ...prev,
      {
        id: generateId('titem'),
        productId: '',
        productCode: '',
        productName: '',
        unit: 'Chiếc',
        quantity: 1,
        unitPrice: 0,
        costPrice: 0,
        discountPercent: 0,
        discountAmount: 0,
        vatRate: 10,
        warrantyMonths: 12,
      },
    ]);
  };

  const updateLine = (lineId: string, patch: Partial<TransactionItem>) => {
    setItems((prev) => prev.map((it) => (it.id === lineId ? { ...it, ...patch } : it)));
  };

  const calculated = calculateTransactionTotals(
    items,
    paidAmount,
    editingTx?.returnDeductionAmount || 0
  );

  const handleSubmit = async (status: TransactionStatus) => {
    try {
      const vals = await form.validateFields();
      const validItems = calculated.items.filter((i) => i.productId || i.productName.trim());
      if (validItems.length === 0) {
        message.warning('Vui lòng chọn ít nhất 01 sản phẩm trong danh sách hàng hóa!');
        return;
      }

      setSaving(true);
      const recalc = calculateTransactionTotals(
        validItems,
        paidAmount,
        editingTx?.returnDeductionAmount || 0
      );

      const finalStatus: TransactionStatus =
        status === 'confirmed' && recalc.remainingDebt === 0 && paidAmount > 0
          ? 'completed'
          : status;

      const payload: Transaction = {
        id: editingTx?.id || generateId('tx'),
        code: vals.code.trim(),
        type: txType,
        date: dayjs(vals.date).format('YYYY-MM-DD'),
        deliveryDate: vals.deliveryDate ? dayjs(vals.deliveryDate).format('YYYY-MM-DD') : undefined,
        partnerId: vals.partnerId,
        partnerName: vals.partnerName,
        partnerTaxCode: vals.partnerTaxCode || '',
        partnerAddress: vals.partnerAddress || '',
        partnerPhone: vals.partnerPhone || '',
        partnerContact: vals.partnerContact || '',
        items: recalc.items,
        subtotal: recalc.subtotal,
        totalDiscount: recalc.totalDiscount,
        amountBeforeTax: recalc.amountBeforeTax,
        totalVat: recalc.totalVat,
        totalAmount: recalc.totalAmount,
        amountInWords: recalc.amountInWords,
        paymentMethod: vals.paymentMethod,
        initialPaidAmount: paidAmount,
        paidAmount,
        returnDeductionAmount: editingTx?.returnDeductionAmount || 0,
        remainingDebt: recalc.remainingDebt,
        totalCost: recalc.totalCost,
        grossProfit: isSale ? recalc.grossProfit : 0,
        status: finalStatus,
        notApplicableDocTypes: editingTx?.notApplicableDocTypes || [],
        notes: vals.notes || '',
        isSample: editingTx?.isSample ?? false,
        createdAt: editingTx?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      const saved = await upsertTransaction(payload);
      message.success(
        isSale
          ? `Đã lưu giao dịch bán hàng ${saved.code}! Hãy chọn tạo nhanh các chứng từ kế toán liên quan.`
          : `Đã lưu giao dịch mua hàng ${saved.code}!`
      );
      navigate(isSale ? `/sales/orders/${saved.id}` : `/purchases/orders/${saved.id}`);
    } catch {
      // validation error
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            icon={<ArrowLeft size={16} />}
            onClick={() => navigate(isSale ? '/sales/orders' : '/purchases/orders')}
          />
          <div>
            <h1 className="text-xl font-bold text-slate-900 m-0">
              {editingTx
                ? `Chỉnh sửa giao dịch ${editingTx.code}`
                : isSale
                ? 'Tạo Giao dịch Bán hàng mới'
                : 'Tạo Giao dịch Mua hàng mới'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5 mb-0">
              Chỉ cần nhập thông tin giao dịch 01 lần — hệ thống sẽ tự động điền sang Hợp đồng, Phiếu kho, Hóa đơn GTGT và Thu/Chi
            </p>
          </div>
        </div>

        <Space wrap>
          {(!editingTx || editingTx.status === 'draft') && (
            <Button
              icon={<Save size={15} />}
              loading={saving}
              onClick={() => handleSubmit('draft')}
            >
              Lưu bản nháp
            </Button>
          )}
          <Button
            type="primary"
            icon={<CheckCircle2 size={15} />}
            loading={saving}
            onClick={() => handleSubmit('confirmed')}
          >
            {editingTx ? 'Cập nhật giao dịch' : 'Lưu & Mở bộ chứng từ liên kết'}
          </Button>
        </Space>
      </div>

      <Form form={form} layout="vertical" className="space-y-4">
        <Card
          title={<span className="font-semibold">1. Thông tin chung &amp; {isSale ? 'Khách hàng' : 'Nhà cung cấp'}</span>}
          className="rounded-xl border-slate-200 shadow-sm"
        >
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <Form.Item
              name="code"
              label="Mã giao dịch"
              rules={[{ required: true, message: 'Nhập mã giao dịch' }]}
            >
              <Input className="font-bold text-blue-700" />
            </Form.Item>
            <Form.Item
              name="date"
              label="Ngày giao dịch"
              rules={[{ required: true, message: 'Chọn ngày giao dịch' }]}
            >
              <DatePicker format="DD/MM/YYYY" className="w-full" />
            </Form.Item>
            <Form.Item name="deliveryDate" label="Ngày giao / nhận hàng">
              <DatePicker format="DD/MM/YYYY" className="w-full" />
            </Form.Item>
            <Form.Item name="paymentMethod" label="Phương thức thanh toán">
              <Select
                options={Object.entries(PAYMENT_METHOD_LABELS).map(([value, label]) => ({
                  value,
                  label,
                }))}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item
              name="partnerId"
              label={isSale ? 'Chọn Khách hàng' : 'Chọn Nhà cung cấp'}
              rules={[{ required: true, message: 'Vui lòng chọn đối tác' }]}
            >
              <CustomerSelector
                partnerType={isSale ? 'customer' : 'supplier'}
                onChange={(_id, p) => {
                  if (p) {
                    form.setFieldsValue({
                      partnerName: p.name,
                      partnerTaxCode: p.taxCode,
                      partnerAddress: p.address,
                      partnerPhone: p.phone,
                      partnerContact: p.contactPerson,
                    });
                  }
                }}
              />
            </Form.Item>
            <Form.Item
              name="partnerName"
              label="Tên đơn vị trên chứng từ"
              rules={[{ required: true, message: 'Nhập tên đơn vị' }]}
            >
              <Input placeholder="Tự động điền khi chọn đối tác..." />
            </Form.Item>
            <Form.Item name="partnerTaxCode" label="Mã số thuế">
              <Input placeholder="Mã số thuế" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="partnerAddress" label="Địa chỉ xuất hóa đơn / giao hàng" className="sm:col-span-2 mb-0">
              <Input placeholder="Địa chỉ..." />
            </Form.Item>
            <Form.Item name="partnerContact" label="Người liên hệ / nhận hàng" className="mb-0">
              <Input placeholder="Họ tên người nhận..." />
            </Form.Item>
          </div>
        </Card>

        <Card
          title={<span className="font-semibold">2. Danh sách sản phẩm &amp; Linh kiện</span>}
          extra={
            <Button type="dashed" icon={<Plus size={15} />} onClick={addLine}>
              Thêm dòng sản phẩm
            </Button>
          }
          className="rounded-xl border-slate-200 shadow-sm"
          styles={{ body: { padding: 0 } }}
        >
          <Table<TransactionItem>
            rowKey="id"
            dataSource={calculated.items}
            pagination={false}
            size="middle"
            scroll={{ x: 1080 }}
            columns={[
              {
                title: '#',
                width: 44,
                align: 'center',
                render: (_, __, idx) => idx + 1,
              },
              {
                title: 'Chọn sản phẩm (Tự động điền giá & thuế)',
                width: 310,
                render: (_, row) => (
                  <div className="space-y-1">
                    <ProductSelector
                      size="small"
                      products={products}
                      value={row.productId}
                      priceMode={isSale ? 'sell' : 'import'}
                      onChange={(pid, prod) => {
                        if (prod) {
                          updateLine(row.id, {
                            productId: pid,
                            productCode: prod.code,
                            productName: prod.name,
                            unit: prod.unit,
                            unitPrice: isSale ? prod.sellPrice : prod.importPrice,
                            costPrice: prod.importPrice,
                            vatRate: prod.vatRate,
                            warrantyMonths: prod.warrantyMonths,
                            serialNumber: prod.serialNumber || '',
                          });
                        }
                      }}
                    />
                    {row.serialNumber !== undefined && (
                      <Input
                        size="small"
                        value={row.serialNumber}
                        placeholder="Serial Number (tùy chọn)"
                        onChange={(e) => updateLine(row.id, { serialNumber: e.target.value })}
                      />
                    )}
                  </div>
                ),
              },
              {
                title: 'ĐVT',
                width: 74,
                align: 'center',
                render: (_, row) => (
                  <Input
                    size="small"
                    value={row.unit}
                    onChange={(e) => updateLine(row.id, { unit: e.target.value })}
                  />
                ),
              },
              {
                title: 'Số lượng',
                width: 90,
                render: (_, row) => (
                  <InputNumber
                    size="small"
                    min={1}
                    value={row.quantity}
                    onChange={(v) => updateLine(row.id, { quantity: Number(v || 1) })}
                    className="w-full"
                  />
                ),
              },
              {
                title: isSale ? 'Đơn giá bán' : 'Đơn giá nhập',
                width: 155,
                render: (_, row) => (
                  <CurrencyInput
                    size="small"
                    showSuffix={false}
                    value={row.unitPrice}
                    onChange={(val) =>
                      updateLine(row.id, {
                        unitPrice: val,
                        ...(isSale ? {} : { costPrice: val }),
                      })
                    }
                  />
                ),
              },
              {
                title: 'CK (%)',
                width: 82,
                render: (_, row) => (
                  <InputNumber
                    size="small"
                    min={0}
                    max={100}
                    value={row.discountPercent}
                    onChange={(v) =>
                      updateLine(row.id, { discountPercent: Number(v || 0), discountAmount: 0 })
                    }
                    className="w-full"
                  />
                ),
              },
              {
                title: 'Tiền CK',
                width: 120,
                render: (_, row) => (
                  <CurrencyInput
                    size="small"
                    showSuffix={false}
                    value={row.discountAmount}
                    onChange={(val) =>
                      updateLine(row.id, { discountPercent: 0, discountAmount: val })
                    }
                  />
                ),
              },
              {
                title: 'GTGT',
                width: 82,
                render: (_, row) => (
                  <Select
                    size="small"
                    value={row.vatRate}
                    onChange={(v) => updateLine(row.id, { vatRate: v })}
                    options={[
                      { value: 0, label: '0%' },
                      { value: 5, label: '5%' },
                      { value: 8, label: '8%' },
                      { value: 10, label: '10%' },
                    ]}
                    className="w-full"
                  />
                ),
              },
              {
                title: 'Thành tiền (chưa thuế)',
                width: 140,
                align: 'right',
                render: (_, row) => (
                  <span className="font-semibold text-slate-900">
                    {formatNumber(row.quantity * row.unitPrice - row.discountAmount)}
                  </span>
                ),
              },
              {
                title: '',
                width: 46,
                render: (_, row) => (
                  <Button
                    type="text"
                    danger
                    size="small"
                    icon={<Trash2 size={14} />}
                    disabled={items.length <= 1}
                    onClick={() => setItems((prev) => prev.filter((x) => x.id !== row.id))}
                  />
                ),
              },
            ]}
          />
        </Card>

        {/* Ghi chú + Bảng tính tổng tự động */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Card
            title={<span className="font-semibold">3. Thanh toán &amp; Ghi chú giao dịch</span>}
            className="lg:col-span-6 rounded-xl border-slate-200 shadow-sm"
          >
            <div className="space-y-3">
              <div>
                <div className="text-sm font-medium text-slate-700 mb-1.5">
                  Số tiền đã thanh toán ngay (nếu có):
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex-1 min-w-[200px]">
                    <CurrencyInput value={paidAmount} onChange={setPaidAmount} />
                  </div>
                  <Button
                    size="small"
                    type="link"
                    onClick={() => setPaidAmount(calculated.totalAmount)}
                  >
                    Thanh toán đủ 100%
                  </Button>
                  <Button size="small" type="link" onClick={() => setPaidAmount(0)}>
                    Chưa thanh toán (Công nợ)
                  </Button>
                </div>
              </div>

              <Form.Item name="notes" label="Ghi chú giao dịch / Điều kiện giao hàng" className="mb-0">
                <Input.TextArea
                  rows={3}
                  placeholder="VD: Giao hàng kèm cài đặt phần mềm văn phòng, bảo hành tận nơi..."
                />
              </Form.Item>
            </div>
          </Card>

          <Card
            title={<span className="font-semibold">4. Tổng hợp giá trị tự động</span>}
            className="lg:col-span-6 rounded-xl border-slate-200 shadow-sm"
          >
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Tổng tiền hàng:</span>
                <span className="font-medium">{formatCurrency(calculated.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tổng chiết khấu:</span>
                <span className="font-medium text-rose-600">
                  - {formatCurrency(calculated.totalDiscount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tiền trước thuế GTGT:</span>
                <span className="font-semibold">{formatCurrency(calculated.amountBeforeTax)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Tiền thuế GTGT:</span>
                <span className="font-semibold">{formatCurrency(calculated.totalVat)}</span>
              </div>
              <div className="flex justify-between text-base border-t border-slate-200 pt-2">
                <span className="font-bold text-slate-900">Tổng tiền thanh toán:</span>
                <span className="font-bold text-blue-600 text-lg">
                  {formatCurrency(calculated.totalAmount)}
                </span>
              </div>
              <div className="bg-blue-50/70 border border-blue-100 rounded-lg px-3 py-2 text-xs text-slate-700">
                <span className="text-slate-500">Số tiền bằng chữ: </span>
                <strong>{calculated.amountInWords}</strong>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-100">
                <div className="bg-amber-50 rounded-lg p-2.5">
                  <div className="text-xs text-amber-700">Công nợ còn lại</div>
                  <div className="font-bold text-amber-700 text-sm">
                    {formatCurrency(calculated.remainingDebt)}
                  </div>
                </div>
                {isSale ? (
                  <div className="bg-emerald-50 rounded-lg p-2.5">
                    <div className="text-xs text-emerald-700">
                      Lợi nhuận gộp dự kiến (Giá vốn: {formatNumber(calculated.totalCost)} ₫)
                    </div>
                    <div className="font-bold text-emerald-700 text-sm">
                      {formatCurrency(calculated.grossProfit)}{' '}
                      {calculated.amountBeforeTax > 0 && (
                        <Tag color="green" className="ml-1 text-[10px]">
                          {Math.round((calculated.grossProfit / calculated.amountBeforeTax) * 100)}%
                        </Tag>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-50 rounded-lg p-2.5">
                    <div className="text-xs text-slate-500">Đã thanh toán NCC</div>
                    <div className="font-bold text-slate-800 text-sm">
                      {formatCurrency(paidAmount)}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>
      </Form>
    </div>
  );
};
