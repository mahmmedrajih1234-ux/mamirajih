// Supabase configuration for mami Hotel.
// Static deployments read window.mami_SUPABASE_CONFIG, injected from environment variables by the build.

const viteEnv = typeof import.meta !== "undefined" && import.meta.env ? import.meta.env : {};
const staticConfig = typeof window !== "undefined" ? window.mami_SUPABASE_CONFIG || {} : {};

export const supabaseConfig = {
  url: viteEnv.VITE_SUPABASE_URL || viteEnv.NEXT_PUBLIC_SUPABASE_URL || staticConfig.url || "",
  anonKey:
    viteEnv.VITE_SUPABASE_ANON_KEY ||
    viteEnv.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    staticConfig.anonKey ||
    "",
};

export function isSupabaseConfigured() {
  const isPlaceholderUrl = /your-project|example\.supabase\.co/i.test(supabaseConfig.url);
  const isPlaceholderKey = /your-|replace|placeholder|actual-anon-key/i.test(supabaseConfig.anonKey);
  return Boolean(
    supabaseConfig.url &&
    supabaseConfig.anonKey &&
    !isPlaceholderUrl &&
    !isPlaceholderKey
  );
}

export function supabaseSetupMessage() {
  return "Supabase is not configured yet. Set the real VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY values in .env, then rebuild the site.";
}
