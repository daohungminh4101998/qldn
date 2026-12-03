import React, { useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Form,
  Input,
  Popconfirm,
  Space,
  Upload,
  message,
} from 'antd';
import {
  CloudUpload,
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import {
  clearSupabaseConfig,
  getSupabaseConfig,
  saveSupabaseConfig,
} from '@/lib/supabase';
import { CmsDatabaseSnapshot, loadLocalSnapshot } from '@/services/database';

export const DataManagementPage: React.FC = () => {
  const {
    products,
    partners,
    transactions,
    documents,
    isSupabaseConnected,
    isSyncing,
    refreshData,
    pushLocalToSupabase,
    resetToSeedData,
    importFullBackup,
  } = useApp();

  const currentCfg = getSupabaseConfig();
  const [form] = Form.useForm();
  const [testing, setTesting] = useState(false);

  const handleSaveSupabase = async (vals: { url: string; anonKey: string }) => {
    setTesting(true);
    try {
      saveSupabaseConfig({
        url: vals.url.trim(),
        anonKey: vals.anonKey.trim(),
        enabled: true,
      });
      await pushLocalToSupabase();
      await refreshData();
      message.success('Đã kết nối và đồng bộ dữ liệu với Supabase thành công!');
    } catch (err) {
      message.error(
        err instanceof Error
          ? `Lỗi kết nối Supabase: ${err.message}`
          : 'Không thể kết nối Supabase. Hãy kiểm tra đã chạy file SQL Migration chưa.'
      );
    } finally {
      setTesting(false);
    }
  };

  const handleDisconnectSupabase = async () => {
    clearSupabaseConfig();
    await refreshData();
    form.resetFields();
    message.info('Đã ngắt kết nối Supabase và chuyển về cơ sở dữ liệu nội bộ.');
  };

  const handleExportJsonBackup = () => {
    const snap = loadLocalSnapshot();
    const blob = new Blob([JSON.stringify(snap, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SaoLuu_CMS_TuanThanh_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl space-y-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900 m-0">
          Quản lý Cơ sở Dữ liệu &amp; Kết nối Supabase
        </h1>
        <p className="text-sm text-slate-500 mt-0.5 mb-0">
          Kết nối PostgreSQL + Supabase Storage + RLS trực tiếp hoặc sao lưu/khôi phục toàn bộ dữ liệu hệ thống
        </p>
      </div>

      {/* Thống kê bản ghi */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Hàng hóa</div>
          <div className="text-lg font-bold text-slate-900">{products.length} mã</div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Khách hàng &amp; NCC</div>
          <div className="text-lg font-bold text-slate-900">{partners.length} đơn vị</div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Giao dịch Mua / Bán</div>
          <div className="text-lg font-bold text-blue-600">{transactions.length} giao dịch</div>
        </Card>
        <Card size="small" className="rounded-xl border-slate-200">
          <div className="text-xs text-slate-500">Chứng từ kế toán</div>
          <div className="text-lg font-bold text-emerald-600">{documents.length} chứng từ</div>
        </Card>
      </div>

      {/* Cấu hình Supabase */}
      <Card
        title={
          <div className="flex items-center justify-between">
            <span className="font-semibold">1. Kết nối Supabase (PostgreSQL + Storage + Auth)</span>
            <Badge
              status={isSupabaseConnected ? 'success' : 'processing'}
              text={
                isSupabaseConnected
                  ? 'Đang kết nối Supabase Cloud'
                  : 'Đang chạy chế độ Persistent Local SQL Store'
              }
            />
          </div>
        }
        className="rounded-xl border-slate-200 shadow-sm"
      >
        <Alert
          type="info"
          showIcon
          className="mb-4"
          message="Hướng dẫn khởi tạo bảng trên Supabase"
          description="Mở SQL Editor trong dự án Supabase của bạn và chạy file `supabase/migrations/001_initial_schema.sql` có sẵn trong mã nguồn dự án (đã bao gồm đầy đủ bảng PostgreSQL, khóa ngoại, RLS và Storage bucket `accounting-files`), sau đó điền Project URL và Anon Key bên dưới."
        />

        <Form
          form={form}
          layout="vertical"
          initialValues={{
            url: currentCfg.url,
            anonKey: currentCfg.anonKey,
          }}
          onFinish={handleSaveSupabase}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Form.Item
              name="url"
              label="Supabase Project URL"
              rules={[{ required: true, message: 'Nhập URL dự án Supabase' }]}
            >
              <Input placeholder="https://xyzcompany.supabase.co" />
            </Form.Item>
            <Form.Item
              name="anonKey"
              label="Supabase Anon Public Key"
              rules={[{ required: true, message: 'Nhập Anon Key' }]}
            >
              <Input.Password placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..." />
            </Form.Item>
          </div>

          <Space wrap>
            <Button
              type="primary"
              htmlType="submit"
              icon={<Database size={15} />}
              loading={testing || isSyncing}
            >
              Lưu &amp; Đồng bộ lên Supabase
            </Button>

            {isSupabaseConnected && (
              <>
                <Button
                  icon={<RefreshCw size={15} />}
                  loading={isSyncing}
                  onClick={() => refreshData()}
                >
                  Tải mới từ Supabase
                </Button>
                <Button
                  icon={<CloudUpload size={15} />}
                  loading={isSyncing}
                  onClick={() => pushLocalToSupabase()}
                >
                  Đẩy dữ liệu hiện tại lên Cloud
                </Button>
                <Button danger icon={<Trash2 size={15} />} onClick={handleDisconnectSupabase}>
                  Ngắt kết nối
                </Button>
              </>
            )}
          </Space>
        </Form>
      </Card>

      {/* Sao lưu & Khôi phục dữ liệu mẫu */}
      <Card
        title={<span className="font-semibold">2. Sao lưu, Phục hồi &amp; Dữ liệu mẫu kiểm thử</span>}
        className="rounded-xl border-slate-200 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-3">
          <Button icon={<Download size={16} />} onClick={handleExportJsonBackup}>
            Xuất bản sao lưu toàn bộ (.JSON)
          </Button>

          <Upload
            accept=".json"
            showUploadList={false}
            beforeUpload={async (file) => {
              try {
                const text = await file.text();
                const parsed = JSON.parse(text) as CmsDatabaseSnapshot;
                if (!parsed.products || !parsed.transactions || !parsed.documents) {
                  throw new Error('File sao lưu không hợp lệ');
                }
                await importFullBackup(parsed);
              } catch (err) {
                message.error(err instanceof Error ? err.message : 'Lỗi đọc file sao lưu');
              }
              return false;
            }}
          >
            <Button icon={<UploadCloud size={16} />}>Khôi phục từ file .JSON</Button>
          </Upload>

          <Popconfirm
            title="Khôi phục về dữ liệu mẫu ban đầu của Công ty Tuấn Thành?"
            description="Các giao dịch bạn vừa thêm thử nghiệm sẽ được đặt lại về bộ dữ liệu mẫu chuẩn."
            onConfirm={resetToSeedData}
            okText="Khôi phục"
            cancelText="Hủy"
          >
            <Button danger icon={<RotateCcw size={16} />}>
              Khôi phục dữ liệu mẫu chuẩn
            </Button>
          </Popconfirm>
        </div>
      </Card>
    </div>
  );
};
