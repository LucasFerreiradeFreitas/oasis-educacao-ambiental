/* =========================================================
   CONFIGURAÇÃO DO SUPABASE — OÁSIS EDUCAÇÃO AMBIENTAL
   Substitua os dois valores abaixo pelos dados do seu projeto
   (Project Settings -> API no painel do Supabase).
   ========================================================= */

const SUPABASE_URL = "https://mgymmjoywvgielxzcwya.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_XTDrCRwG0V9ZlsQChtoCDg_PgNzgar3";

const isSupabaseConfigured =
  SUPABASE_URL.startsWith("https://") &&
  !SUPABASE_URL.includes("COLE_SUA_") &&
  !SUPABASE_ANON_KEY.includes("COLE_SUA_");

window.supabaseClient =
  isSupabaseConfigured && window.supabase
    ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
    : null;
