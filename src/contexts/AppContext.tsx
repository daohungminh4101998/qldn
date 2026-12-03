import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { message } from 'antd';
import {
  AccountingDocument,
  AuthUser,
  CompanySettings,
  DocumentStatus,
  DocumentType,
  Partner,
  Product,
  TemplateSettings,
  Transaction,
} from '@/types';
import {
  CmsDatabaseSnapshot,
  createSeedSnapshot,
  fetchFromSupabase,
  loadLocalSnapshot,
  pushSnapshotToSupabase,
  saveLocalSnapshot,
  syncEntityToSupabase,
} from '@/services/database';
import { getSupabaseClient, getSupabaseConfig } from '@/lib/supabase';

interface AppContextValue {
  companySettings: CompanySettings;
  templateSettings: TemplateSettings;
  products: Product[];
  partners: Partner[];
  transactions: Transaction[];
  documents: AccountingDocument[];
  currentUser: AuthUser | null;
  isSupabaseConnected: boolean;
  isSyncing: boolean;

  // Auth
  loginDemoUser: (fullName?: string, email?: string) => void;
  loginWithSupabase: (email: string, password: string) => Promise<void>;
  signUpWithSupabase: (email: string, password: string, fullName: string) => Promise<void>;
  logout: () => Promise<void>;

  // Settings
  updateCompanySettings: (next: CompanySettings) => Promise<void>;
  updateTemplateSettings: (next: TemplateSettings) => Promise<void>;

  // Products
  upsertProduct: (product: Product) => Promise<void>;
  deleteProduct: (id: string) => Promise<void>;

  // Partners
  upsertPartner: (partner: Partner) => Promise<void>;
  deletePartner: (id: string) => Promise<void>;

  // Transactions
  upsertTransaction: (tx: Transaction) => Promise<Transaction>;
  deleteTransaction: (id: string) => Promise<void>;
  toggleNotApplicableDocType: (txId: string, docType: DocumentType) => Promise<void>;

  // Accounting Documents
  upsertDocument: (doc: AccountingDocument) => Promise<AccountingDocument>;
  updateDocumentStatus: (docId: string, nextStatus: DocumentStatus) => Promise<void>;
  deleteDocument: (id: string) => Promise<void>;

  // Data Management
  refreshData: () => Promise<void>;
  resetToSeedData: () => Promise<void>;
  importFullBackup: (snapshot: CmsDatabaseSnapshot) => Promise<void>;
  pushLocalToSupabase: () => Promise<void>;
}

const AUTH_USER_KEY = 'tt_cms_auth_user_v1';

