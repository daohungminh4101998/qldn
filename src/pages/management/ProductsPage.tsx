import React, { useMemo, useState } from 'react';
import {
  Button,
  Form,
  Input,
  InputNumber,
  Modal,
  Popconfirm,
  Select,
  Space,
  Tag,
  Upload,
  message,
} from 'antd';
import { Copy, Edit3, ImagePlus, Trash2 } from 'lucide-react';
import { PRODUCT_CATEGORIES, Product, ProductCategory } from '@/types';
import { useApp } from '@/contexts/AppContext';
import { DataTable } from '@/components/common/DataTable';
import { CurrencyInput } from '@/components/common/CurrencyInput';
import { generateNextCode } from '@/utils/accounting';
import { formatCurrency, formatNumber, generateId } from '@/utils/format';
import { exportRowsToExcel } from '@/utils/exportUtils';
import { uploadAccountingFile } from '@/services/database';

export const ProductsPage: React.FC = () => {
  const { products, upsertProduct, deleteProduct } = useApp();
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [stockFilter, setStockFilter] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [form] = Form.useForm();

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (searchText) {
        const q = searchText.toLowerCase();
        const hit =
          p.code.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.model.toLowerCase().includes(q) ||
          (p.serialNumber || '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      if (categoryFilter && p.category !== categoryFilter) return false;
      if (stockFilter === 'low' && p.stockQuantity > p.minStock) return false;
      if (stockFilter === 'out' && p.stockQuantity > 0) return false;
      return true;
    });
  }, [products, searchText, categoryFilter, stockFilter]);

  const openCreate = () => {
    setEditing(null);
    setImageUrl('');
    form.resetFields();
    form.setFieldsValue({
      code: generateNextCode('SP', products.map((p) => p.code)),
      category: 'Laptop' as ProductCategory,
      unit: 'Chiếc',
      vatRate: 10,
      initialStock: 10,
      minStock: 3,
      warrantyMonths: 12,
      importPrice: 0,
      sellPrice: 0,
    });
    setModalOpen(true);
  };

  const openEdit = (prod: Product) => {
    setEditing(prod);
    setImageUrl(prod.imageUrl || '');
    form.setFieldsValue({ ...prod });
    setModalOpen(true);
  };

  const handleDuplicate = async (prod: Product) => {
    const nextCode = generateNextCode('SP', products.map((p) => p.code));
    const cloned: Product = {
      ...prod,
      id: generateId('prod'),
      code: nextCode,
      name: `${prod.name} (Bản sao)`,
      initialStock: 0,
      stockQuantity: 0,
      isSample: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    await upsertProduct(cloned);
    message.success(`Đã sao chép sang mã ${cloned.code}`);
  };

  const handleSave = async () => {
    try {
      const vals = await form.validateFields();
      const prod: Product = {
        id: editing?.id || generateId('prod'),
        code: vals.code.trim(),
        name: vals.name.trim(),
        brand: vals.brand || '',
        category: vals.category,
        model: vals.model || '',
        serialNumber: vals.serialNumber || undefined,
        unit: vals.unit || 'Chiếc',
        importPrice: Number(vals.importPrice || 0),
        sellPrice: Number(vals.sellPrice || 0),
        vatRate: Number(vals.vatRate ?? 10),
        initialStock: Number(vals.initialStock || 0),
        stockQuantity: editing ? editing.stockQuantity : Number(vals.initialStock || 0),
        minStock: Number(vals.minStock || 3),
        warrantyMonths: Number(vals.warrantyMonths || 12),
        imageUrl: imageUrl || undefined,
        isSample: editing?.isSample ?? false,
        createdAt: editing?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await upsertProduct(prod);
      message.success(editing ? 'Đã cập nhật hàng hóa!' : 'Đã thêm sản phẩm mới!');
      setModalOpen(false);
    } catch {
      // validation
    }
  };

  const handleExportExcel = () => {
    exportRowsToExcel(
      filteredProducts.map((p) => ({
        'Mã SP': p.code,
        'Tên sản phẩm': p.name,
        'Danh mục': p.category,
        'Thương hiệu': p.brand,
        Model: p.model,
        'Serial Number': p.serialNumber || '',
        ĐVT: p.unit,
        'Giá nhập (VNĐ)': p.importPrice,
        'Giá bán (VNĐ)': p.sellPrice,
        'Thuế GTGT (%)': p.vatRate,
        'Tồn kho': p.stockQuantity,
        'Bảo hành (tháng)': p.warrantyMonths,
      })),
      'DanhMucHangHoa',
      'Danh_Sach_Hang_Hoa_TuanThanh.xlsx'
    );
  };

  return (
    <>
      <DataTable<Product>
        title="Danh sách Hàng hóa & Thiết bị Điện tử"
        subtitle="Quản lý máy tính, linh kiện máy tính, giá nhập/giá bán, bảo hành và tồn kho hiện tại"
        dataSource={filteredProducts}
        rowKey="id"
        searchText={searchText}
        onSearchChange={setSearchText}
        searchPlaceholder="Tìm mã SP, tên, hãng, model, serial..."
        extraFilters={
          <>
            <Select
              allowClear
              placeholder="Lọc theo danh mục (14 nhóm)"
              value={categoryFilter || undefined}
              onChange={(v) => setCategoryFilter(v || '')}
              options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))}
              className="w-full sm:w-52"
            />
            <Select
              allowClear
              placeholder="Tình trạng tồn"
              value={stockFilter || undefined}
              onChange={(v) => setStockFilter(v || '')}
              options={[
                { value: 'low', label: 'Sắp hết hàng' },
                { value: 'out', label: 'Hết hàng (<= 0)' },
              ]}
              className="w-full sm:w-40"
            />
          </>
        }
        onResetFilters={() => {
          setSearchText('');
          setCategoryFilter('');
          setStockFilter('');
        }}
        createLabel="Thêm sản phẩm"
        onCreate={openCreate}
        onExportExcel={handleExportExcel}
        columns={[
          {
            title: 'Ảnh',
            width: 64,
            render: (_, p) =>
              p.imageUrl ? (
                <img
                  src={p.imageUrl}
                  alt={p.name}
                  className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                />
              ) : (
                <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500">
                  SP
                </div>
              ),
          },
          {
            title: 'Mã SP',
            dataIndex: 'code',
            width: 90,
            render: (c: string) => <span className="font-semibold text-blue-600">{c}</span>,
          },
          {
            title: 'Tên sản phẩm / Model',
            render: (_, p) => (
              <div>
                <div className="font-medium text-slate-800">{p.name}</div>
                <div className="text-xs text-slate-500">
                  {p.brand} • Model: {p.model || '—'}
                  {p.serialNumber ? ` • S/N: ${p.serialNumber}` : ''}
                </div>
              </div>
            ),
          },
          {
            title: 'Danh mục',
            dataIndex: 'category',
            width: 145,
            render: (cat: string) => <Tag>{cat}</Tag>,
          },
          {
            title: 'ĐVT',
            dataIndex: 'unit',
            width: 72,
            align: 'center',
          },
          {
            title: 'Giá nhập',
            dataIndex: 'importPrice',
            width: 125,
            align: 'right',
            render: (v: number) => formatNumber(v),
          },
          {
            title: 'Giá bán',
            dataIndex: 'sellPrice',
            width: 135,
            align: 'right',
            render: (v: number) => (
              <span className="font-semibold text-slate-900">{formatCurrency(v)}</span>
            ),
          },
          {
            title: 'VAT',
            dataIndex: 'vatRate',
            width: 68,
            align: 'center',
            render: (v: number) => `${v}%`,
          },
          {
            title: 'Tồn kho',
            dataIndex: 'stockQuantity',
            width: 95,
            align: 'center',
            render: (qty: number, p) => (
              <Tag color={qty <= 0 ? 'red' : qty <= p.minStock ? 'gold' : 'green'}>
                {qty} {p.unit}
              </Tag>
            ),
          },
          {
            title: 'Bảo hành',
            dataIndex: 'warrantyMonths',
            width: 88,
            align: 'center',
            render: (m: number) => `${m} tháng`,
          },
          {
            title: 'Thao tác',
            width: 120,
            fixed: 'right',
            render: (_, p) => (
              <Space size={4}>
                <Button
                  size="small"
                  type="text"
                  icon={<Edit3 size={15} />}
                  title="Chỉnh sửa"
                  onClick={() => openEdit(p)}
                />
                <Button
                  size="small"
                  type="text"
                  icon={<Copy size={15} />}
                  title="Sao chép"
                  onClick={() => handleDuplicate(p)}
                />
                <Popconfirm
                  title="Xóa sản phẩm này?"
                  onConfirm={async () => {
                    try {
                      await deleteProduct(p.id);
                      message.success('Đã xóa sản phẩm');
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
        width={760}
        title={editing ? `Chỉnh sửa sản phẩm ${editing.code}` : 'Thêm sản phẩm mới'}
        okText="Lưu sản phẩm"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" className="mt-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item
              name="code"
              label="Mã sản phẩm"
              rules={[{ required: true, message: 'Nhập mã SP' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="category"
              label="Danh mục"
              rules={[{ required: true, message: 'Chọn danh mục' }]}
            >
              <Select options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: c }))} />
            </Form.Item>
            <Form.Item name="brand" label="Thương hiệu">
              <Input placeholder="Dell, Asus, Samsung, Kingston..." />
            </Form.Item>
          </div>

          <Form.Item
            name="name"
            label="Tên sản phẩm"
            rules={[{ required: true, message: 'Nhập tên sản phẩm' }]}
          >
            <Input placeholder="VD: Laptop Dell Inspiron 15 3520..." />
          </Form.Item>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="model" label="Model">
              <Input placeholder="Inspiron 3520" />
            </Form.Item>
            <Form.Item name="serialNumber" label="Serial Number (nếu quản lý lẻ)">
              <Input placeholder="Tùy chọn" />
            </Form.Item>
            <Form.Item name="unit" label="Đơn vị tính">
              <Select
                options={['Chiếc', 'Bộ', 'Cái', 'Thanh', 'Hộp', 'Cuộn'].map((u) => ({
                  value: u,
                  label: u,
                }))}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="importPrice" label="Giá nhập (VNĐ)">
              <CurrencyInput />
            </Form.Item>
            <Form.Item name="sellPrice" label="Giá bán niêm yết (VNĐ)">
              <CurrencyInput />
            </Form.Item>
            <Form.Item name="vatRate" label="Thuế suất GTGT (%)">
              <Select
                options={[
                  { value: 0, label: '0%' },
                  { value: 5, label: '5%' },
                  { value: 8, label: '8%' },
                  { value: 10, label: '10%' },
                ]}
              />
            </Form.Item>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Form.Item name="initialStock" label="Số lượng tồn đầu kỳ">
              <InputNumber min={0} className="w-full" />
            </Form.Item>
            <Form.Item name="minStock" label="Cảnh báo tồn tối thiểu">
              <InputNumber min={0} className="w-full" />
            </Form.Item>
            <Form.Item name="warrantyMonths" label="Thời gian bảo hành (tháng)">
              <InputNumber min={0} className="w-full" />
            </Form.Item>
          </div>

          <div className="flex items-center gap-3">
            <Upload
              showUploadList={false}
              accept="image/*"
              beforeUpload={async (file) => {
                const res = await uploadAccountingFile(file, 'products');
                setImageUrl(res.fileUrl);
                return false;
              }}
            >
              <Button icon={<ImagePlus size={15} />}>Tải ảnh sản phẩm</Button>
            </Upload>
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Preview"
                className="w-12 h-12 rounded-lg object-cover border border-slate-200"
              />
            )}
          </div>
        </Form>
      </Modal>
    </>
  );
};
