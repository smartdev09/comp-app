export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      companies: {
        Row: {
          aliases: string[]
          canonical_name: string
          created_at: string
          id: string
          logo_r2_key: string | null
          logo_updated_at: string | null
          slug: string
        }
        Insert: {
          aliases?: string[]
          canonical_name: string
          created_at?: string
          id?: string
          logo_r2_key?: string | null
          logo_updated_at?: string | null
          slug: string
        }
        Update: {
          aliases?: string[]
          canonical_name?: string
          created_at?: string
          id?: string
          logo_r2_key?: string | null
          logo_updated_at?: string | null
          slug?: string
        }
        Relationships: []
      }
      company_industries: {
        Row: {
          company_id: string
          industry_id: string
        }
        Insert: {
          company_id: string
          industry_id: string
        }
        Update: {
          company_id?: string
          industry_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_industries_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_industries_industry_id_fkey"
            columns: ["industry_id"]
            isOneToOne: false
            referencedRelation: "industries"
            referencedColumns: ["id"]
          },
        ]
      }
      industries: {
        Row: {
          created_at: string
          id: string
          name: string
          slug: string
        }
        Insert: {
          created_at?: string
          id?: string
          name: string
          slug: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          slug?: string
        }
        Relationships: []
      }
      layoff_notifications: {
        Row: {
          layoff_key: string
          recipient_count: number
          sent_at: string
        }
        Insert: {
          layoff_key: string
          recipient_count?: number
          sent_at?: string
        }
        Update: {
          layoff_key?: string
          recipient_count?: number
          sent_at?: string
        }
        Relationships: []
      }
      layoff_reports: {
        Row: {
          company: string
          created_at: string
          details: string
          happened_at: string | null
          id: string
          reviewed_at: string | null
          source_file_key: string | null
          source_url: string | null
        }
        Insert: {
          company: string
          created_at?: string
          details: string
          happened_at?: string | null
          id?: string
          reviewed_at?: string | null
          source_file_key?: string | null
          source_url?: string | null
        }
        Update: {
          company?: string
          created_at?: string
          details?: string
          happened_at?: string | null
          id?: string
          reviewed_at?: string | null
          source_file_key?: string | null
          source_url?: string | null
        }
        Relationships: []
      }
      layoff_subscribers: {
        Row: {
          confirmation_sent_at: string | null
          confirmed_at: string | null
          created_at: string
          email: string
          id: string
          token: string
          unsubscribed_at: string | null
        }
        Insert: {
          confirmation_sent_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          email: string
          id?: string
          token?: string
          unsubscribed_at?: string | null
        }
        Update: {
          confirmation_sent_at?: string | null
          confirmed_at?: string | null
          created_at?: string
          email?: string
          id?: string
          token?: string
          unsubscribed_at?: string | null
        }
        Relationships: []
      }
      email_subscriptions: {
        Row: {
          email: string
          id: string
          subscribed_at: string
          unsubscribed_at: string | null
          user_id: string
        }
        Insert: {
          email: string
          id?: string
          subscribed_at?: string
          unsubscribed_at?: string | null
          user_id: string
        }
        Update: {
          email?: string
          id?: string
          subscribed_at?: string
          unsubscribed_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      roles: {
        Row: {
          aliases: string[]
          canonical_name: string
          created_at: string
          id: string
          slug: string
        }
        Insert: {
          aliases?: string[]
          canonical_name: string
          created_at?: string
          id?: string
          slug: string
        }
        Update: {
          aliases?: string[]
          canonical_name?: string
          created_at?: string
          id?: string
          slug?: string
        }
        Relationships: []
      }
      salary_alerts: {
        Row: {
          city: string | null
          company_id: string | null
          created_at: string
          id: string
          role_id: string | null
          user_id: string
        }
        Insert: {
          city?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          role_id?: string | null
          user_id: string
        }
        Update: {
          city?: string | null
          company_id?: string | null
          created_at?: string
          id?: string
          role_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "salary_alerts_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_alerts_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
      salary_submissions: {
        Row: {
          approved_at: string | null
          city: string
          company_id: string | null
          company_raw: string
          created_at: string
          currency: Database["public"]["Enums"]["salary_currency"]
          education: string | null
          expires_at: string | null
          expiry_reminder_sent_at: string | null
          how_found: string | null
          id: string
          level: Database["public"]["Enums"]["job_level"]
          negotiated: boolean | null
          offer_date: string | null
          rejection_reason: string | null
          role_id: string | null
          role_raw: string
          salary_amount: number
          slip_r2_key: string
          status: Database["public"]["Enums"]["submission_status"]
          submission_type: Database["public"]["Enums"]["submission_type"]
          title: string
          user_id: string
          work_type: Database["public"]["Enums"]["work_type"]
          years_experience: number | null
        }
        Insert: {
          approved_at?: string | null
          city: string
          company_id?: string | null
          company_raw: string
          created_at?: string
          currency?: Database["public"]["Enums"]["salary_currency"]
          education?: string | null
          expires_at?: string | null
          expiry_reminder_sent_at?: string | null
          how_found?: string | null
          id?: string
          level: Database["public"]["Enums"]["job_level"]
          negotiated?: boolean | null
          offer_date?: string | null
          rejection_reason?: string | null
          role_id?: string | null
          role_raw: string
          salary_amount: number
          slip_r2_key: string
          status?: Database["public"]["Enums"]["submission_status"]
          submission_type: Database["public"]["Enums"]["submission_type"]
          title: string
          user_id: string
          work_type: Database["public"]["Enums"]["work_type"]
          years_experience?: number | null
        }
        Update: {
          approved_at?: string | null
          city?: string
          company_id?: string | null
          company_raw?: string
          created_at?: string
          currency?: Database["public"]["Enums"]["salary_currency"]
          education?: string | null
          expires_at?: string | null
          expiry_reminder_sent_at?: string | null
          how_found?: string | null
          id?: string
          level?: Database["public"]["Enums"]["job_level"]
          negotiated?: boolean | null
          offer_date?: string | null
          rejection_reason?: string | null
          role_id?: string | null
          role_raw?: string
          salary_amount?: number
          slip_r2_key?: string
          status?: Database["public"]["Enums"]["submission_status"]
          submission_type?: Database["public"]["Enums"]["submission_type"]
          title?: string
          user_id?: string
          work_type?: Database["public"]["Enums"]["work_type"]
          years_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "salary_submissions_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "salary_submissions_role_id_fkey"
            columns: ["role_id"]
            isOneToOne: false
            referencedRelation: "roles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      job_level: "junior" | "mid" | "senior" | "staff" | "principal"
      salary_currency: "PKR" | "USD" | "EUR"
      submission_status: "pending" | "approved" | "rejected"
      submission_type: "current_salary" | "new_offer" | "salary_increase"
      work_type: "remote" | "hybrid" | "on_site"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      job_level: ["junior", "mid", "senior", "staff", "principal"],
      salary_currency: ["PKR", "USD", "EUR"],
      submission_status: ["pending", "approved", "rejected"],
      submission_type: ["current_salary", "new_offer", "salary_increase"],
      work_type: ["remote", "hybrid", "on_site"],
    },
  },
} as const
