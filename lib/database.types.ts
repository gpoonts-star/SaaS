export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Views: Record<string, never>;
    Functions: Record<string, never>;
    CompositeTypes: Record<string, never>;
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string | null;
          full_name: string;
          role: "super_admin" | "tenant_admin" | "teacher" | "student";
          tenant_id: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email?: string | null;
          full_name: string;
          role?: "super_admin" | "tenant_admin" | "teacher" | "student";
          tenant_id?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string | null;
          full_name?: string;
          role?: "super_admin" | "tenant_admin" | "teacher" | "student";
          tenant_id?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_id_fkey";
            columns: ["id"];
            isOneToOne: true;
            referencedRelation: "users";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "profiles_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
        ];
      };
      pending_users: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: "super_admin" | "tenant_admin" | "teacher" | "student";
          tenant_id: string | null;
          password_hash: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          full_name: string;
          role?: "super_admin" | "tenant_admin" | "teacher" | "student";
          tenant_id?: string | null;
          password_hash: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: "super_admin" | "tenant_admin" | "teacher" | "student";
          tenant_id?: string | null;
          password_hash?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      tenants: {
        Row: {
          id: string;
          name: string;
          slug: string | null;
          region: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug?: string | null;
          region?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string | null;
          region?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      classes: {
        Row: {
          id: string;
          tenant_id: string;
          name: string;
          description: string | null;
          teacher_id: string | null;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          tenant_id: string;
          name: string;
          description?: string | null;
          teacher_id?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          tenant_id?: string;
          name?: string;
          description?: string | null;
          teacher_id?: string | null;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "classes_tenant_id_fkey";
            columns: ["tenant_id"];
            isOneToOne: false;
            referencedRelation: "tenants";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "classes_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      class_enrollments: {
        Row: {
          id: string;
          class_id: string;
          student_id: string;
          enrolled_at: string;
        };
        Insert: {
          id?: string;
          class_id: string;
          student_id: string;
          enrolled_at?: string;
        };
        Update: {
          id?: string;
          class_id?: string;
          student_id?: string;
          enrolled_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "class_enrollments_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "class_enrollments_student_id_fkey";
            columns: ["student_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      games: {
        Row: {
          id: string;
          slug: string;
          title: string;
          description: string | null;
          play_mode: "solo" | "live" | "cooperative";
          icon_key: string | null;
          is_active: boolean;
          sort_order: number;
          config: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          title: string;
          description?: string | null;
          play_mode?: "solo" | "live" | "cooperative";
          icon_key?: string | null;
          is_active?: boolean;
          sort_order?: number;
          config?: Json;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          title?: string;
          description?: string | null;
          play_mode?: "solo" | "live" | "cooperative";
          icon_key?: string | null;
          is_active?: boolean;
          sort_order?: number;
          config?: Json;
          created_at?: string;
        };
        Relationships: [];
      };
      game_levels: {
        Row: {
          id: string;
          game_id: string;
          sort_order: number;
          title: string;
          description: string | null;
          config: Json;
          base_xp: number;
          min_player_level: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          game_id: string;
          sort_order: number;
          title: string;
          description?: string | null;
          config?: Json;
          base_xp?: number;
          min_player_level?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          game_id?: string;
          sort_order?: number;
          title?: string;
          description?: string | null;
          config?: Json;
          base_xp?: number;
          min_player_level?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      xp_level_thresholds: {
        Row: { level: number; xp_required: number };
        Insert: { level: number; xp_required: number };
        Update: { level?: number; xp_required?: number };
        Relationships: [];
      };
      player_stats: {
        Row: {
          user_id: string;
          total_xp: number;
          level: number;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          total_xp?: number;
          level?: number;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          total_xp?: number;
          level?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      game_sessions: {
        Row: {
          id: string;
          game_id: string;
          game_level_id: string | null;
          user_id: string;
          play_mode: "solo" | "live" | "cooperative";
          status: string;
          score: number;
          max_score: number;
          accuracy_pct: number | null;
          rounds_played: number;
          rounds_correct: number;
          duration_ms: number | null;
          xp_earned: number;
          config_snapshot: Json | null;
          live_room_id: string | null;
          started_at: string;
          ended_at: string | null;
        };
        Insert: {
          id?: string;
          game_id: string;
          game_level_id?: string | null;
          user_id: string;
          play_mode: "solo" | "live" | "cooperative";
          status?: string;
          score?: number;
          max_score?: number;
          accuracy_pct?: number | null;
          rounds_played?: number;
          rounds_correct?: number;
          duration_ms?: number | null;
          xp_earned?: number;
          config_snapshot?: Json | null;
          live_room_id?: string | null;
          started_at?: string;
          ended_at?: string | null;
        };
        Update: {
          id?: string;
          game_id?: string;
          game_level_id?: string | null;
          user_id?: string;
          play_mode?: "solo" | "live" | "cooperative";
          status?: string;
          score?: number;
          max_score?: number;
          accuracy_pct?: number | null;
          rounds_played?: number;
          rounds_correct?: number;
          duration_ms?: number | null;
          xp_earned?: number;
          config_snapshot?: Json | null;
          live_room_id?: string | null;
          started_at?: string;
          ended_at?: string | null;
        };
        Relationships: [];
      };
      game_level_progress: {
        Row: {
          user_id: string;
          game_level_id: string;
          best_score: number;
          best_accuracy_pct: number | null;
          attempts: number;
          completed: boolean;
          first_completed_at: string | null;
          last_played_at: string | null;
        };
        Insert: {
          user_id: string;
          game_level_id: string;
          best_score?: number;
          best_accuracy_pct?: number | null;
          attempts?: number;
          completed?: boolean;
          first_completed_at?: string | null;
          last_played_at?: string | null;
        };
        Update: {
          user_id?: string;
          game_level_id?: string;
          best_score?: number;
          best_accuracy_pct?: number | null;
          attempts?: number;
          completed?: boolean;
          first_completed_at?: string | null;
          last_played_at?: string | null;
        };
        Relationships: [];
      };
      stroop_flex_attempt_history: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          game_level_id: string;
          level_sort_order: number;
          played_at: string;
          score: number;
          max_score: number;
          accuracy_pct: number;
          rounds_played: number;
          rounds_correct: number;
          congruent_correct: number;
          congruent_total: number;
          incongruent_correct: number;
          incongruent_total: number;
          timeout_count: number;
          avg_response_ms: number | null;
          duration_ms: number;
          xp_earned: number;
          passed: boolean;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          game_level_id: string;
          level_sort_order: number;
          played_at?: string;
          score: number;
          max_score: number;
          accuracy_pct: number;
          rounds_played: number;
          rounds_correct: number;
          congruent_correct?: number;
          congruent_total?: number;
          incongruent_correct?: number;
          incongruent_total?: number;
          timeout_count?: number;
          avg_response_ms?: number | null;
          duration_ms: number;
          xp_earned: number;
          passed: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["stroop_flex_attempt_history"]["Insert"]>;
        Relationships: [];
      };
      spatial_rotation_attempt_history: {
        Row: {
          id: string;
          session_id: string;
          user_id: string;
          game_level_id: string;
          level_sort_order: number;
          played_at: string;
          score: number;
          max_score: number;
          accuracy_pct: number;
          rounds_played: number;
          rounds_correct: number;
          grid_size: number;
          rot90_correct: number;
          rot90_total: number;
          rot180_correct: number;
          rot180_total: number;
          rot270_correct: number;
          rot270_total: number;
          timeout_count: number;
          avg_response_ms: number | null;
          duration_ms: number;
          xp_earned: number;
          passed: boolean;
        };
        Insert: {
          id?: string;
          session_id: string;
          user_id: string;
          game_level_id: string;
          level_sort_order: number;
          played_at?: string;
          score: number;
          max_score: number;
          accuracy_pct: number;
          rounds_played: number;
          rounds_correct: number;
          grid_size: number;
          rot90_correct?: number;
          rot90_total?: number;
          rot180_correct?: number;
          rot180_total?: number;
          rot270_correct?: number;
          rot270_total?: number;
          timeout_count?: number;
          avg_response_ms?: number | null;
          duration_ms: number;
          xp_earned: number;
          passed: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["spatial_rotation_attempt_history"]["Insert"]>;
        Relationships: [];
      };
    };
    Enums: {
      user_role: "super_admin" | "tenant_admin" | "teacher" | "student";
      game_play_mode: "solo" | "live" | "cooperative";
    };
  };
};

export type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
export type ProfileInsert = Database["public"]["Tables"]["profiles"]["Insert"];
