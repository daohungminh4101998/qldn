import React, { useEffect } from 'react';
import { Button, Card, Form, Input, Switch, message } from 'antd';
import { Save } from 'lucide-react';
import { TemplateSettings } from '@/types';
import { useApp } from '@/contexts/AppContext';

export const TemplateSettingsPage: React.FC = () => {
  const { templateSettings, updateTemplateSettings } = useApp();
  const [form] = Form.useForm<TemplateSettings>();

  useEffect(() => {
    form.setFieldsValue(templateSettings);
  }, [templateSettings, form]);

  const handleSave = async (vals: TemplateSettings) => {
    await updateTemplateSettings({
      ...templateSettings,
      ...vals,
      prefixes: {
        ...templateSettings.prefixes,
        ...vals.prefixes,
      },
    });
    message.success('Đã lưu cấu hình biểu mẫu chứng từ!');
  };

  return (
    <div className="max-w-4xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 m-0">Cấu hình Biểu mẫu Chứng từ &amp; Tiền tố Mã</h1>
        <p className="text-sm text-slate-500 mt-0.5 mb-0">
          Thiết lập căn cứ pháp lý Thông tư 99/2025/TT-BTC, điều khoản hợp đồng/bảo hành mặc định và quy tắc sinh số chứng từ
        </p>
      </div>

      <Form form={form} layout="vertical" onFinish={handleSave} className="space-y-4">
        <Card title="1. Tham chiếu biểu mẫu kế toán & Hóa đơn" className="rounded-xl border-slate-200 shadow-sm">
          <Form.Item
            name="circularReference"
            label="Dòng căn cứ trên biểu mẫu kế toán (Phiếu thu, Phiếu chi, Xuất/Nhập kho)"
          >
            <Input />
          </Form.Item>
          <Form.Item name="invoiceLawReference" label="Dòng ghi chú trên Bản thể hiện Hóa đơn GTGT">
            <Input />
          </Form.Item>
          <Form.Item
            name="showSampleWatermark"
            label="Hiển thị thanh ghi chú minh bạch trên chứng từ mẫu / bản nháp"
            valuePropName="checked"
            className="mb-0"
          >
            <Switch checkedChildren="Bật" unCheckedChildren="Tắt" />
          </Form.Item>
        </Card>

        <Card title="2. Điều khoản mặc định trên Hợp đồng mua bán & Bảo hành" className="rounded-xl border-slate-200 shadow-sm">
          <Form.Item name="defaultPaymentTerms" label="Điều khoản thanh toán mặc định">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="defaultWarrantyPolicy" label="Chính sách bảo hành mặc định">
            <Input.TextArea rows={3} />
          </Form.Item>
          <Form.Item name="defaultContractTerms" label="Quyền & nghĩa vụ mặc định của hai bên" className="mb-0">
            <Input.TextArea rows={4} />
          </Form.Item>
        </Card>

        <Card title="3. Tiền tố đánh mã tự động" className="rounded-xl border-slate-200 shadow-sm">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Form.Item name={['prefixes', 'salesOrder']} label="Giao dịch bán">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'purchaseOrder']} label="Giao dịch mua">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'salesContract']} label="Hợp đồng MB">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'vatInvoiceOut']} label="HĐ GTGT đầu ra">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'vatInvoiceIn']} label="HĐ GTGT đầu vào">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'deliveryNote']} label="Biên bản giao nhận">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'cashReceipt']} label="Phiếu thu">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'cashPayment']} label="Phiếu chi">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'bankCreditNote']} label="Giấy báo Có">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'bankDebitNote']} label="Giấy báo Nợ">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'inventoryExport']} label="Phiếu xuất kho">
              <Input />
            </Form.Item>
            <Form.Item name={['prefixes', 'inventoryImport']} label="Phiếu nhập kho">
              <Input />
            </Form.Item>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="primary" htmlType="submit" size="large" icon={<Save size={16} />}>
            Lưu cấu hình biểu mẫu
          </Button>
        </div>
      </Form>
    </div>
  );
};
