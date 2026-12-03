import React, { useState } from 'react';
import { Button, Form, Input, Modal, Select, Space, message } from 'antd';
import { Plus } from 'lucide-react';
import { Partner, PartnerType } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { generateNextCode } from '@/utils/accounting';
import { generateId } from '@/utils/format';

interface CustomerSelectorProps {
  partnerType?: 'customer' | 'supplier' | 'all';
  value?: string;
  onChange?: (partnerId: string, partner?: Partner) => void;
  placeholder?: string;
  disabled?: boolean;
  allowQuickCreate?: boolean;
}

export const CustomerSelector: React.FC<CustomerSelectorProps> = ({
  partnerType = 'customer',
  value,
  onChange,
  placeholder = 'Chọn khách hàng / đối tác...',
  disabled = false,
  allowQuickCreate = true,
}) => {
  const { partners, upsertPartner } = useApp();
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [form] = Form.useForm();

  const filteredPartners = partners.filter((p) => {
    if (partnerType === 'all') return true;
    return p.type === partnerType || p.type === 'both';
  });

  const handleQuickCreate = async () => {
    try {
      const vals = await form.validateFields();
      const targetType: PartnerType = partnerType === 'supplier' ? 'supplier' : 'customer';
      const prefix = targetType === 'supplier' ? 'NCC' : 'KH';
      const code = generateNextCode(
        prefix,
        partners.map((p) => p.code)
      );

      const newPartner: Partner = {
        id: generateId('part'),
        code,
        type: targetType,
        name: vals.name,
        taxCode: vals.taxCode || '',
        address: vals.address || '',
        phone: vals.phone || '',
        contactPerson: vals.contactPerson || '',
        initialReceivable: 0,
        initialPayable: 0,
        isSample: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await upsertPartner(newPartner);
      message.success(`Đã thêm nhanh ${newPartner.name}`);
      onChange?.(newPartner.id, newPartner);
      setQuickModalOpen(false);
      form.resetFields();
    } catch {
      // form validation
    }
  };

  return (
    <>
      <Space.Compact className="w-full">
        <Select
          showSearch
          allowClear
          value={value || undefined}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full"
          filterOption={(input, option) =>
            String(option?.searchText || '')
              .toLowerCase()
              .includes(input.toLowerCase())
          }
          onChange={(id) => {
            const found = partners.find((p) => p.id === id);
            onChange?.(id || '', found);
          }}
          options={filteredPartners.map((p) => ({
            value: p.id,
            label: `${p.code} - ${p.name}`,
            searchText: `${p.code} ${p.name} ${p.taxCode} ${p.phone}`,
            partner: p,
          }))}
          optionRender={(ori) => {
            const p = ori.data.partner as Partner;
            return (
              <div className="py-0.5">
                <div className="font-medium text-slate-800">
                  <span className="text-blue-600 font-semibold mr-1.5">{p.code}</span>
                  {p.name}
                </div>
                <div className="text-xs text-slate-500">
                  MST: {p.taxCode || '—'} • ĐT: {p.phone || '—'}
                </div>
              </div>
            );
          }}
        />
        {allowQuickCreate && !disabled && (
          <Button
            type="default"
            icon={<Plus size={16} />}
            title="Thêm nhanh đối tác mới"
            onClick={() => setQuickModalOpen(true)}
          />
        )}
      </Space.Compact>

      <Modal
        title={partnerType === 'supplier' ? 'Thêm nhanh Nhà cung cấp' : 'Thêm nhanh Khách hàng'}
        open={quickModalOpen}
        onCancel={() => setQuickModalOpen(false)}
        onOk={handleQuickCreate}
        okText="Lưu & Chọn"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" className="mt-3">
          <Form.Item
            name="name"
            label="Tên doanh nghiệp / Khách hàng"
            rules={[{ required: true, message: 'Vui lòng nhập tên đối tác' }]}
          >
            <Input placeholder="VD: Công ty TNHH Tin học ABC" />
          </Form.Item>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="taxCode" label="Mã số thuế">
              <Input placeholder="VD: 0315889900" />
            </Form.Item>
            <Form.Item name="phone" label="Số điện thoại">
              <Input placeholder="VD: 0909 123 456" />
            </Form.Item>
          </div>
          <Form.Item name="contactPerson" label="Người liên hệ / Người nhận">
            <Input placeholder="VD: Anh Minh" />
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ">
            <Input.TextArea rows={2} placeholder="Địa chỉ xuất hóa đơn / giao hàng" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};
