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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      casting_applications: {
        Row: {
          casting_id: string
          created_at: string
          id: string
          message: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          casting_id: string
          created_at?: string
          id?: string
          message?: string | null
          user_id: string
        }
        Update: {
          casting_id?: string
          created_at?: string
          id?: string
          message?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "casting_applications_casting_id_fkey"
            columns: ["casting_id"]
            isOneToOne: false
            referencedRelation: "castings"
            referencedColumns: ["id"]
          },
        ]
      }
      casting_reports: {
        Row: {
          casting_id: string
          created_at: string
          id: string
          reason: string
          reporter_id: string
        }
        ComputedFields: never
        Insert: {
          casting_id: string
          created_at?: string
          id?: string
          reason: string
          reporter_id: string
        }
        Update: {
          casting_id?: string
          created_at?: string
          id?: string
          reason?: string
          reporter_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "casting_reports_casting_id_fkey"
            columns: ["casting_id"]
            isOneToOne: false
            referencedRelation: "castings"
            referencedColumns: ["id"]
          },
        ]
      }
      castings: {
        Row: {
          category: string
          city: string | null
          closed: boolean
          company: string | null
          created_at: string
          deadline: string | null
          description: string | null
          id: string
          interests: string[]
          owner_id: string
          pay: string | null
          requirements: string | null
          target_levels: Database["public"]["Enums"]["model_level"][]
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          city?: string | null
          closed?: boolean
          company?: string | null
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          interests?: string[]
          owner_id: string
          pay?: string | null
          requirements?: string | null
          target_levels?: Database["public"]["Enums"]["model_level"][]
          title: string
        }
        Update: {
          category?: string
          city?: string | null
          closed?: boolean
          company?: string | null
          created_at?: string
          deadline?: string | null
          description?: string | null
          id?: string
          interests?: string[]
          owner_id?: string
          pay?: string | null
          requirements?: string | null
          target_levels?: Database["public"]["Enums"]["model_level"][]
          title?: string
        }
        Relationships: []
      }
      model_contacts: {
        Row: {
          email: string | null
          instagram: string | null
          phone: string | null
          updated_at: string
          user_id: string
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          email?: string | null
          instagram?: string | null
          phone?: string | null
          updated_at?: string
          user_id: string
          whatsapp?: string | null
        }
        Update: {
          email?: string | null
          instagram?: string | null
          phone?: string | null
          updated_at?: string
          user_id?: string
          whatsapp?: string | null
        }
        Relationships: []
      }
      models: {
        Row: {
          age: number | null
          bio: string | null
          city: string | null
          created_at: string
          experience: string | null
          height_cm: number | null
          id: string
          level: Database["public"]["Enums"]["model_level"]
          photos: string[]
          published: boolean
          rate_from: number | null
          rate_notes: string | null
          seeking: string | null
          specialties: string[]
          stage_name: string
          style: string | null
          updated_at: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          age?: number | null
          bio?: string | null
          city?: string | null
          created_at?: string
          experience?: string | null
          height_cm?: number | null
          id?: string
          level?: Database["public"]["Enums"]["model_level"]
          photos?: string[]
          published?: boolean
          rate_from?: number | null
          rate_notes?: string | null
          seeking?: string | null
          specialties?: string[]
          stage_name: string
          style?: string | null
          updated_at?: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          age?: number | null
          bio?: string | null
          city?: string | null
          created_at?: string
          experience?: string | null
          height_cm?: number | null
          id?: string
          level?: Database["public"]["Enums"]["model_level"]
          photos?: string[]
          published?: boolean
          rate_from?: number | null
          rate_notes?: string | null
          seeking?: string | null
          specialties?: string[]
          stage_name?: string
          style?: string | null
          updated_at?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: []
      }
      profiles: {
        Row: {
          about: string | null
          account_type: string
          city: string | null
          company_name: string | null
          created_at: string
          full_name: string | null
          id: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          account_type?: string
          city?: string | null
          company_name?: string | null
          created_at?: string
          full_name?: string | null
          id: string
          website?: string | null
        }
        Update: {
          about?: string | null
          account_type?: string
          city?: string | null
          company_name?: string | null
          created_at?: string
          full_name?: string | null
          id?: string
          website?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      model_level: "principiante" | "medio" | "avanzado" | "profesional"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      model_level: ["principiante", "medio", "avanzado", "profesional"],
    },
  },
} as const
