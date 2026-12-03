import React, { useEffect } from 'react';
import { Alert, Button, Card, Form, Input, message } from 'antd';
import { Save } from 'lucide-react';
import { CompanySettings } from '@/types';
import { useApp } from '@/contexts/AppContext';

export const CompanySettingsPage: React.FC = () => {
  const { companySettings, updateCompanySettings } = useApp();
  const [form] = Form.useForm<CompanySettings>();

  useEffect(() => {
    form.setFieldsValue(companySettings);
  }, [companySettings, form]);

  const handleSave = async (vals: CompanySettings) => {
    await updateCompanySettings({
      ...companySettings,
      ...vals,
      currency: 'VNĐ',
      dateFormat: 'DD/MM/YYYY',
    });
    message.success('Đã lưu cấu hình thông tin doanh nghiệp! Tất cả biểu mẫu chứng từ đã được cập nhật.');
  };

  return (
    <div className="max-w-4xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 m-0">Cài đặt Thông tin Doanh nghiệp</h1>
        <p className="text-sm text-slate-500 mt-0.5 mb-0">
          Thông tin tại đây được tự động hiển thị trên toàn bộ Hợp đồng, Hóa đơn GTGT, Phiếu thu/chi và Phiếu xuất/nhập kho (không hardcode)
        </p>
      </div>

      <Alert
        type="info"
        showIcon
        message="Lưu ý dữ liệu mẫu: Mã số thuế và số tài khoản mặc định hiện đang gắn nhãn minh họa. Hãy cập nhật sang thông tin chính thức của doanh nghiệp khi vận hành thực tế."
      />

      <Form form={form} layout="vertical" onFinish={handleSave} className="space-y-4">
        <Card title="1. Định danh pháp lý & Liên hệ" className="rounded-xl border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item
              name="companyName"
              label="Tên pháp lý đầy đủ"
              className="sm:col-span-2"
              rules={[{ required: true, message: 'Nhập tên doanh nghiệp' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="shortName" label="Tên giao dịch ngắn gọn" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="taxCode" label="Mã số thuế" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="Số điện thoại">
              <Input />
            </Form.Item>
            <Form.Item name="email" label="Email doanh nghiệp">
              <Input />
            </Form.Item>
          </div>

          <Form.Item name="businessField" label="Lĩnh vực hoạt động">
            <Input />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="address" label="Địa chỉ trụ sở chính" className="sm:col-span-2 mb-0">
              <Input />
            </Form.Item>
            <Form.Item name="defaultWarehouse" label="Tên kho hàng mặc định" className="mb-0">
              <Input />
            </Form.Item>
          </div>
        </Card>

        <Card title="2. Người đại diện & Nhân sự ký biểu mẫu" className="rounded-xl border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="representative" label="Người đại diện theo pháp luật">
              <Input />
            </Form.Item>
            <Form.Item name="representativeTitle" label="Chức vụ người đại diện">
              <Input />
            </Form.Item>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="chiefAccountant" label="Kế toán trưởng / Phụ trách kế toán" className="mb-0">
              <Input />
            </Form.Item>
            <Form.Item name="storekeeper" label="Thủ kho" className="mb-0">
              <Input />
            </Form.Item>
            <Form.Item name="cashier" label="Thủ quỹ" className="mb-0">
              <Input />
            </Form.Item>
          </div>
        </Card>

        <Card title="3. Tài khoản Ngân hàng thụ hưởng" className="rounded-xl border-slate-200 shadow-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="bankAccountNumber" label="Số tài khoản ngân hàng">
              <Input />
            </Form.Item>
            <Form.Item name="bankAccountHolder" label="Chủ tài khoản">
              <Input />
            </Form.Item>
            <Form.Item name="bankName" label="Tên ngân hàng" className="mb-0">
              <Input />
            </Form.Item>
            <Form.Item name="bankBranch" label="Chi nhánh" className="mb-0">
              <Input />
            </Form.Item>
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="primary" htmlType="submit" size="large" icon={<Save size={16} />}>
            Lưu thông tin doanh nghiệp
          </Button>
        </div>
      </Form>
    </div>
  );
};
