import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import dayjs from 'dayjs';
import 'dayjs/locale/vi';
import { AppProvider, useApp } from '@/contexts/AppContext';
import { MainLayout } from '@/components/layout/MainLayout';
import { LoginPage } from '@/pages/auth/LoginPage';
import { DashboardPage } from '@/pages/dashboard/DashboardPage';
import { TransactionsListPage } from '@/pages/sales/TransactionsListPage';
import { SalesOrderFormPage } from '@/pages/sales/SalesOrderFormPage';
import { SalesOrderDetailPage } from '@/pages/sales/SalesOrderDetailPage';
import { DocumentModulePage } from '@/pages/documents/DocumentModulePage';
import { StockPage } from '@/pages/inventory/StockPage';
import { ProductsPage } from '@/pages/management/ProductsPage';
import { PartnersPage } from '@/pages/management/PartnersPage';
import { DebtsPage } from '@/pages/management/DebtsPage';
import { DossiersPage } from '@/pages/management/DossiersPage';
import { CompanySettingsPage } from '@/pages/settings/CompanySettingsPage';
import { TemplateSettingsPage } from '@/pages/settings/TemplateSettingsPage';
import { DataManagementPage } from '@/pages/settings/DataManagementPage';

dayjs.locale('vi');

const AppRoutes: React.FC = () => {
  const { currentUser } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Tổng quan */}
        <Route path="/" element={<DashboardPage />} />

        {/* Bán hàng */}
        <Route path="/sales/orders" element={<TransactionsListPage txType="sale" />} />
        <Route path="/sales/orders/new" element={<SalesOrderFormPage txType="sale" />} />
        <Route path="/sales/orders/:id/edit" element={<SalesOrderFormPage txType="sale" />} />
        <Route path="/sales/orders/:id" element={<SalesOrderDetailPage />} />
        <Route
          path="/sales/contracts"
          element={
            <DocumentModulePage
              docType="sales_contract"
              subtitle="Quản lý hợp đồng kinh tế / hợp đồng mua bán máy tính & thiết bị điện tử liên kết từ giao dịch gốc"
            />
          }
        />
        <Route
          path="/sales/vat-invoices"
          element={
            <DocumentModulePage
              docType="vat_invoice_out"
              subtitle="Quản lý bản nháp và bản thể hiện Hóa đơn GTGT đầu ra, hỗ trợ nhập/xuất XML & PDF"
            />
          }
        />
        <Route
          path="/sales/delivery-notes"
          element={
            <DocumentModulePage
              docType="delivery_note"
              subtitle="Quản lý biên bản bàn giao thiết bị, kiểm nhận số lượng thực tế, Serial Number và thời hạn bảo hành"
            />
          }
        />
        <Route
          path="/sales/discounts"
          element={
            <DocumentModulePage
              docType="discount_doc"
              subtitle="Quản lý chiết khấu thương mại, giảm giá hàng bán và chiết khấu thanh toán khi có phát sinh thực tế"
            />
          }
        />
        <Route
          path="/sales/returns"
          element={
            <DocumentModulePage
              docType="sales_return"
              subtitle="Ghi nhận hàng bán bị trả lại, tự động hoàn nhập kho và giảm trừ công nợ khách hàng"
            />
          }
        />

        {/* Mua hàng */}
        <Route path="/purchases/orders" element={<TransactionsListPage txType="purchase" />} />
        <Route path="/purchases/orders/new" element={<SalesOrderFormPage txType="purchase" />} />
        <Route
          path="/purchases/orders/:id/edit"
          element={<SalesOrderFormPage txType="purchase" />}
        />
        <Route path="/purchases/orders/:id" element={<SalesOrderDetailPage />} />
        <Route
          path="/purchases/vat-invoices"
          element={
            <DocumentModulePage
              docType="vat_invoice_in"
              subtitle="Lưu trữ & đối chiếu Hóa đơn GTGT đầu vào từ nhà cung cấp, hỗ trợ đọc tự động file .XML Hóa đơn điện tử"
            />
          }
        />

        {/* Thu chi */}
        <Route path="/cash-bank/receipts" element={<DocumentModulePage docType="cash_receipt" />} />
        <Route path="/cash-bank/payments" element={<DocumentModulePage docType="cash_payment" />} />
        <Route
          path="/cash-bank/credit-notes"
          element={
            <DocumentModulePage
              docType="bank_credit_note"
              subtitle="Quản lý khoản tiền khách hàng chuyển vào tài khoản ngân hàng, đính kèm sao kê/chứng từ ngân hàng"
            />
          }
        />
        <Route
          path="/cash-bank/debit-notes"
          element={
            <DocumentModulePage
              docType="bank_debit_note"
              subtitle="Quản lý ủy nhiệm chi & khoản tiền chuyển đi từ tài khoản ngân hàng của doanh nghiệp"
            />
          }
        />

        {/* Kho hàng */}
        <Route
          path="/inventory/exports"
          element={<DocumentModulePage docType="inventory_export" />}
        />
        <Route
          path="/inventory/imports"
          element={<DocumentModulePage docType="inventory_import" />}
        />
        <Route path="/inventory/stock" element={<StockPage />} />

        {/* Quản lý */}
        <Route path="/management/products" element={<ProductsPage />} />
        <Route path="/management/customers" element={<PartnersPage mode="customer" />} />
        <Route path="/management/suppliers" element={<PartnersPage mode="supplier" />} />
        <Route path="/management/debts" element={<DebtsPage />} />
        <Route path="/management/dossiers" element={<DossiersPage />} />

        {/* Cài đặt */}
        <Route path="/settings/company" element={<CompanySettingsPage />} />
        <Route path="/settings/templates" element={<TemplateSettingsPage />} />
        <Route path="/settings/data" element={<DataManagementPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

export const App: React.FC = () => {
  return (
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#1677FF',
          borderRadius: 8,
          fontFamily:
            '"Be Vietnam Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        },
      }}
    >
      <AppProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </AppProvider>
    </ConfigProvider>
  );
};

export default App;
