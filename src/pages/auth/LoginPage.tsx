import React, { useState } from 'react';
import { Alert, Button, Card, Form, Input, Tabs, message } from 'antd';
import { Lock, Mail, ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

export const LoginPage: React.FC = () => {
  const {
    companySettings,
    isSupabaseConnected,
    loginDemoUser,
    loginWithSupabase,
    signUpWithSupabase,
  } = useApp();
  const [loading, setLoading] = useState(false);

  const handleSupabaseSignIn = async (vals: { email: string; password: string }) => {
    setLoading(true);
    try {
      await loginWithSupabase(vals.email, vals.password);
      message.success('Đăng nhập thành công!');
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Lỗi đăng nhập');
    } finally {
      setLoading(false);
    }
  };

  const handleSupabaseSignUp = async (vals: {
    fullName: string;
    email: string;
    password: string;
  }) => {
    setLoading(true);
    try {
      await signUpWithSupabase(vals.email, vals.password, vals.fullName);
      message.success('Đăng ký tài khoản Supabase thành công! Vui lòng kiểm tra email hoặc đăng nhập.');
    } catch (err) {
      message.error(err instanceof Error ? err.message : 'Lỗi đăng ký');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0F1E36] flex items-center justify-center p-4">
      <Card className="w-full max-w-md rounded-2xl shadow-2xl border-0">
        <div className="text-center mb-5">
          <div className="w-12 h-12 rounded-xl bg-[#1677FF] text-white font-bold text-lg flex items-center justify-center mx-auto mb-3 shadow">
            TT
          </div>
          <h1 className="text-xl font-bold text-slate-900 m-0">{companySettings.shortName}</h1>
          <p className="text-xs text-slate-500 mt-1 mb-0">
            Hệ thống CMS Quản lý Bán hàng &amp; Chứng từ Kế toán
          </p>
        </div>

        <Button
          type="primary"
          size="large"
          block
          icon={<UserCheck size={17} />}
          onClick={() => loginDemoUser()}
          className="mb-4 h-11 font-medium"
        >
          Vào nhanh quyền Kế toán Tổng hợp
        </Button>

        <Tabs
          size="small"
          items={[
            {
              key: 'login',
              label: 'Đăng nhập Supabase Auth',
              children: (
                <Form layout="vertical" onFinish={handleSupabaseSignIn} className="mt-2">
                  {!isSupabaseConnected && (
                    <Alert
                      type="info"
                      showIcon
                      className="mb-3 text-xs"
                      message="Chưa cấu hình URL/Key Supabase. Bạn có thể vào nhanh phía trên rồi cấu hình tại mục Cài đặt > Quản lý dữ liệu."
                    />
                  )}
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, message: 'Nhập email' }]}
                  >
                    <Input prefix={<Mail size={15} className="text-slate-400" />} placeholder="ketoan@tuanthanhpc.vn" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Mật khẩu"
                    rules={[{ required: true, message: 'Nhập mật khẩu' }]}
                  >
                    <Input.Password prefix={<Lock size={15} className="text-slate-400" />} placeholder="••••••••" />
                  </Form.Item>
                  <Button
                    htmlType="submit"
                    block
                    loading={loading}
                    icon={<ShieldCheck size={16} />}
                  >
                    Đăng nhập qua Supabase
                  </Button>
                </Form>
              ),
            },
            {
              key: 'register',
              label: 'Đăng ký tài khoản',
              children: (
                <Form layout="vertical" onFinish={handleSupabaseSignUp} className="mt-2">
                  <Form.Item
                    name="fullName"
                    label="Họ và tên"
                    rules={[{ required: true, message: 'Nhập họ tên' }]}
                  >
                    <Input placeholder="Nguyễn Văn A" />
                  </Form.Item>
                  <Form.Item
                    name="email"
                    label="Email"
                    rules={[{ required: true, message: 'Nhập email' }]}
                  >
                    <Input placeholder="email@tuanthanhpc.vn" />
                  </Form.Item>
                  <Form.Item
                    name="password"
                    label="Mật khẩu"
                    rules={[{ required: true, min: 6, message: 'Tối thiểu 6 ký tự' }]}
                  >
                    <Input.Password placeholder="••••••••" />
                  </Form.Item>
                  <Button htmlType="submit" block loading={loading}>
                    Tạo tài khoản Supabase Auth
                  </Button>
                </Form>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
};
