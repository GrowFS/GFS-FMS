/**
 * Supabase-generated types belong here.
 * Run: npx supabase gen types typescript --project-id <ref> > src/types/database.ts
 * after applying migrations.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      organization_members: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          role: string;
          department_id: string | null;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          role: string;
          department_id?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          user_id?: string;
          role?: string;
          department_id?: string | null;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      departments: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      invitations: {
        Row: {
          id: string;
          organization_id: string;
          email: string;
          role: string;
          invited_by: string;
          token_hash: string;
          expires_at: string;
          accepted_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          email: string;
          role: string;
          invited_by: string;
          token_hash: string;
          expires_at: string;
          accepted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          email?: string;
          role?: string;
          invited_by?: string;
          token_hash?: string;
          expires_at?: string;
          accepted_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      organizations: {
        Row: {
          id: string;
          name: string;
          slug: string;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      platform_admins: {
        Row: {
          user_id: string;
          created_at: string;
        };
        Insert: {
          user_id: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      process_templates: {
        Row: {
          id: string;
          organization_id: string;
          name: string;
          description: string | null;
          is_active: boolean;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          name: string;
          description?: string | null;
          is_active?: boolean;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          name?: string;
          description?: string | null;
          is_active?: boolean;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      process_template_versions: {
        Row: {
          id: string;
          organization_id: string;
          process_template_id: string;
          version_number: number;
          status: string;
          published_at: string | null;
          published_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          process_template_id: string;
          version_number: number;
          status?: string;
          published_at?: string | null;
          published_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          process_template_id?: string;
          version_number?: number;
          status?: string;
          published_at?: string | null;
          published_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      process_template_dependencies: {
        Row: {
          id: string;
          organization_id: string;
          process_template_version_id: string;
          predecessor_task_id: string;
          successor_task_id: string;
          dependency_type: string;
          logic_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          process_template_version_id: string;
          predecessor_task_id: string;
          successor_task_id: string;
          dependency_type?: string;
          logic_type?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          process_template_version_id?: string;
          predecessor_task_id?: string;
          successor_task_id?: string;
          dependency_type?: string;
          logic_type?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      process_template_tasks: {
        Row: {
          id: string;
          organization_id: string;
          process_template_version_id: string;
          title: string;
          description: string | null;
          sort_order: number;
          estimated_effort_hours: number | null;
          default_duration_days: number | null;
          default_assignee_id: string | null;
          default_target_days: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          process_template_version_id: string;
          title: string;
          description?: string | null;
          sort_order?: number;
          estimated_effort_hours?: number | null;
          default_duration_days?: number | null;
          default_assignee_id?: string | null;
          default_target_days?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          process_template_version_id?: string;
          title?: string;
          description?: string | null;
          sort_order?: number;
          estimated_effort_hours?: number | null;
          default_duration_days?: number | null;
          default_assignee_id?: string | null;
          default_target_days?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      process_instances: {
        Row: {
          id: string;
          organization_id: string;
          process_template_version_id: string;
          name: string;
          status: string;
          process_manager_id: string | null;
          planned_start_at: string | null;
          planned_end_at: string | null;
          forecast_start_at: string | null;
          forecast_end_at: string | null;
          actual_start_at: string | null;
          actual_end_at: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          process_template_version_id: string;
          name: string;
          status?: string;
          process_manager_id?: string | null;
          planned_start_at?: string | null;
          planned_end_at?: string | null;
          forecast_start_at?: string | null;
          forecast_end_at?: string | null;
          actual_start_at?: string | null;
          actual_end_at?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          process_template_version_id?: string;
          name?: string;
          status?: string;
          process_manager_id?: string | null;
          planned_start_at?: string | null;
          planned_end_at?: string | null;
          forecast_start_at?: string | null;
          forecast_end_at?: string | null;
          actual_start_at?: string | null;
          actual_end_at?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      tasks: {
        Row: {
          id: string;
          organization_id: string;
          process_instance_id: string;
          process_template_task_id: string | null;
          title: string;
          description: string | null;
          status: string;
          planned_start_at: string | null;
          planned_end_at: string | null;
          forecast_start_at: string | null;
          forecast_end_at: string | null;
          actual_start_at: string | null;
          actual_end_at: string | null;
          committed_deadline_at: string | null;
          estimated_effort_hours: number | null;
          actual_effort_hours: number | null;
          is_blocked: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          process_instance_id: string;
          process_template_task_id?: string | null;
          title: string;
          description?: string | null;
          status?: string;
          planned_start_at?: string | null;
          planned_end_at?: string | null;
          forecast_start_at?: string | null;
          forecast_end_at?: string | null;
          actual_start_at?: string | null;
          actual_end_at?: string | null;
          committed_deadline_at?: string | null;
          estimated_effort_hours?: number | null;
          actual_effort_hours?: number | null;
          is_blocked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          process_instance_id?: string;
          process_template_task_id?: string | null;
          title?: string;
          description?: string | null;
          status?: string;
          planned_start_at?: string | null;
          planned_end_at?: string | null;
          forecast_start_at?: string | null;
          forecast_end_at?: string | null;
          actual_start_at?: string | null;
          actual_end_at?: string | null;
          committed_deadline_at?: string | null;
          estimated_effort_hours?: number | null;
          actual_effort_hours?: number | null;
          is_blocked?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      task_assignments: {
        Row: {
          id: string;
          organization_id: string;
          task_id: string;
          assignee_id: string;
          assigned_by: string | null;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          task_id: string;
          assignee_id: string;
          assigned_by?: string | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          task_id?: string;
          assignee_id?: string;
          assigned_by?: string | null;
          is_primary?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      task_status_history: {
        Row: {
          id: string;
          organization_id: string;
          task_id: string;
          from_status: string | null;
          to_status: string;
          changed_by: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          task_id: string;
          from_status?: string | null;
          to_status: string;
          changed_by: string;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          task_id?: string;
          from_status?: string | null;
          to_status?: string;
          changed_by?: string;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      task_dependencies: {
        Row: {
          id: string;
          organization_id: string;
          process_instance_id: string;
          predecessor_task_id: string;
          successor_task_id: string;
          dependency_type: string;
          logic_type: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          process_instance_id: string;
          predecessor_task_id: string;
          successor_task_id: string;
          dependency_type?: string;
          logic_type?: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          process_instance_id?: string;
          predecessor_task_id?: string;
          successor_task_id?: string;
          dependency_type?: string;
          logic_type?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          organization_id: string;
          user_id: string;
          type: string;
          title: string;
          body: string | null;
          payload: Record<string, unknown>;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          user_id: string;
          type: string;
          title: string;
          body?: string | null;
          payload?: Record<string, unknown>;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          user_id?: string;
          type?: string;
          title?: string;
          body?: string | null;
          payload?: Record<string, unknown>;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
