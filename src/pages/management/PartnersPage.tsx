import React, { useMemo, useState } from 'react';
import { Button, Form, Input, Modal, Popconfirm, Select, Space, message } from 'antd';
import { Copy, Edit3, Trash2 } from 'lucide-react';
import { Partner, PartnerType } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { DataTable } from '@/components/common/DataTable';
import { CurrencyInput } from '@/components/common/CurrencyInput';
import { generateNextCode } from '@/utils/accounting';
import { formatCurrency, generateId } from '@/utils/format';
import { exportRowsToExcel } from '@/utils/exportUtils';

interface PartnersPageProps {
  mode: 'customer' | 'supplier';
}

export const PartnersPage: React.FC<PartnersPageProps> = ({ mode }) => {
  const { partners, transactions, upsertPartner, deletePartner } = useApp();
  const [searchText, setSearchText] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Partner | null>(null);
  const [form] = Form.useForm();

  const isCustomer = mode === 'customer';

  const debtMap = useMemo(() => {
    const map = new Map<string, number>();
    partners.forEach((p) => {
      map.set(p.id, isCustomer ? p.initialReceivable : p.initialPayable);
    });
    transactions.forEach((tx) => {
      if (tx.status === 'cancelled' || tx.status === 'draft') return;
      if (isCustomer && tx.type === 'sale') {
        map.set(tx.partnerId, (map.get(tx.partnerId) || 0) + tx.remainingDebt);
      } else if (!isCustomer && tx.type === 'purchase') {
        map.set(tx.partnerId, (map.get(tx.partnerId) || 0) + tx.remainingDebt);
      }
    });
    return map;
  }, [partners, transactions, isCustomer]);

  const filtered = useMemo(() => {
    return partners
      .filter((p) => p.type === mode || p.type === 'both')
      .filter((p) => {
        if (!searchText) return true;
        const q = searchText.toLowerCase();
        return (
          p.code.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.taxCode.toLowerCase().includes(q) ||
          p.phone.toLowerCase().includes(q) ||
          p.address.toLowerCase().includes(q)
        );
      });
  }, [partners, mode, searchText]);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    form.setFieldsValue({
      code: generateNextCode(isCustomer ? 'KH' : 'NCC', partners.map((p) => p.code)),
      type: mode as PartnerType,
      initialReceivable: 0,
      initialPayable: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (partner: Partner) => {
    setEditing(partner);
    form.setFieldsValue({ ...partner });
    setModalOpen(true);
  };

  const handleDuplicate = async (partner: Partner) => {
    const code = generateNextCode(isCustomer ? 'KH' : 'NCC', partners.map((p) => p.code));
    await upsertPartner({
      ...partner,
      id: generateId('part'),
      code,
      name: `${partner.name} (Bản sao)`,
      initialReceivable: 0,
      initialPayable: 0,
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    message.success(`Đã sao chép sang mã ${code}`);
  };

  const handleSave = async () => {
    try {
      const vals = await form.validateFields();
      const partner: Partner = {
        id: editing?.id || generateId('part'),
        code: vals.code.trim(),
        type: vals.type,
        name: vals.name.trim(),
        taxCode: vals.taxCode || '',
        address: vals.address || '',
        phone: vals.phone || '',
        email: vals.email || '',
        contactPerson: vals.contactPerson || '',
        bankAccount: vals.bankAccount || '',
        bankName: vals.bankName || '',
        initialReceivable: Number(vals.initialReceivable || 0),
        initialPayable: Number(vals.initialPayable || 0),
        notes: vals.notes || '',
        isSample: editing?.isSample ?? false,
        createdAt: editing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await upsertPartner(partner);
      message.success('Đã lưu thông tin đối tác!');
      setModalOpen(false);
    } catch {
      // validation
    }
  };

  return (
    <>
      <DataTable<Partner>
        title={isCustomer ? 'Danh sách Khách hàng' : 'Danh sách Nhà cung cấp'}
        subtitle={
          isCustomer
            ? 'Lưu trữ mã số thuế, địa chỉ xuất hóa đơn, người liên hệ và công nợ phải thu khách hàng'
            : 'Quản lý nhà phân phối máy tính, linh kiện, tài khoản thụ hưởng và công nợ phải trả'
        }
        dataSource={filtered}
        rowKey="id"
        searchText={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Tìm theo mã, tên đơn vị, mã số thuế, SĐT..."
        createLabel={isCustomer ? 'Thêm khách hàng' : 'Thêm nhà cung cấp'}
        onCreate={openCreate}
        onExportExcel={() =>
          exportRowsToExcel(
            filtered.map((p) => ({
              Mã: p.code,
              'Tên đơn vị': p.name,
              'Mã số thuế': p.taxCode,
              'Điện thoại': p.phone,
              'Người liên hệ': p.contactPerson || '',
              'Địa chỉ': p.address,
              'Công nợ hiện tại (VNĐ)': debtMap.get(p.id) || 0,
            })),
            isCustomer ? 'KhachHang' : 'NhaCungCap',
            isCustomer ? 'Danh_Sach_Khach_Hang.xlsx' : 'Danh_Sach_Nha_Cung_Cap.xlsx'
          )
        }
        columns={[
          {
            title: 'Mã',
            dataIndex: 'code',
            width: 100,
            render: (c: string) => <span className="font-semibold text-blue-600">{c}</span>,
          },
          {
            title: isCustomer ? 'Tên khách hàng / Doanh nghiệp' : 'Tên nhà cung cấp',
            render: (_, p) => (
              <div>
                <div className="font-medium text-slate-800">{p.name}</div>
                <div className="text-xs text-slate-500">{p.address || '—'}</div>
              </div>
            ),
          },
          {
            title: 'Mã số thuế',
            dataIndex: 'taxCode',
            width: 135,
            render: (v: string) => v || '—',
          },
          {
            title: 'Liên hệ',
            width: 170,
            render: (_, p) => (
              <div className="text-xs">
                <div className="font-medium text-slate-700">{p.contactPerson || '—'}</div>
                <div className="text-slate-500">{p.phone || '—'}</div>
              </div>
            ),
          },
          {
            title: isCustomer ? 'Công nợ phải thu' : 'Công nợ phải trả',
            width: 155,
            align: 'right',
            render: (_, p) => {
              const debt = debtMap.get(p.id) || 0;
              return (
                <span className={debt > 0 ? 'font-semibold text-amber-600' : 'text-slate-400'}>
                  {formatCurrency(debt)}
                </span>
              );
            },
          },
          {
            title: 'Thao tác',
            width: 115,
            render: (_, p) => (
              <Space size={4}>
                <Button size="small" type="text" icon={<Edit3 size={15} />} onClick={() => openEdit(p)} />
                <Button
                  size="small"
                  type="text"
                  icon={<Copy size={15} />}
                  onClick={() => handleDuplicate(p)}
                />
                <Popconfirm
                  title="Xóa đối tác này?"
                  onConfirm={async () => {
                    try {
                      await deletePartner(p.id);
                      message.success('Đã xóa đối tác');
                    } catch (err) {
                      message.error(err instanceof Error ? err.message : 'Không thể xóa');
                    }
                  }}
                >
                  <Button size="small" type="text" danger icon={<Trash2 size={15} />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={handleSave}
        width={680}
        title={editing ? `Cập nhật ${editing.name}` : isCustomer ? 'Thêm Khách hàng' : 'Thêm Nhà cung cấp'}
        okText="Lưu đối tác"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" className="mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="code" label="Mã đối tác" rules={[{ required: true }]}>
              <Input />
            </Form.Item>
            <Form.Item name="type" label="Vai trò">
              <Select
                options={[
                  { value: 'customer', label: 'Khách hàng' },
                  { value: 'supplier', label: 'Nhà cung cấp' },
                  { value: 'both', label: 'Khách hàng & NCC' },
                ]}
              />
            </Form.Item>
            <Form.Item name="taxCode" label="Mã số thuế">
              <Input placeholder="VD: 0315478920" />
            </Form.Item>
          </div>

          <Form.Item
            name="name"
            label="Tên doanh nghiệp / Cá nhân"
            rules={[{ required: true, message: 'Nhập tên đối tác' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="address" label="Địa chỉ xuất hóa đơn / giao nhận">
            <Input />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="contactPerson" label="Người liên hệ">
              <Input />
            </Form.Item>
            <Form.Item name="phone" label="Số điện thoại">
              <Input />
            </Form.Item>
            <Form.Item name="email" label="Email nhận hóa đơn">
              <Input />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="bankAccount" label="Số tài khoản ngân hàng">
              <Input />
            </Form.Item>
            <Form.Item name="bankName" label="Tên ngân hàng">
              <Input />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item name="initialReceivable" label="Công nợ phải thu đầu kỳ">
              <CurrencyInput />
            </Form.Item>
            <Form.Item name="initialPayable" label="Công nợ phải trả đầu kỳ">
              <CurrencyInput />
            </Form.Item>
          </div>
        </Form>
      </Modal>
    </>
  );
};
