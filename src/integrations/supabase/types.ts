export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.1";
  };
  public: {
    Tables: {
      templates: {
        Row: {
          id: number;
          name: string;
          category: "resume" | "portfolio" | "coverletter";
          subcategory: "ats" | "modern" | "simple" | "creative" | null;
          price: number;
          status: "active" | "inactive";
          image: string | null;
          downloads: number;
          rating: number;
          description: string | null;
          template_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          category: "resume" | "portfolio" | "coverletter";
          subcategory?: "ats" | "modern" | "simple" | "creative" | null;
          price?: number;
          status?: "active" | "inactive";
          image?: string | null;
          downloads?: number;
          rating?: number;
          description?: string | null;
          template_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          category?: "resume" | "portfolio" | "coverletter";
          subcategory?: "ats" | "modern" | "simple" | "creative" | null;
          price?: number;
          status?: "active" | "inactive";
          image?: string | null;
          downloads?: number;
          rating?: number;
          description?: string | null;
          template_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      testimonials: {
        Row: {
          id: number;
          name: string;
          role: string | null;
          company: string | null;
          content: string | null;
          avatar: string | null;
          rating: number;
          featured: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          name: string;
          role?: string | null;
          company?: string | null;
          content?: string | null;
          avatar?: string | null;
          rating?: number;
          featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          name?: string;
          role?: string | null;
          company?: string | null;
          content?: string | null;
          avatar?: string | null;
          rating?: number;
          featured?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      banners: {
        Row: {
          id: number;
          title: string;
          description: string | null;
          link: string | null;
          active: boolean;
          position: number;
          image: string | null;
          condition: "first_order" | "everyone" | "third_order" | null;
          button_name: string | null;
          offer_price: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          title: string;
          description?: string | null;
          link?: string | null;
          active?: boolean;
          position?: number;
          image?: string | null;
          condition?: "first_order" | "everyone" | "third_order" | null;
          button_name?: string | null;
          offer_price?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          title?: string;
          description?: string | null;
          link?: string | null;
          active?: boolean;
          position?: number;
          image?: string | null;
          condition?: "first_order" | "everyone" | "third_order" | null;
          button_name?: string | null;
          offer_price?: number | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      pricing: {
        Row: {
          id: number;
          category: "cv" | "cover" | "portfolio";
          basic: number;
          standard: number;
          premium: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: number;
          category: "cv" | "cover" | "portfolio";
          basic?: number;
          standard?: number;
          premium?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: number;
          category?: "cv" | "cover" | "portfolio";
          basic?: number;
          standard?: number;
          premium?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type InsertTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type UpdateTables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];

export type Template = Tables<"templates">;
export type Testimonial = Tables<"testimonials">;
export type Banner = Tables<"banners">;
export type Pricing = Tables<"pricing">;
