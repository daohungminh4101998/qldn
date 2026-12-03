import React, { useMemo, useState } from 'react';
import { Avatar, Badge, Button, Drawer, Dropdown, Input, Layout, Menu, Tag } from 'antd';
import type { MenuProps } from 'antd';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Boxes,
  Building2,
  Database,
  FileBadge,
  FileCheck2,
  FileCode2,
  FileMinus,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  Handshake,
  Landmark,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Monitor,
  PackageCheck,
  PackageMinus,
  PackagePlus,
  Percent,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Settings,
  ShoppingBag,
  ShoppingCart,
  Truck,
  Users,
  Wallet,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

const { Header, Sider, Content } = Layout;

export const MainLayout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [quickSearch, setQuickSearch] = useState('');
  const location = useLocation();
  const navigate = useNavigate();
  const { companySettings, currentUser, isSupabaseConnected, logout } = useApp();

  const menuItems: MenuProps['items'] = useMemo(
    () => [
      {
        key: 'grp-overview',
        label: 'Tổng quan',
        type: 'group',
        children: [
          {
            key: '/',
            icon: <LayoutDashboard size={17} />,
            label: 'Dashboard',
          },
        ],
      },
      {
        key: 'sub-sales',
        icon: <ShoppingCart size={17} />,
        label: 'Bán hàng',
        children: [
          {
            key: '/sales/orders',
            icon: <FileCheck2 size={15} />,
            label: 'Giao dịch bán hàng',
          },
          {
            key: '/sales/contracts',
            icon: <Handshake size={15} />,
            label: 'Hợp đồng mua bán',
          },
          {
            key: '/sales/vat-invoices',
            icon: <Receipt size={15} />,
            label: 'Hóa đơn GTGT đầu ra',
          },
          {
            key: '/sales/delivery-notes',
            icon: <Truck size={15} />,
            label: 'Biên bản giao nhận',
          },
          {
            key: '/sales/discounts',
            icon: <Percent size={15} />,
            label: 'Chiết khấu & Giảm giá',
          },
          {
            key: '/sales/returns',
            icon: <RotateCcw size={15} />,
            label: 'Hàng bán bị trả lại',
          },
        ],
      },
      {
        key: 'sub-purchases',
        icon: <ShoppingBag size={17} />,
        label: 'Mua hàng',
        children: [
          {
            key: '/purchases/orders',
            icon: <FileText size={15} />,
            label: 'Giao dịch mua hàng',
          },
          {
            key: '/purchases/vat-invoices',
            icon: <FileCode2 size={15} />,
            label: 'Hóa đơn GTGT đầu vào',
          },
        ],
      },
      {
        key: 'sub-cashbank',
        icon: <Wallet size={17} />,
        label: 'Thu chi',
        children: [
          {
            key: '/cash-bank/receipts',
            icon: <ArrowDownLeft size={15} />,
            label: 'Phiếu thu',
          },
          {
            key: '/cash-bank/payments',
            icon: <ArrowUpRight size={15} />,
            label: 'Phiếu chi',
          },
          {
            key: '/cash-bank/credit-notes',
            icon: <Landmark size={15} />,
            label: 'Giấy báo Có',
          },
          {
            key: '/cash-bank/debit-notes',
            icon: <FileMinus size={15} />,
            label: 'Giấy báo Nợ',
          },
        ],
      },
      {
        key: 'sub-inventory',
        icon: <Boxes size={17} />,
        label: 'Kho hàng',
        children: [
          {
            key: '/inventory/exports',
            icon: <PackageMinus size={15} />,
            label: 'Phiếu xuất kho',
          },
          {
            key: '/inventory/imports',
            icon: <PackagePlus size={15} />,
            label: 'Phiếu nhập kho',
          },
          {
            key: '/inventory/stock',
            icon: <PackageCheck size={15} />,
            label: 'Tồn kho',
          },
        ],
      },
      {
        key: 'sub-management',
        icon: <FolderKanban size={17} />,
        label: 'Quản lý',
        children: [
          {
            key: '/management/products',
            icon: <Monitor size={15} />,
            label: 'Danh sách hàng hóa',
          },
          {
            key: '/management/customers',
            icon: <Users size={15} />,
            label: 'Khách hàng',
          },
          {
            key: '/management/suppliers',
            icon: <Building2 size={15} />,
            label: 'Nhà cung cấp',
          },
          {
            key: '/management/debts',
            icon: <FileSpreadsheet size={15} />,
            label: 'Công nợ',
          },
          {
            key: '/management/dossiers',
            icon: <FileBadge size={15} />,
            label: 'Hồ sơ chứng từ',
          },
        ],
      },
      {
        key: 'sub-settings',
        icon: <Settings size={17} />,
        label: 'Cài đặt',
        children: [
          {
            key: '/settings/company',
            icon: <Building2 size={15} />,
            label: 'Thông tin doanh nghiệp',
          },
          {
            key: '/settings/templates',
            icon: <FileText size={15} />,
            label: 'Cấu hình biểu mẫu',
          },
          {
            key: '/settings/data',
            icon: <Database size={15} />,
            label: 'Quản lý dữ liệu',
          },
        ],
      },
    ],
    []
  );

  const selectedKey = useMemo(() => {
    if (location.pathname.startsWith('/sales/orders')) return '/sales/orders';
    if (location.pathname.startsWith('/purchases/orders')) return '/purchases/orders';
    if (location.pathname.startsWith('/management/dossiers')) return '/management/dossiers';
    return location.pathname;
  }, [location.pathname]);

  const defaultOpenKeys = [
    'sub-sales',
    'sub-purchases',
    'sub-cashbank',
    'sub-inventory',
    'sub-management',
    'sub-settings',
  ];

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full bg-[#0F1E36] text-white">
      <div
        onClick={() => {
          navigate('/');
          if (isMobile) setMobileOpen(false);
        }}
        className="h-16 px-4 flex items-center gap-3 border-b border-white/10 cursor-pointer shrink-0"
      >
        <div className="w-9 h-9 rounded-lg bg-[#1677FF] flex items-center justify-center font-bold text-base shadow-sm shrink-0">
          TT
        </div>
        {(!collapsed || isMobile) && (
          <div className="min-w-0">
            <div className="font-bold text-sm text-white truncate leading-tight">
              {companySettings.shortName}
            </div>
            <div className="text-[11px] text-blue-200/80 truncate">
              CMS Bán hàng &amp; Chứng từ
            </div>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-2 navy-sider">
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          defaultOpenKeys={collapsed && !isMobile ? [] : defaultOpenKeys}
          items={menuItems}
          onClick={({ key }) => {
            navigate(key);
            if (isMobile) setMobileOpen(false);
          }}
        />
      </div>

      {(!collapsed || isMobile) && (
        <div className="p-3 border-t border-white/10 text-[11px] text-slate-400 shrink-0">
          <div className="flex items-center justify-between">
            <span>Trạng thái DB:</span>
            <Badge
              status={isSupabaseConnected ? 'success' : 'processing'}
              text={
                <span className="text-slate-200 text-[11px]">
                  {isSupabaseConnected ? 'Supabase Cloud' : 'Local SQL Store'}
                </span>
              }
            />
          </div>
        </div>
      )}
    </div>
  );

  return (
    <Layout className="min-h-screen">
      {/* Desktop Collapsible Sidebar */}
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={252}
        collapsedWidth={72}
        className="hidden lg:block !bg-[#0F1E36] shadow-md z-20 sticky top-0 h-screen overflow-hidden"
      >
        {renderSidebarContent(false)}
      </Sider>

      {/* Mobile / Tablet Drawer Sidebar */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        placement="left"
        width={265}
        styles={{ body: { padding: 0, background: '#0F1E36' }, header: { display: 'none' } }}
      >
        {renderSidebarContent(true)}
      </Drawer>

      <Layout className="bg-[#F5F7FA] min-w-0">
        <Header className="!bg-white !px-4 sm:!px-6 !h-16 border-b border-slate-200 flex items-center justify-between gap-3 sticky top-0 z-10 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              type="text"
              icon={<MenuIcon size={20} />}
              className="lg:hidden"
              onClick={() => setMobileOpen(true)}
            />
            <div className="hidden md:block min-w-0">
              <div className="text-sm font-semibold text-slate-800 truncate">
                {companySettings.companyName}
              </div>
              <div className="text-xs text-slate-500 truncate">
                MST: {companySettings.taxCode} • Tiền tệ: {companySettings.currency}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Input
              allowClear
              value={quickSearch}
              onChange={(e) => setQuickSearch(e.target.value)}
              onPressEnter={() => {
                if (quickSearch.trim()) {
                  navigate(`/sales/orders?q=${encodeURIComponent(quickSearch.trim())}`);
                }
              }}
              prefix={<Search size={15} className="text-slate-400" />}
              placeholder="Tìm nhanh mã giao dịch..."
              className="hidden sm:flex w-52"
            />

            <Button
              type="primary"
              icon={<Plus size={16} />}
              onClick={() => navigate('/sales/orders/new')}
            >
              <span className="hidden sm:inline">Tạo giao dịch bán hàng</span>
              <span className="sm:hidden">Bán hàng</span>
            </Button>

            <Dropdown
              menu={{
                items: [
                  {
                    key: 'company',
                    icon: <Building2 size={14} />,
                    label: 'Thông tin doanh nghiệp',
                    onClick: () => navigate('/settings/company'),
                  },
                  {
                    key: 'data',
                    icon: <Database size={14} />,
                    label: 'Kết nối Supabase & Dữ liệu',
                    onClick: () => navigate('/settings/data'),
                  },
                  { type: 'divider' },
                  {
                    key: 'logout',
                    danger: true,
                    icon: <LogOut size={14} />,
                    label: 'Đăng xuất',
                    onClick: () => logout(),
                  },
                ],
              }}
            >
              <div className="flex items-center gap-2 cursor-pointer pl-2 py-1 rounded-lg hover:bg-slate-50">
                <Avatar className="bg-blue-600 font-semibold" size="small">
                  {currentUser?.fullName?.charAt(0) || 'T'}
                </Avatar>
                <div className="hidden xl:block text-left leading-tight">
                  <div className="text-xs font-semibold text-slate-800 max-w-[140px] truncate">
                    {currentUser?.fullName}
                  </div>
                  <Tag color="blue" className="m-0 text-[10px] px-1.5 py-0">
                    {currentUser?.role}
                  </Tag>
                </div>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="p-4 sm:p-6 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};