const DEFAULT_DEMO_USER: AuthUser = {
  id: 'usr_ketoan_01',
  email: 'ketoan@tuanthanhpc.vn',
  fullName: 'Trần Thị Minh Thư (Kế toán tổng hợp)',
  role: 'Quản trị & Kế toán',
  isSupabaseAuth: false,
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [snapshot, setSnapshot] = useState<CmsDatabaseSnapshot>(() => loadLocalSnapshot());
  const [isSyncing, setIsSyncing] = useState(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(
    () => getSupabaseConfig().enabled
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY);
      if (saved) return JSON.parse(saved) as AuthUser;
    } catch {
      // ignore
    }
    return DEFAULT_DEMO_USER;
  });

  const refreshData = useCallback(async () => {
    const cfg = getSupabaseConfig();
    setIsSupabaseConnected(cfg.enabled);
    if (!cfg.enabled) {
      setSnapshot(loadLocalSnapshot());
      return;
    }

    setIsSyncing(true);
    try {
      const remote = await fetchFromSupabase();
      if (remote) {
        setSnapshot(remote);
      }
    } catch (err) {
      console.warn('Supabase sync fallback to local store:', err);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    refreshData();

    const supabase = getSupabaseClient();
    if (supabase) {
      supabase.auth.getSession().then(({ data }) => {
        if (data.session?.user) {
          const u = data.session.user;
          setCurrentUser({
            id: u.id,
            email: u.email || '',
            fullName: (u.user_metadata?.full_name as string) || u.email || 'Người dùng',
            role: 'Kế toán viên (Supabase Auth)',
            isSupabaseAuth: true,
          });
        }
      });
    }
  }, [refreshData]);

  const commitSnapshot = useCallback((updater: (prev: CmsDatabaseSnapshot) => CmsDatabaseSnapshot) => {
    let computed!: CmsDatabaseSnapshot;
    setSnapshot((prev) => {
      const next = updater(prev);
      computed = saveLocalSnapshot(next);
      return computed;
    });
    return computed;
  }, []);

  const loginDemoUser = useCallback((fullName?: string, email?: string) => {
    const user: AuthUser = {
      id: 'usr_ketoan_01',
      email: email || DEFAULT_DEMO_USER.email,
      fullName: fullName || DEFAULT_DEMO_USER.fullName,
      role: 'Quản trị & Kế toán',
      isSupabaseAuth: false,
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
  }, []);

  const loginWithSupabase = useCallback(async (email: string, password: string) => {
    const supabase = getSupabaseClient();
    if (!supabase) {
      throw new Error('Chưa cấu hình kết nối Supabase trong phần Cài đặt > Quản lý dữ liệu.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message || 'Đăng nhập thất bại');
    }
    const user: AuthUser = {
      id: data.user.id,
      email: data.user.email || email,
      fullName: (data.user.user_metadata?.full_name as string) || email,
      role: 'Kế toán viên (Supabase Auth)',
      isSupabaseAuth: true,
    };
    localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
    setCurrentUser(user);
    await refreshData();
  }, [refreshData]);

  const signUpWithSupabase = useCallback(
    async (email: string, password: string, fullName: string) => {
      const supabase = getSupabaseClient();
      if (!supabase) {
        throw new Error('Chưa cấu hình kết nối Supabase.');
      }
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      if (error) throw new Error(error.message);
    },
    []
  );

  const logout = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(AUTH_USER_KEY);
    setCurrentUser(null);
  }, []);

  const updateCompanySettings = useCallback(
    async (next: CompanySettings) => {
      const updated = commitSnapshot((prev) => ({ ...prev, companySettings: next }));
      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase
          .from('cms_settings')
          .upsert({ key: 'company_settings', value: updated.companySettings });
      }
    },
    [commitSnapshot]
  );

  const updateTemplateSettings = useCallback(
    async (next: TemplateSettings) => {
      const updated = commitSnapshot((prev) => ({ ...prev, templateSettings: next }));
      const supabase = getSupabaseClient();
      if (supabase) {
        await supabase
          .from('cms_settings')
          .upsert({ key: 'template_settings', value: updated.templateSettings });
      }
    },
    [commitSnapshot]
  );

  const upsertProduct = useCallback(
    async (product: Product) => {
      const updated = commitSnapshot((prev) => {
        const exists = prev.products.some((p) => p.id === product.id);
        const products = exists
          ? prev.products.map((p) => (p.id === product.id ? product : p))
          : [product, ...prev.products];
        return { ...prev, products };
      });
      const savedProd = updated.products.find((p) => p.id === product.id) || product;
      await syncEntityToSupabase('products', 'upsert', savedProd);
    },
    [commitSnapshot]
  );

  const deleteProduct = useCallback(
    async (id: string) => {
      const usedInTx = snapshot.transactions.some((t) =>
        t.items.some((item) => item.productId === id)
      );
      if (usedInTx) {
        throw new Error(
          'Sản phẩm đã phát sinh trong giao dịch mua/bán, không thể xóa để bảo toàn lịch sử chứng từ.'
        );
      }
      commitSnapshot((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== id),
      }));
      await syncEntityToSupabase('products', 'delete', id);
    },
    [commitSnapshot, snapshot.transactions]
  );

  const upsertPartner = useCallback(
    async (partner: Partner) => {
      commitSnapshot((prev) => {
        const exists = prev.partners.some((p) => p.id === partner.id);
        const partners = exists
          ? prev.partners.map((p) => (p.id === partner.id ? partner : p))
          : [partner, ...prev.partners];
        return { ...prev, partners };
      });
      await syncEntityToSupabase('partners', 'upsert', partner);
    },
    [commitSnapshot]
  );

  const deletePartner = useCallback(
    async (id: string) => {
      const used = snapshot.transactions.some((t) => t.partnerId === id);
      if (used) {
        throw new Error(
          'Đối tác này đã có giao dịch phát sinh, không thể xóa để bảo toàn công nợ và chứng từ.'
        );
      }
      commitSnapshot((prev) => ({
        ...prev,
        partners: prev.partners.filter((p) => p.id !== id),
      }));
      await syncEntityToSupabase('partners', 'delete', id);
    },
    [commitSnapshot, snapshot.transactions]
  );

  const upsertTransaction = useCallback(
    async (tx: Transaction): Promise<Transaction> => {
      const updated = commitSnapshot((prev) => {
        const exists = prev.transactions.some((t) => t.id === tx.id);
        const transactions = exists
          ? prev.transactions.map((t) => (t.id === tx.id ? tx : t))
          : [tx, ...prev.transactions];
        return { ...prev, transactions };
      });
      const savedTx = updated.transactions.find((t) => t.id === tx.id) || tx;
      await syncEntityToSupabase('transactions', 'upsert', savedTx);
      return savedTx;
    },
    [commitSnapshot]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      const target = snapshot.transactions.find((t) => t.id === id);
      if (!target) return;

      const hasConfirmedDocs = snapshot.documents.some(
        (d) => d.transactionId === id && d.status !== 'draft'
      );
      if (target.status !== 'draft' || hasConfirmedDocs) {
        throw new Error(
          'Chỉ cho phép xóa giao dịch ở trạng thái Bản nháp và chưa có chứng từ chính thức. Vui lòng kiểm tra lại bộ hồ sơ liên kết.'
        );
      }

      const draftDocIds = snapshot.documents
        .filter((d) => d.transactionId === id)
        .map((d) => d.id);

      commitSnapshot((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((t) => t.id !== id),
        documents: prev.documents.filter((d) => d.transactionId !== id),
      }));

      for (const docId of draftDocIds) {
        await syncEntityToSupabase('accounting_documents', 'delete', docId);
      }
      await syncEntityToSupabase('transactions', 'delete', id);
    },
    [commitSnapshot, snapshot.documents, snapshot.transactions]
  );

  const toggleNotApplicableDocType = useCallback(
    async (txId: string, docType: DocumentType) => {
      const target = snapshot.transactions.find((t) => t.id === txId);
      if (!target) return;
      const currentList = target.notApplicableDocTypes || [];
      const nextList = currentList.includes(docType)
        ? currentList.filter((t) => t !== docType)
        : [...currentList, docType];
      const nextTx: Transaction = {
        ...target,
        notApplicableDocTypes: nextList,
        updatedAt: new Date().toISOString(),
      };
      await upsertTransaction(nextTx);
    },
    [snapshot.transactions, upsertTransaction]
  );

  const upsertDocument = useCallback(
    async (doc: AccountingDocument): Promise<AccountingDocument> => {
      const updated = commitSnapshot((prev) => {
        const exists = prev.documents.some((d) => d.id === doc.id);
        const documents = exists
          ? prev.documents.map((d) => (d.id === doc.id ? doc : d))
          : [doc, ...prev.documents];
        return { ...prev, documents };
      });

      const savedDoc = updated.documents.find((d) => d.id === doc.id) || doc;
      await syncEntityToSupabase('accounting_documents', 'upsert', savedDoc);

      if (savedDoc.transactionId) {
        const affectedTx = updated.transactions.find((t) => t.id === savedDoc.transactionId);
        if (affectedTx) {
          await syncEntityToSupabase('transactions', 'upsert', affectedTx);
        }
      }
      if (['inventory_export', 'inventory_import', 'sales_return'].includes(savedDoc.type)) {
        for (const item of savedDoc.items) {
          if (item.productId) {
            const affectedProd = updated.products.find((p) => p.id === item.productId);
            if (affectedProd) {
              await syncEntityToSupabase('products', 'upsert', affectedProd);
            }
          }
        }
      }
      return savedDoc;
    },
    [commitSnapshot]
  );

  const updateDocumentStatus = useCallback(
    async (docId: string, nextStatus: DocumentStatus) => {
      const target = snapshot.documents.find((d) => d.id === docId);
      if (!target) return;
      await upsertDocument({
        ...target,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      });
    },
    [snapshot.documents, upsertDocument]
  );

  const deleteDocument = useCallback(
    async (id: string) => {
      const target = snapshot.documents.find((d) => d.id === id);
      if (!target) return;
      if (target.status !== 'draft') {
        throw new Error(
          `Chứng từ ${target.code} đã được ghi nhận chính thức (${
            target.status === 'confirmed' ? 'Đã xác nhận' : 'Đã đính kèm chứng từ gốc'
          }), không được phép xóa tùy tiện!`
        );
      }

      commitSnapshot((prev) => ({
        ...prev,
        documents: prev.documents.filter((d) => d.id !== id),
      }));
      await syncEntityToSupabase('accounting_documents', 'delete', id);
    },
    [commitSnapshot, snapshot.documents]
  );

  const resetToSeedData = useCallback(async () => {
    const fresh = createSeedSnapshot();
    saveLocalSnapshot(fresh);
    setSnapshot(fresh);
    if (getSupabaseConfig().enabled) {
      await pushSnapshotToSupabase(fresh);
    }
    message.success('Đã khôi phục bộ dữ liệu mẫu Công ty Tuấn Thành!');
  }, []);

  const importFullBackup = useCallback(async (backup: CmsDatabaseSnapshot) => {
    const saved = saveLocalSnapshot(backup);
    setSnapshot(saved);
    if (getSupabaseConfig().enabled) {
      await pushSnapshotToSupabase(saved);
    }
    message.success('Đã nhập dữ liệu sao lưu thành công!');
  }, []);

  const pushLocalToSupabase = useCallback(async () => {
    setIsSyncing(true);
    try {
      await pushSnapshotToSupabase(snapshot);
      setIsSupabaseConnected(getSupabaseConfig().enabled);
      message.success('Đã đồng bộ toàn bộ dữ liệu lên Supabase PostgreSQL!');
    } finally {
      setIsSyncing(false);
    }
  }, [snapshot]);

  const value = useMemo<AppContextValue>(
    () => ({
      companySettings: snapshot.companySettings,
      templateSettings: snapshot.templateSettings,
      products: snapshot.products,
      partners: snapshot.partners,
      transactions: snapshot.transactions,
      documents: snapshot.documents,
      currentUser,
      isSupabaseConnected,
      isSyncing,
      loginDemoUser,
      loginWithSupabase,
      signUpWithSupabase,
      logout,
      updateCompanySettings,
      updateTemplateSettings,
      upsertProduct,
      deleteProduct,
      upsertPartner,
      deletePartner,
      upsertTransaction,
      deleteTransaction,
      toggleNotApplicableDocType,
      upsertDocument,
      updateDocumentStatus,
      deleteDocument,
      refreshData,
      resetToSeedData,
      importFullBackup,
      pushLocalToSupabase,
    }),
    [
      snapshot,
      currentUser,
      isSupabaseConnected,
      isSyncing,
      loginDemoUser,
      loginWithSupabase,
      signUpWithSupabase,
      logout,
      updateCompanySettings,
      updateTemplateSettings,
      upsertProduct,
      deleteProduct,
      upsertPartner,
      deletePartner,
      upsertTransaction,
      deleteTransaction,
      toggleNotApplicableDocType,
      upsertDocument,
      updateDocumentStatus,
      deleteDocument,
      refreshData,
      resetToSeedData,
      importFullBackup,
      pushLocalToSupabase,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
