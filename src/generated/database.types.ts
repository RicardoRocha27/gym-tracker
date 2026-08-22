export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  public: {
    Tables: {
      exercise_favourites: {
        Row: {
          created_at: string
          exercise_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "exercise_favourites_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      exercises: {
        Row: {
          alt_name: string | null
          category: Database["public"]["Enums"]["exercise_category"]
          created_at: string
          default_rest_seconds: number
          equipment: string
          force: string | null
          id: string
          images: string[]
          instructions: string[]
          is_unilateral: boolean
          level: string | null
          mechanic: string | null
          name: string
          notes: string | null
          owner_id: string | null
          primary_muscles: string[]
          secondary_muscles: string[]
          slug: string | null
          tracking_format: Database["public"]["Enums"]["tracking_format"]
          updated_at: string
        }
        Insert: {
          alt_name?: string | null
          category: Database["public"]["Enums"]["exercise_category"]
          created_at?: string
          default_rest_seconds?: number
          equipment?: string
          force?: string | null
          id?: string
          images?: string[]
          instructions?: string[]
          is_unilateral?: boolean
          level?: string | null
          mechanic?: string | null
          name: string
          notes?: string | null
          owner_id?: string | null
          primary_muscles?: string[]
          secondary_muscles?: string[]
          slug?: string | null
          tracking_format: Database["public"]["Enums"]["tracking_format"]
          updated_at?: string
        }
        Update: {
          alt_name?: string | null
          category?: Database["public"]["Enums"]["exercise_category"]
          created_at?: string
          default_rest_seconds?: number
          equipment?: string
          force?: string | null
          id?: string
          images?: string[]
          instructions?: string[]
          is_unilateral?: boolean
          level?: string | null
          mechanic?: string | null
          name?: string
          notes?: string | null
          owner_id?: string | null
          primary_muscles?: string[]
          secondary_muscles?: string[]
          slug?: string | null
          tracking_format?: Database["public"]["Enums"]["tracking_format"]
          updated_at?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          default_rest_seconds: number
          display_name: string | null
          experience: Database["public"]["Enums"]["experience_level"] | null
          goal: Database["public"]["Enums"]["training_goal"] | null
          id: string
          locale: string
          time_zone: string
          training_days_per_week: number | null
          unit_length: Database["public"]["Enums"]["length_unit"]
          unit_weight: Database["public"]["Enums"]["weight_unit"]
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          default_rest_seconds?: number
          display_name?: string | null
          experience?: Database["public"]["Enums"]["experience_level"] | null
          goal?: Database["public"]["Enums"]["training_goal"] | null
          id: string
          locale?: string
          time_zone?: string
          training_days_per_week?: number | null
          unit_length?: Database["public"]["Enums"]["length_unit"]
          unit_weight?: Database["public"]["Enums"]["weight_unit"]
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          default_rest_seconds?: number
          display_name?: string | null
          experience?: Database["public"]["Enums"]["experience_level"] | null
          goal?: Database["public"]["Enums"]["training_goal"] | null
          id?: string
          locale?: string
          time_zone?: string
          training_days_per_week?: number | null
          unit_length?: Database["public"]["Enums"]["length_unit"]
          unit_weight?: Database["public"]["Enums"]["weight_unit"]
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
    }
    Enums: {
      exercise_category:
        | "strength"
        | "stretching"
        | "plyometrics"
        | "powerlifting"
        | "olympic_weightlifting"
        | "strongman"
        | "cardio"
      experience_level: "beginner" | "intermediate" | "advanced"
      length_unit: "cm" | "in"
      tracking_format:
        | "weight_reps"
        | "reps"
        | "time"
        | "distance_time"
        | "assisted_weight"
      training_goal:
        | "strength"
        | "muscle_gain"
        | "weight_loss"
        | "general_fitness"
        | "endurance"
      weight_unit: "kg" | "lb"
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
  public: {
    Enums: {
      exercise_category: [
        "strength",
        "stretching",
        "plyometrics",
        "powerlifting",
        "olympic_weightlifting",
        "strongman",
        "cardio",
      ],
      experience_level: ["beginner", "intermediate", "advanced"],
      length_unit: ["cm", "in"],
      tracking_format: [
        "weight_reps",
        "reps",
        "time",
        "distance_time",
        "assisted_weight",
      ],
      training_goal: [
        "strength",
        "muscle_gain",
        "weight_loss",
        "general_fitness",
        "endurance",
      ],
      weight_unit: ["kg", "lb"],
    },
  },
} as const

