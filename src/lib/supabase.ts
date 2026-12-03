import { createClient, SupabaseClient } from '@supabase/supabase-js';

const STORAGE_CONFIG_KEY = 'tt_cms_supabase_config_v1';

export interface SupabaseRuntimeConfig {
  url: string;
  anonKey: string;
  enabled: boolean;
}

export function getSupabaseConfig(): SupabaseRuntimeConfig {
  try {
    const saved = localStorage.getItem(STORAGE_CONFIG_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as SupabaseRuntimeConfig;
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    }
  } catch {
    // ignore storage parse issues
  }

  const envUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const envKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

  const isValidEnv =
    Boolean(envUrl) &&
    Boolean(envKey) &&
    !envUrl?.includes('your-project-id') &&
    !envKey?.includes('your-supabase-anon-key');

  return {
    url: isValidEnv ? envUrl! : '',
    anonKey: isValidEnv ? envKey! : '',
    enabled: isValidEnv,
  };
}

let cachedClient: SupabaseClient | null = null;
let cachedKeySignature = '';

export function getSupabaseClient(): SupabaseClient | null {
  const cfg = getSupabaseConfig();
  if (!cfg.enabled || !cfg.url || !cfg.anonKey) {
    return null;
  }

  const sig = `${cfg.url}::${cfg.anonKey}`;
  if (cachedClient && cachedKeySignature === sig) {
    return cachedClient;
  }

  cachedClient = createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
    },
  });
  cachedKeySignature = sig;
  return cachedClient;
}

export function saveSupabaseConfig(config: SupabaseRuntimeConfig): void {
  localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config));
  cachedClient = null;
  cachedKeySignature = '';
}

export function clearSupabaseConfig(): void {
  localStorage.removeItem(STORAGE_CONFIG_KEY);
  cachedClient = null;
  cachedKeySignature = '';
}
