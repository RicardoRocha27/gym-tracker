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
      goals: {
        Row: {
          created_at: string
          id: string
          kind: Database["public"]["Enums"]["goal_kind"]
          paused_at: string | null
          period: Database["public"]["Enums"]["goal_period"]
          target: number
          updated_at: string
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          kind: Database["public"]["Enums"]["goal_kind"]
          paused_at?: string | null
          period: Database["public"]["Enums"]["goal_period"]
          target: number
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          kind?: Database["public"]["Enums"]["goal_kind"]
          paused_at?: string | null
          period?: Database["public"]["Enums"]["goal_period"]
          target?: number
          updated_at?: string
          user_id?: string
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
      routine_exercises: {
        Row: {
          created_at: string
          exercise_id: string
          id: string
          notes: string | null
          position: number
          rest_seconds: number | null
          routine_id: string
          updated_at: string
        }
        Insert: {
          created_at?: string
          exercise_id: string
          id?: string
          notes?: string | null
          position: number
          rest_seconds?: number | null
          routine_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          exercise_id?: string
          id?: string
          notes?: string | null
          position?: number
          rest_seconds?: number | null
          routine_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "routine_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "routine_exercises_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
      routine_sets: {
        Row: {
          created_at: string
          id: string
          is_warmup: boolean
          position: number
          routine_exercise_id: string
          target_reps: number | null
          target_seconds: number | null
          target_weight: number | null
        }
        Insert: {
          created_at?: string
          id?: string
          is_warmup?: boolean
          position: number
          routine_exercise_id: string
          target_reps?: number | null
          target_seconds?: number | null
          target_weight?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          is_warmup?: boolean
          position?: number
          routine_exercise_id?: string
          target_reps?: number | null
          target_seconds?: number | null
          target_weight?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "routine_sets_routine_exercise_id_fkey"
            columns: ["routine_exercise_id"]
            isOneToOne: false
            referencedRelation: "routine_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      routines: {
        Row: {
          archived_at: string | null
          created_at: string
          description: string | null
          id: string
          name: string
          position: number
          target_day: number | null
          updated_at: string
          user_id: string
        }
        Insert: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name: string
          position?: number
          target_day?: number | null
          updated_at?: string
          user_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          position?: number
          target_day?: number | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      workout_exercises: {
        Row: {
          created_at: string
          exercise_id: string | null
          exercise_name: string
          id: string
          notes: string | null
          position: number
          rest_seconds: number | null
          tracking_format: Database["public"]["Enums"]["tracking_format"]
          updated_at: string
          workout_id: string
        }
        Insert: {
          created_at?: string
          exercise_id?: string | null
          exercise_name: string
          id?: string
          notes?: string | null
          position: number
          rest_seconds?: number | null
          tracking_format: Database["public"]["Enums"]["tracking_format"]
          updated_at?: string
          workout_id: string
        }
        Update: {
          created_at?: string
          exercise_id?: string | null
          exercise_name?: string
          id?: string
          notes?: string | null
          position?: number
          rest_seconds?: number | null
          tracking_format?: Database["public"]["Enums"]["tracking_format"]
          updated_at?: string
          workout_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_exercises_exercise_id_fkey"
            columns: ["exercise_id"]
            isOneToOne: false
            referencedRelation: "exercises"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "workout_exercises_workout_id_fkey"
            columns: ["workout_id"]
            isOneToOne: false
            referencedRelation: "workouts"
            referencedColumns: ["id"]
          },
        ]
      }
      workout_sets: {
        Row: {
          completed_at: string | null
          created_at: string
          distance_metres: number | null
          id: string
          is_warmup: boolean
          notes: string | null
          position: number
          reps: number | null
          rpe: number | null
          seconds: number | null
          updated_at: string
          weight: number | null
          workout_exercise_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          distance_metres?: number | null
          id?: string
          is_warmup?: boolean
          notes?: string | null
          position: number
          reps?: number | null
          rpe?: number | null
          seconds?: number | null
          updated_at?: string
          weight?: number | null
          workout_exercise_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          distance_metres?: number | null
          id?: string
          is_warmup?: boolean
          notes?: string | null
          position?: number
          reps?: number | null
          rpe?: number | null
          seconds?: number | null
          updated_at?: string
          weight?: number | null
          workout_exercise_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workout_sets_workout_exercise_id_fkey"
            columns: ["workout_exercise_id"]
            isOneToOne: false
            referencedRelation: "workout_exercises"
            referencedColumns: ["id"]
          },
        ]
      }
      workouts: {
        Row: {
          completed_at: string | null
          created_at: string
          id: string
          notes: string | null
          routine_id: string | null
          routine_name: string | null
          started_at: string
          status: Database["public"]["Enums"]["workout_status"]
          updated_at: string
          user_id: string
        }
        Insert: {
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          routine_id?: string | null
          routine_name?: string | null
          started_at?: string
          status?: Database["public"]["Enums"]["workout_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          id?: string
          notes?: string | null
          routine_id?: string | null
          routine_name?: string | null
          started_at?: string
          status?: Database["public"]["Enums"]["workout_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workouts_routine_id_fkey"
            columns: ["routine_id"]
            isOneToOne: false
            referencedRelation: "routines"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_exercise_history: {
        Args: { p_exercise_id: string }
        Returns: {
          best_e1rm: number
          best_reps: number
          best_seconds: number
          best_weight: number
          performed_at: string
          sets: number
          volume: number
          workout_id: string
        }[]
      }
      get_last_performance: {
        Args: { p_workout_id: string }
        Returns: {
          exercise_id: string
          performed_at: string
          sets: Json
        }[]
      }
      get_workout_prs: {
        Args: { p_workout_id: string }
        Returns: {
          exercise_id: string
          exercise_name: string
          kind: string
          previous_best: number
          value: number
        }[]
      }
      list_trained_exercises: {
        Args: never
        Returns: {
          exercise_id: string
          exercise_name: string
          last_performed_at: string
          sessions: number
          tracking_format: Database["public"]["Enums"]["tracking_format"]
        }[]
      }
      save_routine: { Args: { payload: Json }; Returns: string }
      show_limit: { Args: never; Returns: number }
      show_trgm: { Args: { "": string }; Returns: string[] }
      start_workout: {
        Args: { p_routine_id?: string; p_workout_id: string }
        Returns: string
      }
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
      goal_kind: "workout_count"
      goal_period: "week"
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
      workout_status: "active" | "completed" | "abandoned"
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
      goal_kind: ["workout_count"],
      goal_period: ["week"],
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
      workout_status: ["active", "completed", "abandoned"],
    },
  },
} as const

