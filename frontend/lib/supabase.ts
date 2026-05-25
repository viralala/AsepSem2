import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

// Singleton client for client-side use
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Database = {
  public: {
    Tables: {
      api_cache: {
        Row: {
          id: number;
          cache_key: string;
          namespace: string;
          value: unknown;
          created_at: string;
          expires_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["api_cache"]["Row"], "id">;
        Update: Partial<Database["public"]["Tables"]["api_cache"]["Insert"]>;
      };
      user_favorites: {
        Row: {
          id: number;
          user_id: string;
          gene_id: string;
          gene_symbol: string;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["user_favorites"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["user_favorites"]["Insert"]>;
      };
    };
  };
};
