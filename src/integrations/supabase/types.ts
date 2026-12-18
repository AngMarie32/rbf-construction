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
    PostgrestVersion: "13.0.5"
  }
  public: {
    Tables: {
      analytics_report_subscriptions: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          day_of_month: number | null
          day_of_week: number
          enabled: boolean
          frequency: string
          hour: number
          id: string
          last_sent_at: string | null
          name: string
          next_send_at: string | null
          recipients: string[]
          run_at: string | null
          subject_override: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          day_of_month?: number | null
          day_of_week?: number
          enabled?: boolean
          frequency?: string
          hour?: number
          id?: string
          last_sent_at?: string | null
          name?: string
          next_send_at?: string | null
          recipients?: string[]
          run_at?: string | null
          subject_override?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          day_of_month?: number | null
          day_of_week?: number
          enabled?: boolean
          frequency?: string
          hour?: number
          id?: string
          last_sent_at?: string | null
          name?: string
          next_send_at?: string | null
          recipients?: string[]
          run_at?: string | null
          subject_override?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          key: string
          updated_at: string
          updated_by: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          updated_by?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      bid_invitation_documents: {
        Row: {
          bid_invitation_id: string | null
          created_at: string
          document_id: string | null
          id: string
        }
        ComputedFields: never
        Insert: {
          bid_invitation_id?: string | null
          created_at?: string
          document_id?: string | null
          id?: string
        }
        Update: {
          bid_invitation_id?: string | null
          created_at?: string
          document_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bid_invitation_documents_bid_invitation_id_fkey"
            columns: ["bid_invitation_id"]
            isOneToOne: false
            referencedRelation: "bid_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_invitation_documents_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_invitation_recipients: {
        Row: {
          bid_invitation_id: string | null
          created_at: string
          id: string
          opened_at: string | null
          responded_at: string | null
          sent_at: string | null
          status: string
          subcontractor_id: string | null
        }
        ComputedFields: never
        Insert: {
          bid_invitation_id?: string | null
          created_at?: string
          id?: string
          opened_at?: string | null
          responded_at?: string | null
          sent_at?: string | null
          status?: string
          subcontractor_id?: string | null
        }
        Update: {
          bid_invitation_id?: string | null
          created_at?: string
          id?: string
          opened_at?: string | null
          responded_at?: string | null
          sent_at?: string | null
          status?: string
          subcontractor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_invitation_recipients_bid_invitation_id_fkey"
            columns: ["bid_invitation_id"]
            isOneToOne: false
            referencedRelation: "bid_invitations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_invitation_recipients_subcontractor_id_fkey"
            columns: ["subcontractor_id"]
            isOneToOne: false
            referencedRelation: "subcontractors"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_invitations: {
        Row: {
          bid_package_id: string | null
          created_at: string
          due_date: string | null
          id: string
          message: string | null
          sent_at: string | null
          status: string
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bid_package_id?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          message?: string | null
          sent_at?: string | null
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          bid_package_id?: string | null
          created_at?: string
          due_date?: string | null
          id?: string
          message?: string | null
          sent_at?: string | null
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bid_invitations_bid_package_id_fkey"
            columns: ["bid_package_id"]
            isOneToOne: false
            referencedRelation: "bid_packages"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_items: {
        Row: {
          category: string
          created_at: string | null
          description: string
          division: string | null
          id: string
          markup_pct: number
          project_id: string
          quantity: number
          source_estimate_id: string | null
          source_estimate_line_id: string | null
          subcategory: string | null
          template_id: string | null
          total: number | null
          unit: string | null
          unit_cost: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string | null
          description: string
          division?: string | null
          id?: string
          markup_pct?: number
          project_id: string
          quantity?: number
          source_estimate_id?: string | null
          source_estimate_line_id?: string | null
          subcategory?: string | null
          template_id?: string | null
          total?: never
          unit?: string | null
          unit_cost?: number
          updated_at?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string
          division?: string | null
          id?: string
          markup_pct?: number
          project_id?: string
          quantity?: number
          source_estimate_id?: string | null
          source_estimate_line_id?: string | null
          subcategory?: string | null
          template_id?: string | null
          total?: never
          unit?: string | null
          unit_cost?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_items_source_estimate_id_fkey"
            columns: ["source_estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_items_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "bid_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_package_items: {
        Row: {
          bid_package_id: string | null
          category: string
          created_at: string | null
          description: string
          document_id: string | null
          estimated_cost: number | null
          id: string
          quantity: number
          unit: string | null
        }
        ComputedFields: never
        Insert: {
          bid_package_id?: string | null
          category: string
          created_at?: string | null
          description: string
          document_id?: string | null
          estimated_cost?: number | null
          id?: string
          quantity?: number
          unit?: string | null
        }
        Update: {
          bid_package_id?: string | null
          category?: string
          created_at?: string | null
          description?: string
          document_id?: string | null
          estimated_cost?: number | null
          id?: string
          quantity?: number
          unit?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_package_items_bid_package_id_fkey"
            columns: ["bid_package_id"]
            isOneToOne: false
            referencedRelation: "bid_packages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bid_package_items_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "documents"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_packages: {
        Row: {
          created_at: string | null
          description: string | null
          due_date: string | null
          estimated_value: number | null
          id: string
          name: string
          project_id: string | null
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          estimated_value?: number | null
          id?: string
          name: string
          project_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          estimated_value?: number | null
          id?: string
          name?: string
          project_id?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_packages_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_settings: {
        Row: {
          contingency_percentage: number | null
          created_at: string
          id: string
          include_tax: boolean | null
          markup_percentage: number | null
          project_id: string
          round_to_nearest: number | null
          tax_percentage: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contingency_percentage?: number | null
          created_at?: string
          id?: string
          include_tax?: boolean | null
          markup_percentage?: number | null
          project_id: string
          round_to_nearest?: number | null
          tax_percentage?: number | null
          updated_at?: string
        }
        Update: {
          contingency_percentage?: number | null
          created_at?: string
          id?: string
          include_tax?: boolean | null
          markup_percentage?: number | null
          project_id?: string
          round_to_nearest?: number | null
          tax_percentage?: number | null
          updated_at?: string
        }
        Relationships: []
      }
      bid_template_items: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          markup_pct: number
          quantity: number
          sort_order: number
          subcategory: string | null
          template_id: string | null
          unit: string | null
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          description: string
          id?: string
          markup_pct?: number
          quantity?: number
          sort_order?: number
          subcategory?: string | null
          template_id?: string | null
          unit?: string | null
          unit_cost?: number | null
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          markup_pct?: number
          quantity?: number
          sort_order?: number
          subcategory?: string | null
          template_id?: string | null
          unit?: string | null
          unit_cost?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "bid_template_items_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "bid_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      bid_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_default: boolean | null
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      billing_line_items: {
        Row: {
          billing_id: string
          created_at: string
          description: string
          id: string
          quantity: number
          sov_item_id: string | null
          total_amount: number | null
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          billing_id: string
          created_at?: string
          description: string
          id?: string
          quantity?: number
          sov_item_id?: string | null
          total_amount?: never
          unit_price?: number
        }
        Update: {
          billing_id?: string
          created_at?: string
          description?: string
          id?: string
          quantity?: number
          sov_item_id?: string | null
          total_amount?: never
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "billing_line_items_billing_id_fkey"
            columns: ["billing_id"]
            isOneToOne: false
            referencedRelation: "project_billing"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "billing_line_items_sov_item_id_fkey"
            columns: ["sov_item_id"]
            isOneToOne: false
            referencedRelation: "sov_items"
            referencedColumns: ["id"]
          },
        ]
      }
      blueprint_analyses: {
        Row: {
          bid_document_urls: NonNullable<Json>
          created_at: string
          error: string | null
          file_name: string
          file_type: string | null
          file_url: string
          id: string
          notes: string | null
          project_id: string | null
          result: Json | null
          selected_categories: string[]
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          bid_document_urls?: NonNullable<Json>
          created_at?: string
          error?: string | null
          file_name: string
          file_type?: string | null
          file_url: string
          id?: string
          notes?: string | null
          project_id?: string | null
          result?: Json | null
          selected_categories?: string[]
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bid_document_urls?: NonNullable<Json>
          created_at?: string
          error?: string | null
          file_name?: string
          file_type?: string | null
          file_url?: string
          id?: string
          notes?: string | null
          project_id?: string | null
          result?: Json | null
          selected_categories?: string[]
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blueprint_analyses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_alerts: {
        Row: {
          acknowledged_at: string | null
          acknowledged_by: string | null
          alert_type: string
          created_at: string
          current_percentage: number
          id: string
          is_acknowledged: boolean | null
          message: string
          project_id: string
          severity: string | null
          threshold_percentage: number
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          alert_type: string
          created_at?: string
          current_percentage: number
          id?: string
          is_acknowledged?: boolean | null
          message: string
          project_id: string
          severity?: string | null
          threshold_percentage: number
        }
        Update: {
          acknowledged_at?: string | null
          acknowledged_by?: string | null
          alert_type?: string
          created_at?: string
          current_percentage?: number
          id?: string
          is_acknowledged?: boolean | null
          message?: string
          project_id?: string
          severity?: string | null
          threshold_percentage?: number
        }
        Relationships: [
          {
            foreignKeyName: "budget_alerts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_forecasts: {
        Row: {
          confidence_level: number | null
          created_at: string
          forecast_date: string
          forecast_method: string | null
          forecast_month: string
          id: string
          predicted_spend: number
          project_id: string
        }
        ComputedFields: never
        Insert: {
          confidence_level?: number | null
          created_at?: string
          forecast_date: string
          forecast_method?: string | null
          forecast_month: string
          id?: string
          predicted_spend?: number
          project_id: string
        }
        Update: {
          confidence_level?: number | null
          created_at?: string
          forecast_date?: string
          forecast_method?: string | null
          forecast_month?: string
          id?: string
          predicted_spend?: number
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "budget_forecasts_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      budget_variances: {
        Row: {
          actual_amount: number
          category_id: string
          created_at: string
          id: string
          period_end: string
          period_start: string
          planned_amount: number
          project_id: string
          risk_level: string | null
          updated_at: string
          variance_amount: number | null
          variance_percentage: number | null
          variance_reason: string | null
        }
        ComputedFields: never
        Insert: {
          actual_amount?: number
          category_id: string
          created_at?: string
          id?: string
          period_end: string
          period_start: string
          planned_amount?: number
          project_id: string
          risk_level?: string | null
          updated_at?: string
          variance_amount?: never
          variance_percentage?: never
          variance_reason?: string | null
        }
        Update: {
          actual_amount?: number
          category_id?: string
          created_at?: string
          id?: string
          period_end?: string
          period_start?: string
          planned_amount?: number
          project_id?: string
          risk_level?: string | null
          updated_at?: string
          variance_amount?: never
          variance_percentage?: never
          variance_reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "budget_variances_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "budget_variances_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_invoice_folders: {
        Row: {
          color: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          parent_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          created_by: string
          id?: string
          name: string
          parent_id?: string | null
          updated_at?: string
        }
        Update: {
          color?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          parent_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_invoice_folders_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "bulk_invoice_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_invoice_sends: {
        Row: {
          bulk_invoice_id: string
          delivered_at: string | null
          error_message: string | null
          file_path: string | null
          id: string
          last_event_at: string | null
          opened_at: string | null
          resend_id: string | null
          sent_at: string
          sent_to: string
          status: string
        }
        ComputedFields: never
        Insert: {
          bulk_invoice_id: string
          delivered_at?: string | null
          error_message?: string | null
          file_path?: string | null
          id?: string
          last_event_at?: string | null
          opened_at?: string | null
          resend_id?: string | null
          sent_at?: string
          sent_to: string
          status?: string
        }
        Update: {
          bulk_invoice_id?: string
          delivered_at?: string | null
          error_message?: string | null
          file_path?: string | null
          id?: string
          last_event_at?: string | null
          opened_at?: string | null
          resend_id?: string | null
          sent_at?: string
          sent_to?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_invoice_sends_bulk_invoice_id_fkey"
            columns: ["bulk_invoice_id"]
            isOneToOne: false
            referencedRelation: "bulk_invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      bulk_invoices: {
        Row: {
          amount: number | null
          archived_at: string | null
          category: string | null
          cc_emails: string[] | null
          created_at: string
          created_by: string
          file_name: string | null
          file_path: string
          folder_id: string | null
          id: string
          invoice_number: string | null
          last_sent_at: string | null
          message: string | null
          next_send_date: string | null
          notes: string | null
          project_id: string | null
          recipient_email: string
          recipient_name: string
          schedule_type: string
          send_count: number
          status: string
          subject: string | null
          tags: string[] | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number | null
          archived_at?: string | null
          category?: string | null
          cc_emails?: string[] | null
          created_at?: string
          created_by: string
          file_name?: string | null
          file_path: string
          folder_id?: string | null
          id?: string
          invoice_number?: string | null
          last_sent_at?: string | null
          message?: string | null
          next_send_date?: string | null
          notes?: string | null
          project_id?: string | null
          recipient_email: string
          recipient_name: string
          schedule_type?: string
          send_count?: number
          status?: string
          subject?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Update: {
          amount?: number | null
          archived_at?: string | null
          category?: string | null
          cc_emails?: string[] | null
          created_at?: string
          created_by?: string
          file_name?: string | null
          file_path?: string
          folder_id?: string | null
          id?: string
          invoice_number?: string | null
          last_sent_at?: string | null
          message?: string | null
          next_send_date?: string | null
          notes?: string | null
          project_id?: string | null
          recipient_email?: string
          recipient_name?: string
          schedule_type?: string
          send_count?: number
          status?: string
          subject?: string | null
          tags?: string[] | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bulk_invoices_folder_id_fkey"
            columns: ["folder_id"]
            isOneToOne: false
            referencedRelation: "bulk_invoice_folders"
            referencedColumns: ["id"]
          },
        ]
      }
      burn_records: {
        Row: {
          actual_cost: number
          created_at: string | null
          date: string
          id: string
          planned_cost: number
          project_id: string
        }
        ComputedFields: never
        Insert: {
          actual_cost?: number
          created_at?: string | null
          date: string
          id?: string
          planned_cost?: number
          project_id: string
        }
        Update: {
          actual_cost?: number
          created_at?: string | null
          date?: string
          id?: string
          planned_cost?: number
          project_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "burn_records_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      calendar_events: {
        Row: {
          attendees: string[] | null
          created_at: string
          description: string | null
          end_date: string
          id: string
          recurring_days: number[] | null
          recurring_type: string | null
          start_date: string
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendees?: string[] | null
          created_at?: string
          description?: string | null
          end_date: string
          id?: string
          recurring_days?: number[] | null
          recurring_type?: string | null
          start_date: string
          title: string
          type: string
          updated_at?: string
        }
        Update: {
          attendees?: string[] | null
          created_at?: string
          description?: string | null
          end_date?: string
          id?: string
          recurring_days?: number[] | null
          recurring_type?: string | null
          start_date?: string
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      change_orders: {
        Row: {
          amount: number
          created_at: string | null
          date: string
          description: string
          id: string
          number: string
          project_id: string
          status: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string | null
          date: string
          description: string
          id?: string
          number: string
          project_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          date?: string
          description?: string
          id?: string
          number?: string
          project_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "change_orders_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_participants: {
        Row: {
          chat_room_id: string
          id: string
          joined_at: string
          last_read_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_room_id: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id: string
        }
        Update: {
          chat_room_id?: string
          id?: string
          joined_at?: string
          last_read_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "chat_participants_chat_room_id_fkey"
            columns: ["chat_room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_chat_participants_room_id"
            columns: ["chat_room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_chat_participants_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      chat_rooms: {
        Row: {
          context_id: string | null
          context_type: string | null
          created_at: string
          created_by: string
          id: string
          name: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          context_id?: string | null
          context_type?: string | null
          created_at?: string
          created_by: string
          id?: string
          name: string
          type?: string
          updated_at?: string
        }
        Update: {
          context_id?: string | null
          context_type?: string | null
          created_at?: string
          created_by?: string
          id?: string
          name?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_chat_rooms_created_by"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      commitment_items: {
        Row: {
          amount: number
          commitment_id: string
          cost_code_id: string | null
          created_at: string
          description: string
          id: string
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          commitment_id: string
          cost_code_id?: string | null
          created_at?: string
          description: string
          id?: string
          sort_order?: number
          updated_at?: string
        }
        Update: {
          amount?: number
          commitment_id?: string
          cost_code_id?: string | null
          created_at?: string
          description?: string
          id?: string
          sort_order?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "commitment_items_commitment_id_fkey"
            columns: ["commitment_id"]
            isOneToOne: false
            referencedRelation: "commitments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitment_items_cost_code_id_fkey"
            columns: ["cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
        ]
      }
      commitments: {
        Row: {
          approved_changes: number
          commitment_type: string
          created_at: string
          executed_date: string | null
          id: string
          notes: string | null
          number: string | null
          original_amount: number
          project_id: string
          status: string
          subcontractor_id: string | null
          title: string
          updated_at: string
          vendor_name: string | null
        }
        ComputedFields: never
        Insert: {
          approved_changes?: number
          commitment_type?: string
          created_at?: string
          executed_date?: string | null
          id?: string
          notes?: string | null
          number?: string | null
          original_amount?: number
          project_id: string
          status?: string
          subcontractor_id?: string | null
          title: string
          updated_at?: string
          vendor_name?: string | null
        }
        Update: {
          approved_changes?: number
          commitment_type?: string
          created_at?: string
          executed_date?: string | null
          id?: string
          notes?: string | null
          number?: string | null
          original_amount?: number
          project_id?: string
          status?: string
          subcontractor_id?: string | null
          title?: string
          updated_at?: string
          vendor_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "commitments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "commitments_subcontractor_id_fkey"
            columns: ["subcontractor_id"]
            isOneToOne: false
            referencedRelation: "subcontractors"
            referencedColumns: ["id"]
          },
        ]
      }
      companies: {
        Row: {
          address: string | null
          color: string | null
          created_at: string
          email: string | null
          group_id: string | null
          id: string
          is_active: boolean
          logo_url: string | null
          name: string
          phone: string | null
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          color?: string | null
          created_at?: string
          email?: string | null
          group_id?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name: string
          phone?: string | null
          type?: string
          updated_at?: string
        }
        Update: {
          address?: string | null
          color?: string | null
          created_at?: string
          email?: string | null
          group_id?: string | null
          id?: string
          is_active?: boolean
          logo_url?: string | null
          name?: string
          phone?: string | null
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "companies_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "company_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      company_groups: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      company_obligations: {
        Row: {
          amount: number
          company_id: string
          counterparty_name: string
          created_at: string
          description: string | null
          direction: string
          due_date: string | null
          id: string
          kind: string
          notes: string | null
          project_id: string | null
          property_unit_id: string | null
          recurrence: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          company_id: string
          counterparty_name: string
          created_at?: string
          description?: string | null
          direction?: string
          due_date?: string | null
          id?: string
          kind?: string
          notes?: string | null
          project_id?: string | null
          property_unit_id?: string | null
          recurrence?: string
          status?: string
          updated_at?: string
        }
        Update: {
          amount?: number
          company_id?: string
          counterparty_name?: string
          created_at?: string
          description?: string | null
          direction?: string
          due_date?: string | null
          id?: string
          kind?: string
          notes?: string | null
          project_id?: string | null
          property_unit_id?: string | null
          recurrence?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "company_obligations_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "company_obligations_property_unit_id_fkey"
            columns: ["property_unit_id"]
            isOneToOne: false
            referencedRelation: "property_units"
            referencedColumns: ["id"]
          },
        ]
      }
      company_settings: {
        Row: {
          bond_capacity_aggregate: number | null
          bond_capacity_single: number | null
          company_address: string | null
          company_email: string | null
          company_name: string
          company_phone: string | null
          created_at: string | null
          default_contingency_type: string | null
          default_contingency_value: number | null
          default_retainage_rate: number | null
          default_tax_rate: number | null
          hidden_nav_items: string[]
          id: string
          logo_url: string | null
          overhead_percentage: number | null
          profit_margin: number | null
          surety_agent: string | null
          surety_agent_email: string | null
          surety_agent_phone: string | null
          surety_company: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          bond_capacity_aggregate?: number | null
          bond_capacity_single?: number | null
          company_address?: string | null
          company_email?: string | null
          company_name?: string
          company_phone?: string | null
          created_at?: string | null
          default_contingency_type?: string | null
          default_contingency_value?: number | null
          default_retainage_rate?: number | null
          default_tax_rate?: number | null
          hidden_nav_items?: string[]
          id?: string
          logo_url?: string | null
          overhead_percentage?: number | null
          profit_margin?: number | null
          surety_agent?: string | null
          surety_agent_email?: string | null
          surety_agent_phone?: string | null
          surety_company?: string | null
          updated_at?: string | null
        }
        Update: {
          bond_capacity_aggregate?: number | null
          bond_capacity_single?: number | null
          company_address?: string | null
          company_email?: string | null
          company_name?: string
          company_phone?: string | null
          created_at?: string | null
          default_contingency_type?: string | null
          default_contingency_value?: number | null
          default_retainage_rate?: number | null
          default_tax_rate?: number | null
          hidden_nav_items?: string[]
          id?: string
          logo_url?: string | null
          overhead_percentage?: number | null
          profit_margin?: number | null
          surety_agent?: string | null
          surety_agent_email?: string | null
          surety_agent_phone?: string | null
          surety_company?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      cost_codes: {
        Row: {
          code: string
          company_id: string | null
          created_at: string
          division: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          company_id?: string | null
          created_at?: string
          division?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
        }
        Update: {
          code?: string
          company_id?: string | null
          created_at?: string
          division?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_codes_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      cost_database: {
        Row: {
          category: string
          company_id: string | null
          created_at: string
          id: string
          is_active: boolean
          name: string
          notes: string | null
          unit: string
          unit_cost: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          unit?: string
          unit_cost?: number
          updated_at?: string
        }
        Update: {
          category?: string
          company_id?: string | null
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          unit?: string
          unit_cost?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "cost_database_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_log_photos: {
        Row: {
          caption: string | null
          cost_code_id: string | null
          created_at: string
          daily_log_id: string | null
          file_path: string
          id: string
          project_id: string
          taken_at: string
          uploaded_by: string | null
          uploaded_by_name: string | null
        }
        ComputedFields: never
        Insert: {
          caption?: string | null
          cost_code_id?: string | null
          created_at?: string
          daily_log_id?: string | null
          file_path: string
          id?: string
          project_id: string
          taken_at?: string
          uploaded_by?: string | null
          uploaded_by_name?: string | null
        }
        Update: {
          caption?: string | null
          cost_code_id?: string | null
          created_at?: string
          daily_log_id?: string | null
          file_path?: string
          id?: string
          project_id?: string
          taken_at?: string
          uploaded_by?: string | null
          uploaded_by_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_log_photos_cost_code_id_fkey"
            columns: ["cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_log_photos_daily_log_id_fkey"
            columns: ["daily_log_id"]
            isOneToOne: false
            referencedRelation: "daily_logs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_log_photos_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      daily_logs: {
        Row: {
          cost_code_id: string | null
          created_at: string
          created_by: string | null
          created_by_name: string | null
          crew_name: string | null
          delay_cause: string | null
          delays: string | null
          deliveries: string | null
          headcount: number
          hours: number
          id: string
          log_date: string
          project_id: string
          safety_notes: string | null
          temperature_high: number | null
          temperature_low: number | null
          updated_at: string
          visitors: string | null
          weather_summary: string | null
          work_performed: string | null
        }
        ComputedFields: never
        Insert: {
          cost_code_id?: string | null
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          crew_name?: string | null
          delay_cause?: string | null
          delays?: string | null
          deliveries?: string | null
          headcount?: number
          hours?: number
          id?: string
          log_date?: string
          project_id: string
          safety_notes?: string | null
          temperature_high?: number | null
          temperature_low?: number | null
          updated_at?: string
          visitors?: string | null
          weather_summary?: string | null
          work_performed?: string | null
        }
        Update: {
          cost_code_id?: string | null
          created_at?: string
          created_by?: string | null
          created_by_name?: string | null
          crew_name?: string | null
          delay_cause?: string | null
          delays?: string | null
          deliveries?: string | null
          headcount?: number
          hours?: number
          id?: string
          log_date?: string
          project_id?: string
          safety_notes?: string | null
          temperature_high?: number | null
          temperature_low?: number | null
          updated_at?: string
          visitors?: string | null
          weather_summary?: string | null
          work_performed?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "daily_logs_cost_code_id_fkey"
            columns: ["cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "daily_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      documents: {
        Row: {
          archived_at: string | null
          category: string | null
          created_at: string | null
          description: string | null
          file_path: string | null
          file_size: number | null
          id: string
          is_current_version: boolean | null
          is_favorite: boolean
          mime_type: string | null
          name: string
          project_id: string | null
          source_id: string | null
          source_type: string | null
          tags: string[] | null
          updated_at: string | null
          uploaded_by: string | null
          version: number | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          file_path?: string | null
          file_size?: number | null
          id?: string
          is_current_version?: boolean | null
          is_favorite?: boolean
          mime_type?: string | null
          name: string
          project_id?: string | null
          source_id?: string | null
          source_type?: string | null
          tags?: string[] | null
          updated_at?: string | null
          uploaded_by?: string | null
          version?: number | null
        }
        Update: {
          archived_at?: string | null
          category?: string | null
          created_at?: string | null
          description?: string | null
          file_path?: string | null
          file_size?: number | null
          id?: string
          is_current_version?: boolean | null
          is_favorite?: boolean
          mime_type?: string | null
          name?: string
          project_id?: string | null
          source_id?: string | null
          source_type?: string | null
          tags?: string[] | null
          updated_at?: string | null
          uploaded_by?: string | null
          version?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "documents_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      employees: {
        Row: {
          burden_percent: number
          company_id: string | null
          created_at: string
          hourly_rate: number | null
          id: string
          is_active: boolean
          name: string
          notes: string | null
          ot_multiplier: number
          trade: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          burden_percent?: number
          company_id?: string | null
          created_at?: string
          hourly_rate?: number | null
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          ot_multiplier?: number
          trade?: string | null
          updated_at?: string
        }
        Update: {
          burden_percent?: number
          company_id?: string | null
          created_at?: string
          hourly_rate?: number | null
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          ot_multiplier?: number
          trade?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "employees_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment: {
        Row: {
          category: string | null
          created_at: string | null
          depreciation_rate: number | null
          description: string | null
          hourly_rate: number
          id: string
          image: string | null
          insurance_expiry: string | null
          last_inspection_date: string | null
          location: string | null
          name: string
          project_assignment_id: string | null
          purchase_date: string | null
          qr_code: string | null
          specifications: Json | null
          status: string | null
          total_hours_used: number | null
          updated_at: string | null
          value: number | null
          vin_serial_number: string | null
          year: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string | null
          depreciation_rate?: number | null
          description?: string | null
          hourly_rate?: number
          id?: string
          image?: string | null
          insurance_expiry?: string | null
          last_inspection_date?: string | null
          location?: string | null
          name: string
          project_assignment_id?: string | null
          purchase_date?: string | null
          qr_code?: string | null
          specifications?: Json | null
          status?: string | null
          total_hours_used?: number | null
          updated_at?: string | null
          value?: number | null
          vin_serial_number?: string | null
          year?: number | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          depreciation_rate?: number | null
          description?: string | null
          hourly_rate?: number
          id?: string
          image?: string | null
          insurance_expiry?: string | null
          last_inspection_date?: string | null
          location?: string | null
          name?: string
          project_assignment_id?: string | null
          purchase_date?: string | null
          qr_code?: string | null
          specifications?: Json | null
          status?: string | null
          total_hours_used?: number | null
          updated_at?: string | null
          value?: number | null
          vin_serial_number?: string | null
          year?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "equipment_project_assignment_id_fkey"
            columns: ["project_assignment_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_alert_settings: {
        Row: {
          alert_days_before: number
          alert_type: string
          created_at: string
          equipment_id: string
          id: string
          is_active: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          alert_days_before?: number
          alert_type: string
          created_at?: string
          equipment_id: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Update: {
          alert_days_before?: number
          alert_type?: string
          created_at?: string
          equipment_id?: string
          id?: string
          is_active?: boolean
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_alert_settings_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_alerts: {
        Row: {
          acknowledged_at: string | null
          alert_type: string
          created_at: string
          due_date: string | null
          equipment_id: string
          id: string
          is_acknowledged: boolean | null
          message: string
          severity: string
        }
        ComputedFields: never
        Insert: {
          acknowledged_at?: string | null
          alert_type: string
          created_at?: string
          due_date?: string | null
          equipment_id: string
          id?: string
          is_acknowledged?: boolean | null
          message: string
          severity?: string
        }
        Update: {
          acknowledged_at?: string | null
          alert_type?: string
          created_at?: string
          due_date?: string | null
          equipment_id?: string
          id?: string
          is_acknowledged?: boolean | null
          message?: string
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_alerts_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_reservations: {
        Row: {
          created_at: string
          end_date: string
          equipment_id: string
          id: string
          notes: string | null
          project_id: string
          start_date: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_date: string
          equipment_id: string
          id?: string
          notes?: string | null
          project_id: string
          start_date: string
          status?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_date?: string
          equipment_id?: string
          id?: string
          notes?: string | null
          project_id?: string
          start_date?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_reservations_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_reservations_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      equipment_usage_logs: {
        Row: {
          created_at: string
          end_time: string | null
          equipment_id: string
          fuel_consumed: number | null
          hours_used: number | null
          id: string
          operator_name: string | null
          project_id: string | null
          start_time: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_time?: string | null
          equipment_id: string
          fuel_consumed?: number | null
          hours_used?: number | null
          id?: string
          operator_name?: string | null
          project_id?: string | null
          start_time: string
        }
        Update: {
          created_at?: string
          end_time?: string | null
          equipment_id?: string
          fuel_consumed?: number | null
          hours_used?: number | null
          id?: string
          operator_name?: string | null
          project_id?: string | null
          start_time?: string
        }
        Relationships: [
          {
            foreignKeyName: "equipment_usage_logs_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "equipment_usage_logs_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      esign_audit_events: {
        Row: {
          actor_email: string | null
          actor_name: string | null
          created_at: string
          envelope_id: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: Json | null
          signer_id: string | null
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          actor_email?: string | null
          actor_name?: string | null
          created_at?: string
          envelope_id: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          signer_id?: string | null
          user_agent?: string | null
        }
        Update: {
          actor_email?: string | null
          actor_name?: string | null
          created_at?: string
          envelope_id?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: Json | null
          signer_id?: string | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "esign_audit_events_envelope_id_fkey"
            columns: ["envelope_id"]
            isOneToOne: false
            referencedRelation: "esign_envelopes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "esign_audit_events_signer_id_fkey"
            columns: ["signer_id"]
            isOneToOne: false
            referencedRelation: "esign_signers"
            referencedColumns: ["id"]
          },
        ]
      }
      esign_document_types: {
        Row: {
          created_at: string
          created_by: string | null
          id: string
          name: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
        }
        Relationships: []
      }
      esign_envelopes: {
        Row: {
          archived_at: string | null
          certificate_path: string | null
          company: string | null
          completed_at: string | null
          created_at: string
          created_by: string | null
          document_type: string | null
          expires_at: string | null
          id: string
          last_reminder_sent_at: string | null
          message: string | null
          original_pdf_path: string | null
          payment_app_number: string | null
          project_id: string | null
          reminder_cadence_days: number | null
          reminder_count: number
          sent_at: string | null
          signed_pdf_path: string | null
          signing_order: string
          source_id: string | null
          source_type: string | null
          status: string
          title: string
          updated_at: string
          void_reason: string | null
          voided_at: string | null
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          certificate_path?: string | null
          company?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          document_type?: string | null
          expires_at?: string | null
          id?: string
          last_reminder_sent_at?: string | null
          message?: string | null
          original_pdf_path?: string | null
          payment_app_number?: string | null
          project_id?: string | null
          reminder_cadence_days?: number | null
          reminder_count?: number
          sent_at?: string | null
          signed_pdf_path?: string | null
          signing_order?: string
          source_id?: string | null
          source_type?: string | null
          status?: string
          title: string
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
        }
        Update: {
          archived_at?: string | null
          certificate_path?: string | null
          company?: string | null
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          document_type?: string | null
          expires_at?: string | null
          id?: string
          last_reminder_sent_at?: string | null
          message?: string | null
          original_pdf_path?: string | null
          payment_app_number?: string | null
          project_id?: string | null
          reminder_cadence_days?: number | null
          reminder_count?: number
          sent_at?: string | null
          signed_pdf_path?: string | null
          signing_order?: string
          source_id?: string | null
          source_type?: string | null
          status?: string
          title?: string
          updated_at?: string
          void_reason?: string | null
          voided_at?: string | null
        }
        Relationships: []
      }
      esign_fields: {
        Row: {
          created_at: string
          envelope_id: string
          field_type: string
          filled_at: string | null
          height_pct: number
          id: string
          page_number: number
          required: boolean
          signer_id: string | null
          value: string | null
          width_pct: number
          x_pct: number
          y_pct: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          envelope_id: string
          field_type: string
          filled_at?: string | null
          height_pct?: number
          id?: string
          page_number?: number
          required?: boolean
          signer_id?: string | null
          value?: string | null
          width_pct?: number
          x_pct: number
          y_pct: number
        }
        Update: {
          created_at?: string
          envelope_id?: string
          field_type?: string
          filled_at?: string | null
          height_pct?: number
          id?: string
          page_number?: number
          required?: boolean
          signer_id?: string | null
          value?: string | null
          width_pct?: number
          x_pct?: number
          y_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "esign_fields_envelope_id_fkey"
            columns: ["envelope_id"]
            isOneToOne: false
            referencedRelation: "esign_envelopes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "esign_fields_signer_id_fkey"
            columns: ["signer_id"]
            isOneToOne: false
            referencedRelation: "esign_signers"
            referencedColumns: ["id"]
          },
        ]
      }
      esign_recipient_groups: {
        Row: {
          created_at: string
          created_by: string | null
          description: string | null
          id: string
          members: NonNullable<Json>
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          members?: NonNullable<Json>
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          description?: string | null
          id?: string
          members?: NonNullable<Json>
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      esign_signers: {
        Row: {
          access_token: string
          created_at: string
          decline_reason: string | null
          declined_at: string | null
          email: string
          envelope_id: string
          id: string
          ip_address: string | null
          name: string
          notified_at: string | null
          order_index: number
          signature_data: string | null
          signature_type: string | null
          signed_at: string | null
          status: string
          token_expires_at: string | null
          user_agent: string | null
          viewed_at: string | null
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          created_at?: string
          decline_reason?: string | null
          declined_at?: string | null
          email: string
          envelope_id: string
          id?: string
          ip_address?: string | null
          name: string
          notified_at?: string | null
          order_index?: number
          signature_data?: string | null
          signature_type?: string | null
          signed_at?: string | null
          status?: string
          token_expires_at?: string | null
          user_agent?: string | null
          viewed_at?: string | null
        }
        Update: {
          access_token?: string
          created_at?: string
          decline_reason?: string | null
          declined_at?: string | null
          email?: string
          envelope_id?: string
          id?: string
          ip_address?: string | null
          name?: string
          notified_at?: string | null
          order_index?: number
          signature_data?: string | null
          signature_type?: string | null
          signed_at?: string | null
          status?: string
          token_expires_at?: string | null
          user_agent?: string | null
          viewed_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "esign_signers_envelope_id_fkey"
            columns: ["envelope_id"]
            isOneToOne: false
            referencedRelation: "esign_envelopes"
            referencedColumns: ["id"]
          },
        ]
      }
      esign_templates: {
        Row: {
          category: string | null
          created_at: string
          created_by: string | null
          default_fields: Json | null
          description: string | null
          document_type: string | null
          id: string
          is_system: boolean
          name: string
          source_pdf_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          default_fields?: Json | null
          description?: string | null
          document_type?: string | null
          id?: string
          is_system?: boolean
          name: string
          source_pdf_path?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          created_at?: string
          created_by?: string | null
          default_fields?: Json | null
          description?: string | null
          document_type?: string | null
          id?: string
          is_system?: boolean
          name?: string
          source_pdf_path?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      estimate_bids: {
        Row: {
          company_name: string
          created_at: string
          estimate_id: string
          exclusions: string | null
          id: string
          inclusions: string | null
          leveling_additions: number
          leveling_credits: number
          line_id: string | null
          notes: string | null
          raw_amount: number
          recommended: boolean
          trade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_name: string
          created_at?: string
          estimate_id: string
          exclusions?: string | null
          id?: string
          inclusions?: string | null
          leveling_additions?: number
          leveling_credits?: number
          line_id?: string | null
          notes?: string | null
          raw_amount?: number
          recommended?: boolean
          trade: string
          updated_at?: string
        }
        Update: {
          company_name?: string
          created_at?: string
          estimate_id?: string
          exclusions?: string | null
          id?: string
          inclusions?: string | null
          leveling_additions?: number
          leveling_credits?: number
          line_id?: string | null
          notes?: string | null
          raw_amount?: number
          recommended?: boolean
          trade?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estimate_bids_estimate_id_fkey"
            columns: ["estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimate_bids_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "estimate_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      estimate_flags: {
        Row: {
          action: string | null
          created_at: string
          estimate_id: string
          exposure: string | null
          finding: string | null
          id: string
          issue: string
          resolved: boolean
          severity: string
        }
        ComputedFields: never
        Insert: {
          action?: string | null
          created_at?: string
          estimate_id: string
          exposure?: string | null
          finding?: string | null
          id?: string
          issue: string
          resolved?: boolean
          severity?: string
        }
        Update: {
          action?: string | null
          created_at?: string
          estimate_id?: string
          exposure?: string | null
          finding?: string | null
          id?: string
          issue?: string
          resolved?: boolean
          severity?: string
        }
        Relationships: [
          {
            foreignKeyName: "estimate_flags_estimate_id_fkey"
            columns: ["estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
        ]
      }
      estimate_lines: {
        Row: {
          baseline_amount: number
          basis: string | null
          confidence: string
          created_at: string
          estimate_id: string
          group_key: string
          group_name: string
          id: string
          name: string
          override_amount: number | null
          quantity: number | null
          section_name: string
          sort_order: number
          source: string | null
          status: string
          unit: string | null
          unit_cost: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          baseline_amount?: number
          basis?: string | null
          confidence?: string
          created_at?: string
          estimate_id: string
          group_key?: string
          group_name?: string
          id?: string
          name: string
          override_amount?: number | null
          quantity?: number | null
          section_name?: string
          sort_order?: number
          source?: string | null
          status?: string
          unit?: string | null
          unit_cost?: number | null
          updated_at?: string
        }
        Update: {
          baseline_amount?: number
          basis?: string | null
          confidence?: string
          created_at?: string
          estimate_id?: string
          group_key?: string
          group_name?: string
          id?: string
          name?: string
          override_amount?: number | null
          quantity?: number | null
          section_name?: string
          sort_order?: number
          source?: string | null
          status?: string
          unit?: string | null
          unit_cost?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estimate_lines_estimate_id_fkey"
            columns: ["estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
        ]
      }
      estimate_materials: {
        Row: {
          ai_quantity: number | null
          ai_unit_cost: number | null
          ai_waste_pct: number | null
          basis: string | null
          estimate_id: string
          id: string
          item: string
          line_id: string
          quantity: number
          sort_order: number
          unit: string | null
          unit_cost: number
          updated_at: string
          waste_pct: number
        }
        ComputedFields: never
        Insert: {
          ai_quantity?: number | null
          ai_unit_cost?: number | null
          ai_waste_pct?: number | null
          basis?: string | null
          estimate_id: string
          id?: string
          item: string
          line_id: string
          quantity?: number
          sort_order?: number
          unit?: string | null
          unit_cost?: number
          updated_at?: string
          waste_pct?: number
        }
        Update: {
          ai_quantity?: number | null
          ai_unit_cost?: number | null
          ai_waste_pct?: number | null
          basis?: string | null
          estimate_id?: string
          id?: string
          item?: string
          line_id?: string
          quantity?: number
          sort_order?: number
          unit?: string | null
          unit_cost?: number
          updated_at?: string
          waste_pct?: number
        }
        Relationships: [
          {
            foreignKeyName: "estimate_materials_estimate_id_fkey"
            columns: ["estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimate_materials_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "estimate_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      estimate_subcosts: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          line_id: string
          name: string
          note: string | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          line_id: string
          name: string
          note?: string | null
          sort_order?: number
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          line_id?: string
          name?: string
          note?: string | null
          sort_order?: number
        }
        Relationships: [
          {
            foreignKeyName: "estimate_subcosts_line_id_fkey"
            columns: ["line_id"]
            isOneToOne: false
            referencedRelation: "estimate_lines"
            referencedColumns: ["id"]
          },
        ]
      }
      estimates: {
        Row: {
          area_sf: number
          assumptions: NonNullable<Json>
          bond_pct: number
          company_id: string | null
          contingency_pct: number
          created_at: string
          created_by: string | null
          id: string
          location: string | null
          name: string
          notes: string | null
          overhead_pct: number
          profit_pct: number
          project_id: string | null
          scope: Json | null
          scope_summary: string | null
          source_files: NonNullable<Json>
          sov_project_id: string | null
          sov_synced_at: string | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          area_sf?: number
          assumptions?: NonNullable<Json>
          bond_pct?: number
          company_id?: string | null
          contingency_pct?: number
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          name: string
          notes?: string | null
          overhead_pct?: number
          profit_pct?: number
          project_id?: string | null
          scope?: Json | null
          scope_summary?: string | null
          source_files?: NonNullable<Json>
          sov_project_id?: string | null
          sov_synced_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          area_sf?: number
          assumptions?: NonNullable<Json>
          bond_pct?: number
          company_id?: string | null
          contingency_pct?: number
          created_at?: string
          created_by?: string | null
          id?: string
          location?: string | null
          name?: string
          notes?: string | null
          overhead_pct?: number
          profit_pct?: number
          project_id?: string | null
          scope?: Json | null
          scope_summary?: string | null
          source_files?: NonNullable<Json>
          sov_project_id?: string | null
          sov_synced_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "estimates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimates_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "estimates_sov_project_id_fkey"
            columns: ["sov_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      expense_categories: {
        Row: {
          color: string | null
          created_at: string
          id: string
          name: string
          parent_id: string | null
        }
        ComputedFields: never
        Insert: {
          color?: string | null
          created_at?: string
          id?: string
          name: string
          parent_id?: string | null
        }
        Update: {
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          parent_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expense_categories_parent_id_fkey"
            columns: ["parent_id"]
            isOneToOne: false
            referencedRelation: "expense_categories"
            referencedColumns: ["id"]
          },
        ]
      }
      expenses: {
        Row: {
          amount: number
          category: string
          cost_code_id: string | null
          created_at: string
          date: string
          description: string
          external_ref: string | null
          id: string
          import_batch_id: string | null
          project_id: string
          receipt_number: string | null
          source: string
          status: string
          updated_at: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category: string
          cost_code_id?: string | null
          created_at?: string
          date?: string
          description: string
          external_ref?: string | null
          id?: string
          import_batch_id?: string | null
          project_id: string
          receipt_number?: string | null
          source?: string
          status?: string
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          amount?: number
          category?: string
          cost_code_id?: string | null
          created_at?: string
          date?: string
          description?: string
          external_ref?: string | null
          id?: string
          import_batch_id?: string | null
          project_id?: string
          receipt_number?: string | null
          source?: string
          status?: string
          updated_at?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "expenses_cost_code_id_fkey"
            columns: ["cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "qb_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "expenses_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      fleet_report_subscriptions: {
        Row: {
          config: NonNullable<Json>
          created_at: string
          day_of_month: number | null
          day_of_week: number
          enabled: boolean
          frequency: string
          hour: number
          id: string
          last_sent_at: string | null
          name: string
          next_send_at: string | null
          recipients: string[]
          run_at: string | null
          subject_override: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          config?: NonNullable<Json>
          created_at?: string
          day_of_month?: number | null
          day_of_week?: number
          enabled?: boolean
          frequency?: string
          hour?: number
          id?: string
          last_sent_at?: string | null
          name?: string
          next_send_at?: string | null
          recipients?: string[]
          run_at?: string | null
          subject_override?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          config?: NonNullable<Json>
          created_at?: string
          day_of_month?: number | null
          day_of_week?: number
          enabled?: boolean
          frequency?: string
          hour?: number
          id?: string
          last_sent_at?: string | null
          name?: string
          next_send_at?: string | null
          recipients?: string[]
          run_at?: string | null
          subject_override?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      invoice_items: {
        Row: {
          created_at: string | null
          description: string
          id: string
          invoice_id: string | null
          quantity: number
          total: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          invoice_id?: string | null
          quantity?: number
          total?: number
          unit_price?: number
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          invoice_id?: string | null
          quantity?: number
          total?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "invoice_items_invoice_id_fkey"
            columns: ["invoice_id"]
            isOneToOne: false
            referencedRelation: "invoices"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          client_address: string | null
          client_name: string
          created_at: string | null
          due_date: string | null
          id: string
          invoice_date: string
          invoice_number: string
          notes: string | null
          project_id: string | null
          status: string | null
          subtotal: number
          tax_amount: number | null
          total_amount: number
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          client_address?: string | null
          client_name: string
          created_at?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number: string
          notes?: string | null
          project_id?: string | null
          status?: string | null
          subtotal?: number
          tax_amount?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Update: {
          client_address?: string | null
          client_name?: string
          created_at?: string | null
          due_date?: string | null
          id?: string
          invoice_date?: string
          invoice_number?: string
          notes?: string | null
          project_id?: string | null
          status?: string | null
          subtotal?: number
          tax_amount?: number | null
          total_amount?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invoices_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      loan_payments: {
        Row: {
          balance_after: number
          created_at: string
          due_date: string
          id: string
          interest_amount: number
          loan_id: string
          notes: string | null
          paid_amount: number
          paid_date: string | null
          payment_number: number
          principal_amount: number
          scheduled_amount: number
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          balance_after?: number
          created_at?: string
          due_date: string
          id?: string
          interest_amount?: number
          loan_id: string
          notes?: string | null
          paid_amount?: number
          paid_date?: string | null
          payment_number: number
          principal_amount?: number
          scheduled_amount?: number
          status?: string
          updated_at?: string
        }
        Update: {
          balance_after?: number
          created_at?: string
          due_date?: string
          id?: string
          interest_amount?: number
          loan_id?: string
          notes?: string | null
          paid_amount?: number
          paid_date?: string | null
          payment_number?: number
          principal_amount?: number
          scheduled_amount?: number
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loan_payments_loan_id_fkey"
            columns: ["loan_id"]
            isOneToOne: false
            referencedRelation: "loans"
            referencedColumns: ["id"]
          },
        ]
      }
      loans: {
        Row: {
          borrower_address: string | null
          borrower_email: string | null
          borrower_name: string
          borrower_phone: string | null
          company_id: string
          created_at: string
          created_by: string | null
          id: string
          interest_rate: number
          loan_number: string | null
          notes: string | null
          payment_day: number
          principal_amount: number
          start_date: string
          status: string
          term_months: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          borrower_address?: string | null
          borrower_email?: string | null
          borrower_name: string
          borrower_phone?: string | null
          company_id: string
          created_at?: string
          created_by?: string | null
          id?: string
          interest_rate?: number
          loan_number?: string | null
          notes?: string | null
          payment_day?: number
          principal_amount?: number
          start_date?: string
          status?: string
          term_months?: number
          updated_at?: string
        }
        Update: {
          borrower_address?: string | null
          borrower_email?: string | null
          borrower_name?: string
          borrower_phone?: string | null
          company_id?: string
          created_at?: string
          created_by?: string | null
          id?: string
          interest_rate?: number
          loan_number?: string | null
          notes?: string | null
          payment_day?: number
          principal_amount?: number
          start_date?: string
          status?: string
          term_months?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "loans_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      maintenance_logs: {
        Row: {
          cost: number | null
          created_at: string | null
          date: string
          description: string
          equipment_id: string
          id: string
          next_due: string | null
        }
        ComputedFields: never
        Insert: {
          cost?: number | null
          created_at?: string | null
          date: string
          description: string
          equipment_id: string
          id?: string
          next_due?: string | null
        }
        Update: {
          cost?: number | null
          created_at?: string | null
          date?: string
          description?: string
          equipment_id?: string
          id?: string
          next_due?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "maintenance_logs_equipment_id_fkey"
            columns: ["equipment_id"]
            isOneToOne: false
            referencedRelation: "equipment"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          chat_room_id: string
          content: string
          created_at: string
          file_url: string | null
          id: string
          message_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chat_room_id: string
          content: string
          created_at?: string
          file_url?: string | null
          id?: string
          message_type?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          chat_room_id?: string
          content?: string
          created_at?: string
          file_url?: string | null
          id?: string
          message_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "fk_messages_room_id"
            columns: ["chat_room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "fk_messages_user_id"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_chat_room_id_fkey"
            columns: ["chat_room_id"]
            isOneToOne: false
            referencedRelation: "chat_rooms"
            referencedColumns: ["id"]
          },
        ]
      }
      obligation_payments: {
        Row: {
          amount: number
          created_at: string
          id: string
          method: string | null
          notes: string | null
          obligation_id: string
          paid_on: string
          reference: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          notes?: string | null
          obligation_id: string
          paid_on?: string
          reference?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          method?: string | null
          notes?: string | null
          obligation_id?: string
          paid_on?: string
          reference?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "obligation_payments_obligation_id_fkey"
            columns: ["obligation_id"]
            isOneToOne: false
            referencedRelation: "company_obligations"
            referencedColumns: ["id"]
          },
        ]
      }
      overhead_items: {
        Row: {
          amount: number
          category: string
          company_id: string | null
          created_at: string
          created_by: string | null
          end_date: string | null
          external_ref: string | null
          frequency: string
          id: string
          is_active: boolean
          name: string
          notes: string | null
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          category?: string
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          external_ref?: string | null
          frequency?: string
          id?: string
          is_active?: boolean
          name: string
          notes?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          category?: string
          company_id?: string | null
          created_at?: string
          created_by?: string | null
          end_date?: string | null
          external_ref?: string | null
          frequency?: string
          id?: string
          is_active?: boolean
          name?: string
          notes?: string | null
          start_date?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "overhead_items_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_app_lien_waivers: {
        Row: {
          amount: number
          created_at: string
          created_by: string | null
          envelope_id: string | null
          id: string
          notes: string | null
          payment_app_id: string
          project_id: string | null
          received_at: string | null
          recipient_email: string | null
          recipient_name: string
          signed_pdf_path: string | null
          status: string
          subcontractor_id: string | null
          through_date: string | null
          updated_at: string
          waiver_type: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          created_at?: string
          created_by?: string | null
          envelope_id?: string | null
          id?: string
          notes?: string | null
          payment_app_id: string
          project_id?: string | null
          received_at?: string | null
          recipient_email?: string | null
          recipient_name: string
          signed_pdf_path?: string | null
          status?: string
          subcontractor_id?: string | null
          through_date?: string | null
          updated_at?: string
          waiver_type?: string
        }
        Update: {
          amount?: number
          created_at?: string
          created_by?: string | null
          envelope_id?: string | null
          id?: string
          notes?: string | null
          payment_app_id?: string
          project_id?: string | null
          received_at?: string | null
          recipient_email?: string | null
          recipient_name?: string
          signed_pdf_path?: string | null
          status?: string
          subcontractor_id?: string | null
          through_date?: string | null
          updated_at?: string
          waiver_type?: string
        }
        Relationships: []
      }
      payment_applications: {
        Row: {
          application_number: number
          balance_to_finish: number | null
          contract_sum_to_date: number | null
          created_at: string | null
          current_payment_due: number | null
          id: string
          less_previous_payments: number | null
          net_changes: number | null
          original_contract_sum: number
          period_end_date: string
          project_id: string
          retainage: number | null
          total_completed_and_stored: number | null
          total_earned_less_retainage: number | null
        }
        ComputedFields: never
        Insert: {
          application_number: number
          balance_to_finish?: never
          contract_sum_to_date?: never
          created_at?: string | null
          current_payment_due?: never
          id?: string
          less_previous_payments?: number | null
          net_changes?: number | null
          original_contract_sum?: number
          period_end_date: string
          project_id: string
          retainage?: number | null
          total_completed_and_stored?: number | null
          total_earned_less_retainage?: never
        }
        Update: {
          application_number?: number
          balance_to_finish?: never
          contract_sum_to_date?: never
          created_at?: string | null
          current_payment_due?: never
          id?: string
          less_previous_payments?: number | null
          net_changes?: number | null
          original_contract_sum?: number
          period_end_date?: string
          project_id?: string
          retainage?: number | null
          total_completed_and_stored?: number | null
          total_earned_less_retainage?: never
        }
        Relationships: [
          {
            foreignKeyName: "payment_applications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      payment_applications_g702: {
        Row: {
          application_date: string | null
          application_number: number
          architect_date: string | null
          architect_name: string | null
          architect_project_no: string | null
          architect_signature: string | null
          balance_to_finish: number | null
          contract_date: string | null
          contract_sum_to_date: number | null
          contractor_address: string | null
          contractor_date: string | null
          contractor_name: string
          contractor_signatory: string | null
          contractor_signature: string | null
          contractor_title: string | null
          created_at: string
          current_payment_due: number | null
          id: string
          less_previous_certificates: number | null
          line_items: Json | null
          net_change_by_change_orders: number | null
          original_contract_sum: number
          owner_name: string | null
          paid_at: string | null
          payment_status: string
          period_from: string | null
          period_to: string
          project_id: string | null
          project_name: string
          project_number: string | null
          retainage_completed_work: number | null
          retainage_percentage: number | null
          retainage_stored_materials: number | null
          retainage_stored_percentage: number | null
          total_completed_and_stored: number | null
          total_earned_less_retainage: number | null
          total_retainage: number | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_date?: string | null
          application_number: number
          architect_date?: string | null
          architect_name?: string | null
          architect_project_no?: string | null
          architect_signature?: string | null
          balance_to_finish?: number | null
          contract_date?: string | null
          contract_sum_to_date?: number | null
          contractor_address?: string | null
          contractor_date?: string | null
          contractor_name: string
          contractor_signatory?: string | null
          contractor_signature?: string | null
          contractor_title?: string | null
          created_at?: string
          current_payment_due?: number | null
          id?: string
          less_previous_certificates?: number | null
          line_items?: Json | null
          net_change_by_change_orders?: number | null
          original_contract_sum?: number
          owner_name?: string | null
          paid_at?: string | null
          payment_status?: string
          period_from?: string | null
          period_to: string
          project_id?: string | null
          project_name: string
          project_number?: string | null
          retainage_completed_work?: number | null
          retainage_percentage?: number | null
          retainage_stored_materials?: number | null
          retainage_stored_percentage?: number | null
          total_completed_and_stored?: number | null
          total_earned_less_retainage?: number | null
          total_retainage?: number | null
          updated_at?: string
        }
        Update: {
          application_date?: string | null
          application_number?: number
          architect_date?: string | null
          architect_name?: string | null
          architect_project_no?: string | null
          architect_signature?: string | null
          balance_to_finish?: number | null
          contract_date?: string | null
          contract_sum_to_date?: number | null
          contractor_address?: string | null
          contractor_date?: string | null
          contractor_name?: string
          contractor_signatory?: string | null
          contractor_signature?: string | null
          contractor_title?: string | null
          created_at?: string
          current_payment_due?: number | null
          id?: string
          less_previous_certificates?: number | null
          line_items?: Json | null
          net_change_by_change_orders?: number | null
          original_contract_sum?: number
          owner_name?: string | null
          paid_at?: string | null
          payment_status?: string
          period_from?: string | null
          period_to?: string
          project_id?: string | null
          project_name?: string
          project_number?: string | null
          retainage_completed_work?: number | null
          retainage_percentage?: number | null
          retainage_stored_materials?: number | null
          retainage_stored_percentage?: number | null
          total_completed_and_stored?: number | null
          total_earned_less_retainage?: number | null
          total_retainage?: number | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payment_applications_g702_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      permit_inspections: {
        Row: {
          created_at: string
          id: string
          inspection_type: string
          inspector: string | null
          notes: string | null
          permit_id: string
          result: string
          scheduled_date: string
          scheduled_time: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          inspection_type: string
          inspector?: string | null
          notes?: string | null
          permit_id: string
          result?: string
          scheduled_date: string
          scheduled_time?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          inspection_type?: string
          inspector?: string | null
          notes?: string | null
          permit_id?: string
          result?: string
          scheduled_date?: string
          scheduled_time?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "permit_inspections_permit_id_fkey"
            columns: ["permit_id"]
            isOneToOne: false
            referencedRelation: "permits"
            referencedColumns: ["id"]
          },
        ]
      }
      permits: {
        Row: {
          application_date: string | null
          created_at: string
          created_by: string | null
          description: string
          expiration_date: string | null
          fee_amount: number | null
          fee_paid: boolean
          id: string
          issued_date: string | null
          issuing_authority: string
          notes: string | null
          permit_number: string | null
          permit_type: string
          project_id: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          application_date?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          expiration_date?: string | null
          fee_amount?: number | null
          fee_paid?: boolean
          id?: string
          issued_date?: string | null
          issuing_authority?: string
          notes?: string | null
          permit_number?: string | null
          permit_type?: string
          project_id: string
          status?: string
          updated_at?: string
        }
        Update: {
          application_date?: string | null
          created_at?: string
          created_by?: string | null
          description?: string
          expiration_date?: string | null
          fee_amount?: number | null
          fee_paid?: boolean
          id?: string
          issued_date?: string | null
          issuing_authority?: string
          notes?: string | null
          permit_number?: string | null
          permit_type?: string
          project_id?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "permits_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          email: string | null
          email_verification_code: string | null
          email_verification_status: string | null
          email_verified: boolean | null
          id: string
          name: string | null
          nickname: string | null
          role: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          email?: string | null
          email_verification_code?: string | null
          email_verification_status?: string | null
          email_verified?: boolean | null
          id: string
          name?: string | null
          nickname?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          email?: string | null
          email_verification_code?: string | null
          email_verification_status?: string | null
          email_verified?: boolean | null
          id?: string
          name?: string | null
          nickname?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      project_billing: {
        Row: {
          billed_amount: number
          billing_period_end: string
          billing_period_start: string
          created_at: string
          due_date: string | null
          external_ref: string | null
          id: string
          invoice_date: string | null
          invoice_number: string | null
          notes: string | null
          paid_amount: number
          payment_date: string | null
          project_id: string
          remaining_amount: number | null
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          billed_amount?: number
          billing_period_end: string
          billing_period_start: string
          created_at?: string
          due_date?: string | null
          external_ref?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          notes?: string | null
          paid_amount?: number
          payment_date?: string | null
          project_id: string
          remaining_amount?: never
          status?: string
          updated_at?: string
        }
        Update: {
          billed_amount?: number
          billing_period_end?: string
          billing_period_start?: string
          created_at?: string
          due_date?: string | null
          external_ref?: string | null
          id?: string
          invoice_date?: string | null
          invoice_number?: string | null
          notes?: string | null
          paid_amount?: number
          payment_date?: string | null
          project_id?: string
          remaining_amount?: never
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_billing_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_bonds: {
        Row: {
          amount: number
          bond_number: string | null
          bond_type: string
          created_at: string
          created_by: string | null
          effective_date: string | null
          expiration_date: string | null
          id: string
          notes: string | null
          obligee: string | null
          premium: number | null
          premium_paid: boolean
          project_id: string
          status: string
          surety: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          bond_number?: string | null
          bond_type?: string
          created_at?: string
          created_by?: string | null
          effective_date?: string | null
          expiration_date?: string | null
          id?: string
          notes?: string | null
          obligee?: string | null
          premium?: number | null
          premium_paid?: boolean
          project_id: string
          status?: string
          surety?: string | null
          updated_at?: string
        }
        Update: {
          amount?: number
          bond_number?: string | null
          bond_type?: string
          created_at?: string
          created_by?: string | null
          effective_date?: string | null
          expiration_date?: string | null
          id?: string
          notes?: string | null
          obligee?: string | null
          premium?: number | null
          premium_paid?: boolean
          project_id?: string
          status?: string
          surety?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_bonds_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_cost_budgets: {
        Row: {
          amount: number
          cost_type: string
          id: string
          project_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount?: number
          cost_type: string
          id?: string
          project_id: string
          updated_at?: string
        }
        Update: {
          amount?: number
          cost_type?: string
          id?: string
          project_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "project_cost_budgets_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      project_subcontractors: {
        Row: {
          contract_amount: number | null
          created_at: string | null
          end_date: string | null
          id: string
          project_id: string | null
          role: string | null
          start_date: string | null
          status: string | null
          subcontractor_id: string | null
        }
        ComputedFields: never
        Insert: {
          contract_amount?: number | null
          created_at?: string | null
          end_date?: string | null
          id?: string
          project_id?: string | null
          role?: string | null
          start_date?: string | null
          status?: string | null
          subcontractor_id?: string | null
        }
        Update: {
          contract_amount?: number | null
          created_at?: string | null
          end_date?: string | null
          id?: string
          project_id?: string | null
          role?: string | null
          start_date?: string | null
          status?: string | null
          subcontractor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_subcontractors_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "project_subcontractors_subcontractor_id_fkey"
            columns: ["subcontractor_id"]
            isOneToOne: false
            referencedRelation: "subcontractors"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          address: string | null
          archived_at: string | null
          client: string | null
          company_id: string | null
          completion_percentage: number | null
          contingency_type: string | null
          contingency_value: number | null
          contract_value: number
          created_at: string | null
          description: string | null
          due_date: string | null
          estimated_profit: number | null
          field_leader: string | null
          id: string
          name: string
          net_change_orders: number | null
          original_contract_sum: number | null
          project_code: string | null
          start_date: string | null
          status: string | null
          type: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          archived_at?: string | null
          client?: string | null
          company_id?: string | null
          completion_percentage?: number | null
          contingency_type?: string | null
          contingency_value?: number | null
          contract_value?: number
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          estimated_profit?: number | null
          field_leader?: string | null
          id?: string
          name: string
          net_change_orders?: number | null
          original_contract_sum?: number | null
          project_code?: string | null
          start_date?: string | null
          status?: string | null
          type: string
          updated_at?: string | null
        }
        Update: {
          address?: string | null
          archived_at?: string | null
          client?: string | null
          company_id?: string | null
          completion_percentage?: number | null
          contingency_type?: string | null
          contingency_value?: number | null
          contract_value?: number
          created_at?: string | null
          description?: string | null
          due_date?: string | null
          estimated_profit?: number | null
          field_leader?: string | null
          id?: string
          name?: string
          net_change_orders?: number | null
          original_contract_sum?: number | null
          project_code?: string | null
          start_date?: string | null
          status?: string | null
          type?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "projects_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          address: string | null
          city: string | null
          company_id: string
          created_at: string
          id: string
          name: string
          notes: string | null
          property_type: string
          purchase_date: string | null
          purchase_price: number | null
          state: string | null
          updated_at: string
          zip: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          company_id: string
          created_at?: string
          id?: string
          name: string
          notes?: string | null
          property_type?: string
          purchase_date?: string | null
          purchase_price?: number | null
          state?: string | null
          updated_at?: string
          zip?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          company_id?: string
          created_at?: string
          id?: string
          name?: string
          notes?: string | null
          property_type?: string
          purchase_date?: string | null
          purchase_price?: number | null
          state?: string | null
          updated_at?: string
          zip?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "properties_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      property_lease_documents: {
        Row: {
          content_type: string | null
          created_at: string
          file_name: string
          file_path: string
          file_size: number | null
          id: string
          lease_id: string
          updated_at: string
          uploaded_by: string | null
        }
        ComputedFields: never
        Insert: {
          content_type?: string | null
          created_at?: string
          file_name: string
          file_path: string
          file_size?: number | null
          id?: string
          lease_id: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          content_type?: string | null
          created_at?: string
          file_name?: string
          file_path?: string
          file_size?: number | null
          id?: string
          lease_id?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "property_lease_documents_lease_id_fkey"
            columns: ["lease_id"]
            isOneToOne: false
            referencedRelation: "property_leases"
            referencedColumns: ["id"]
          },
        ]
      }
      property_lease_rent_bumps: {
        Row: {
          created_at: string
          end_year: number
          id: string
          increase_percent: number
          lease_id: string
          start_year: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          end_year: number
          id?: string
          increase_percent?: number
          lease_id: string
          start_year: number
          updated_at?: string
        }
        Update: {
          created_at?: string
          end_year?: number
          id?: string
          increase_percent?: number
          lease_id?: string
          start_year?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_lease_rent_bumps_lease_id_fkey"
            columns: ["lease_id"]
            isOneToOne: false
            referencedRelation: "property_leases"
            referencedColumns: ["id"]
          },
        ]
      }
      property_leases: {
        Row: {
          admin_fee_cap_percent: number | null
          allocation_method: string
          base_nnn_monthly: number
          cam_cap_type: string
          cam_cap_value: number | null
          created_at: string
          custom_admin_fee_percent: number | null
          custom_management_fee_amount: number | null
          custom_management_fee_percent: number | null
          custom_management_fee_type: string | null
          fixed_allocation_percent: number | null
          id: string
          lease_type: string
          management_fee_cap_type: string
          management_fee_cap_value: number | null
          notes: string | null
          renewal_terms: string | null
          security_deposit: number | null
          unit_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_fee_cap_percent?: number | null
          allocation_method?: string
          base_nnn_monthly?: number
          cam_cap_type?: string
          cam_cap_value?: number | null
          created_at?: string
          custom_admin_fee_percent?: number | null
          custom_management_fee_amount?: number | null
          custom_management_fee_percent?: number | null
          custom_management_fee_type?: string | null
          fixed_allocation_percent?: number | null
          id?: string
          lease_type?: string
          management_fee_cap_type?: string
          management_fee_cap_value?: number | null
          notes?: string | null
          renewal_terms?: string | null
          security_deposit?: number | null
          unit_id: string
          updated_at?: string
        }
        Update: {
          admin_fee_cap_percent?: number | null
          allocation_method?: string
          base_nnn_monthly?: number
          cam_cap_type?: string
          cam_cap_value?: number | null
          created_at?: string
          custom_admin_fee_percent?: number | null
          custom_management_fee_amount?: number | null
          custom_management_fee_percent?: number | null
          custom_management_fee_type?: string | null
          fixed_allocation_percent?: number | null
          id?: string
          lease_type?: string
          management_fee_cap_type?: string
          management_fee_cap_value?: number | null
          notes?: string | null
          renewal_terms?: string | null
          security_deposit?: number | null
          unit_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_leases_unit_id_fkey"
            columns: ["unit_id"]
            isOneToOne: true
            referencedRelation: "property_units"
            referencedColumns: ["id"]
          },
        ]
      }
      property_units: {
        Row: {
          bathrooms: number | null
          bedrooms: number | null
          created_at: string
          id: string
          lease_end: string | null
          lease_start: string | null
          market_rent: number | null
          notes: string | null
          property_id: string
          square_feet: number | null
          status: string
          tenant_email: string | null
          tenant_name: string | null
          tenant_phone: string | null
          unit_number: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          id?: string
          lease_end?: string | null
          lease_start?: string | null
          market_rent?: number | null
          notes?: string | null
          property_id: string
          square_feet?: number | null
          status?: string
          tenant_email?: string | null
          tenant_name?: string | null
          tenant_phone?: string | null
          unit_number: string
          updated_at?: string
        }
        Update: {
          bathrooms?: number | null
          bedrooms?: number | null
          created_at?: string
          id?: string
          lease_end?: string | null
          lease_start?: string | null
          market_rent?: number | null
          notes?: string | null
          property_id?: string
          square_feet?: number | null
          status?: string
          tenant_email?: string | null
          tenant_name?: string | null
          tenant_phone?: string | null
          unit_number?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "property_units_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      proposals: {
        Row: {
          amount: number
          client: string
          client_address: string | null
          client_email: string | null
          client_phone: string | null
          created_at: string | null
          id: string
          notes: string | null
          project_address: string | null
          project_id: string | null
          project_name: string
          proposal_items: NonNullable<Json>
          scope: string | null
          sov_synced_at: string | null
          status: string | null
          updated_at: string | null
          valid_days: number | null
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          client: string
          client_address?: string | null
          client_email?: string | null
          client_phone?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          project_address?: string | null
          project_id?: string | null
          project_name: string
          proposal_items?: NonNullable<Json>
          scope?: string | null
          sov_synced_at?: string | null
          status?: string | null
          updated_at?: string | null
          valid_days?: number | null
          valid_until?: string | null
        }
        Update: {
          amount?: number
          client?: string
          client_address?: string | null
          client_email?: string | null
          client_phone?: string | null
          created_at?: string | null
          id?: string
          notes?: string | null
          project_address?: string | null
          project_id?: string | null
          project_name?: string
          proposal_items?: NonNullable<Json>
          scope?: string | null
          sov_synced_at?: string | null
          status?: string | null
          updated_at?: string | null
          valid_days?: number | null
          valid_until?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "proposals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      qb_import_batches: {
        Row: {
          company_id: string | null
          created_at: string
          file_name: string
          id: string
          imported_by: string | null
          imported_by_name: string | null
          imported_count: number
          notes: string | null
          row_count: number
          source_report: string | null
          status: string
          total_amount: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          company_id?: string | null
          created_at?: string
          file_name: string
          id?: string
          imported_by?: string | null
          imported_by_name?: string | null
          imported_count?: number
          notes?: string | null
          row_count?: number
          source_report?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Update: {
          company_id?: string | null
          created_at?: string
          file_name?: string
          id?: string
          imported_by?: string | null
          imported_by_name?: string | null
          imported_count?: number
          notes?: string | null
          row_count?: number
          source_report?: string | null
          status?: string
          total_amount?: number
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qb_import_batches_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      qb_import_lines: {
        Row: {
          account: string | null
          amount: number
          batch_id: string
          category: string | null
          confidence: number
          created_at: string
          expense_id: string | null
          id: string
          job_name: string | null
          match_reason: string | null
          matched_cost_code_id: string | null
          matched_project_id: string | null
          memo: string | null
          raw: NonNullable<Json>
          ref_number: string | null
          row_index: number
          status: string
          txn_date: string | null
          updated_at: string
          vendor: string | null
        }
        ComputedFields: never
        Insert: {
          account?: string | null
          amount?: number
          batch_id: string
          category?: string | null
          confidence?: number
          created_at?: string
          expense_id?: string | null
          id?: string
          job_name?: string | null
          match_reason?: string | null
          matched_cost_code_id?: string | null
          matched_project_id?: string | null
          memo?: string | null
          raw?: NonNullable<Json>
          ref_number?: string | null
          row_index?: number
          status?: string
          txn_date?: string | null
          updated_at?: string
          vendor?: string | null
        }
        Update: {
          account?: string | null
          amount?: number
          batch_id?: string
          category?: string | null
          confidence?: number
          created_at?: string
          expense_id?: string | null
          id?: string
          job_name?: string | null
          match_reason?: string | null
          matched_cost_code_id?: string | null
          matched_project_id?: string | null
          memo?: string | null
          raw?: NonNullable<Json>
          ref_number?: string | null
          row_index?: number
          status?: string
          txn_date?: string | null
          updated_at?: string
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "qb_import_lines_batch_id_fkey"
            columns: ["batch_id"]
            isOneToOne: false
            referencedRelation: "qb_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qb_import_lines_matched_cost_code_id_fkey"
            columns: ["matched_cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qb_import_lines_matched_project_id_fkey"
            columns: ["matched_project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      qb_mapping_rules: {
        Row: {
          category: string | null
          company_id: string | null
          cost_code_id: string | null
          created_at: string
          hit_count: number
          id: string
          match_type: string
          match_value: string
          project_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          company_id?: string | null
          cost_code_id?: string | null
          created_at?: string
          hit_count?: number
          id?: string
          match_type: string
          match_value: string
          project_id?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          company_id?: string | null
          cost_code_id?: string | null
          created_at?: string
          hit_count?: number
          id?: string
          match_type?: string
          match_value?: string
          project_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qb_mapping_rules_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qb_mapping_rules_cost_code_id_fkey"
            columns: ["cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qb_mapping_rules_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      rfis: {
        Row: {
          answer: string | null
          assigned_to: string | null
          cost_impact: number | null
          created_at: string
          date_answered: string | null
          date_due: string | null
          date_submitted: string
          drawing_reference: string | null
          id: string
          number: number
          priority: string
          project_id: string
          question: string | null
          schedule_impact_days: number | null
          spec_section: string | null
          status: string
          subject: string
          submitted_by: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          answer?: string | null
          assigned_to?: string | null
          cost_impact?: number | null
          created_at?: string
          date_answered?: string | null
          date_due?: string | null
          date_submitted?: string
          drawing_reference?: string | null
          id?: string
          number?: number
          priority?: string
          project_id: string
          question?: string | null
          schedule_impact_days?: number | null
          spec_section?: string | null
          status?: string
          subject: string
          submitted_by?: string | null
          updated_at?: string
        }
        Update: {
          answer?: string | null
          assigned_to?: string | null
          cost_impact?: number | null
          created_at?: string
          date_answered?: string | null
          date_due?: string | null
          date_submitted?: string
          drawing_reference?: string | null
          id?: string
          number?: number
          priority?: string
          project_id?: string
          question?: string | null
          schedule_impact_days?: number | null
          spec_section?: string | null
          status?: string
          subject?: string
          submitted_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "rfis_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      role_change_requests: {
        Row: {
          admin_notes: string | null
          existing_role: string
          id: string
          reason: string | null
          requested_at: string
          requested_role: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          existing_role: string
          id?: string
          reason?: string | null
          requested_at?: string
          requested_role: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          admin_notes?: string | null
          existing_role?: string
          id?: string
          reason?: string | null
          requested_at?: string
          requested_role?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      safety_meetings: {
        Row: {
          attendees: string[]
          conducted_by: string
          corrective_actions: string
          created_at: string
          created_by: string | null
          duration_minutes: number | null
          hazards_discussed: string
          id: string
          location: string
          meeting_date: string
          meeting_type: string
          notes: string | null
          project_id: string
          start_time: string | null
          topic: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attendees?: string[]
          conducted_by?: string
          corrective_actions?: string
          created_at?: string
          created_by?: string | null
          duration_minutes?: number | null
          hazards_discussed?: string
          id?: string
          location?: string
          meeting_date?: string
          meeting_type?: string
          notes?: string | null
          project_id: string
          start_time?: string | null
          topic: string
          updated_at?: string
        }
        Update: {
          attendees?: string[]
          conducted_by?: string
          corrective_actions?: string
          created_at?: string
          created_by?: string | null
          duration_minutes?: number | null
          hazards_discussed?: string
          id?: string
          location?: string
          meeting_date?: string
          meeting_type?: string
          notes?: string | null
          project_id?: string
          start_time?: string | null
          topic?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "safety_meetings_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_template_items: {
        Row: {
          category: string | null
          created_at: string
          dependencies: string[] | null
          description: string | null
          duration: number
          id: string
          template_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          dependencies?: string[] | null
          description?: string | null
          duration?: number
          id?: string
          template_id?: string | null
          title: string
        }
        Update: {
          category?: string | null
          created_at?: string
          dependencies?: string[] | null
          description?: string | null
          duration?: number
          id?: string
          template_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "schedule_template_items_template_id_fkey"
            columns: ["template_id"]
            isOneToOne: false
            referencedRelation: "schedule_templates"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule_templates: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_default: boolean | null
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_default?: boolean | null
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      sov_item_change_orders: {
        Row: {
          amount: number
          change_order_id: string | null
          created_at: string
          id: string
          sov_item_id: string | null
        }
        ComputedFields: never
        Insert: {
          amount?: number
          change_order_id?: string | null
          created_at?: string
          id?: string
          sov_item_id?: string | null
        }
        Update: {
          amount?: number
          change_order_id?: string | null
          created_at?: string
          id?: string
          sov_item_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "sov_item_change_orders_change_order_id_fkey"
            columns: ["change_order_id"]
            isOneToOne: false
            referencedRelation: "change_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sov_item_change_orders_sov_item_id_fkey"
            columns: ["sov_item_id"]
            isOneToOne: false
            referencedRelation: "sov_items"
            referencedColumns: ["id"]
          },
        ]
      }
      sov_items: {
        Row: {
          category: string
          change_orders: number | null
          created_at: string | null
          description: string
          id: string
          item_number: string
          materials_presently_stored: number | null
          materials_stored: number | null
          percent_complete: number | null
          previous_applications: number | null
          project_id: string
          retainage_percentage: number | null
          scheduled_value: number
          source_estimate_id: string | null
          source_estimate_line_id: string | null
          source_proposal_id: string | null
          subcategory: string | null
          this_period: number | null
          total_completed_and_stored: number | null
          updated_at: string | null
          work_completed_from_previous: number | null
        }
        ComputedFields: never
        Insert: {
          category: string
          change_orders?: number | null
          created_at?: string | null
          description: string
          id?: string
          item_number: string
          materials_presently_stored?: number | null
          materials_stored?: number | null
          percent_complete?: number | null
          previous_applications?: number | null
          project_id: string
          retainage_percentage?: number | null
          scheduled_value?: number
          source_estimate_id?: string | null
          source_estimate_line_id?: string | null
          source_proposal_id?: string | null
          subcategory?: string | null
          this_period?: number | null
          total_completed_and_stored?: never
          updated_at?: string | null
          work_completed_from_previous?: number | null
        }
        Update: {
          category?: string
          change_orders?: number | null
          created_at?: string | null
          description?: string
          id?: string
          item_number?: string
          materials_presently_stored?: number | null
          materials_stored?: number | null
          percent_complete?: number | null
          previous_applications?: number | null
          project_id?: string
          retainage_percentage?: number | null
          scheduled_value?: number
          source_estimate_id?: string | null
          source_estimate_line_id?: string | null
          source_proposal_id?: string | null
          subcategory?: string | null
          this_period?: number | null
          total_completed_and_stored?: never
          updated_at?: string | null
          work_completed_from_previous?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "sov_items_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sov_items_source_estimate_id_fkey"
            columns: ["source_estimate_id"]
            isOneToOne: false
            referencedRelation: "estimates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sov_items_source_estimate_line_id_fkey"
            columns: ["source_estimate_line_id"]
            isOneToOne: false
            referencedRelation: "estimate_lines"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sov_items_source_proposal_id_fkey"
            columns: ["source_proposal_id"]
            isOneToOne: false
            referencedRelation: "proposals"
            referencedColumns: ["id"]
          },
        ]
      }
      subcontractor_group_members: {
        Row: {
          created_at: string
          group_id: string | null
          id: string
          subcontractor_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          group_id?: string | null
          id?: string
          subcontractor_id?: string | null
        }
        Update: {
          created_at?: string
          group_id?: string | null
          id?: string
          subcontractor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subcontractor_group_members_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "subcontractor_groups"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subcontractor_group_members_subcontractor_id_fkey"
            columns: ["subcontractor_id"]
            isOneToOne: false
            referencedRelation: "subcontractors"
            referencedColumns: ["id"]
          },
        ]
      }
      subcontractor_groups: {
        Row: {
          created_at: string
          description: string | null
          id: string
          name: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          name: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          updated_at?: string
        }
        Relationships: []
      }
      subcontractors: {
        Row: {
          address: string | null
          city: string | null
          company: string | null
          created_at: string | null
          email: string | null
          id: string
          insurance_expiry: string | null
          name: string
          notes: string | null
          phone: string | null
          rating: number | null
          scorecard: Json | null
          specialties: string[] | null
          state: string | null
          status: string | null
          travel_radius: number | null
          updated_at: string | null
          w9_on_file: boolean | null
          zip_code: string | null
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          city?: string | null
          company?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          insurance_expiry?: string | null
          name: string
          notes?: string | null
          phone?: string | null
          rating?: number | null
          scorecard?: Json | null
          specialties?: string[] | null
          state?: string | null
          status?: string | null
          travel_radius?: number | null
          updated_at?: string | null
          w9_on_file?: boolean | null
          zip_code?: string | null
        }
        Update: {
          address?: string | null
          city?: string | null
          company?: string | null
          created_at?: string | null
          email?: string | null
          id?: string
          insurance_expiry?: string | null
          name?: string
          notes?: string | null
          phone?: string | null
          rating?: number | null
          scorecard?: Json | null
          specialties?: string[] | null
          state?: string | null
          status?: string | null
          travel_radius?: number | null
          updated_at?: string | null
          w9_on_file?: boolean | null
          zip_code?: string | null
        }
        Relationships: []
      }
      submittals: {
        Row: {
          ball_in_court: string | null
          created_at: string
          date_required: string | null
          date_returned: string | null
          date_submitted: string
          id: string
          notes: string | null
          number: number
          project_id: string
          responsible_contractor: string | null
          revision: number
          spec_section: string | null
          status: string
          submittal_type: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ball_in_court?: string | null
          created_at?: string
          date_required?: string | null
          date_returned?: string | null
          date_submitted?: string
          id?: string
          notes?: string | null
          number?: number
          project_id: string
          responsible_contractor?: string | null
          revision?: number
          spec_section?: string | null
          status?: string
          submittal_type?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          ball_in_court?: string | null
          created_at?: string
          date_required?: string | null
          date_returned?: string | null
          date_submitted?: string
          id?: string
          notes?: string | null
          number?: number
          project_id?: string
          responsible_contractor?: string | null
          revision?: number
          spec_section?: string | null
          status?: string
          submittal_type?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "submittals_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      tasks: {
        Row: {
          created_at: string | null
          dependencies: string[] | null
          end_date: string | null
          id: string
          progress: number | null
          project_id: string
          start_date: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          dependencies?: string[] | null
          end_date?: string | null
          id?: string
          progress?: number | null
          project_id: string
          start_date?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          dependencies?: string[] | null
          end_date?: string | null
          id?: string
          progress?: number | null
          project_id?: string
          start_date?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "tasks_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      time_entries: {
        Row: {
          burden_percent: number
          cost_code_id: string | null
          created_at: string
          created_by: string | null
          employee_id: string | null
          employee_name: string
          external_ref: string | null
          hourly_rate: number
          id: string
          import_batch_id: string | null
          notes: string | null
          ot_multiplier: number
          overtime_hours: number
          project_id: string
          regular_hours: number
          source: string
          total_cost: number | null
          trade: string | null
          updated_at: string
          work_date: string
        }
        ComputedFields: never
        Insert: {
          burden_percent?: number
          cost_code_id?: string | null
          created_at?: string
          created_by?: string | null
          employee_id?: string | null
          employee_name: string
          external_ref?: string | null
          hourly_rate?: number
          id?: string
          import_batch_id?: string | null
          notes?: string | null
          ot_multiplier?: number
          overtime_hours?: number
          project_id: string
          regular_hours?: number
          source?: string
          total_cost?: never
          trade?: string | null
          updated_at?: string
          work_date?: string
        }
        Update: {
          burden_percent?: number
          cost_code_id?: string | null
          created_at?: string
          created_by?: string | null
          employee_id?: string | null
          employee_name?: string
          external_ref?: string | null
          hourly_rate?: number
          id?: string
          import_batch_id?: string | null
          notes?: string | null
          ot_multiplier?: number
          overtime_hours?: number
          project_id?: string
          regular_hours?: number
          source?: string
          total_cost?: never
          trade?: string | null
          updated_at?: string
          work_date?: string
        }
        Relationships: [
          {
            foreignKeyName: "time_entries_cost_code_id_fkey"
            columns: ["cost_code_id"]
            isOneToOne: false
            referencedRelation: "cost_codes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_import_batch_id_fkey"
            columns: ["import_batch_id"]
            isOneToOne: false
            referencedRelation: "qb_import_batches"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "time_entries_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_rates: {
        Row: {
          burden_percent: number
          company_id: string | null
          created_at: string
          hourly_rate: number
          id: string
          is_active: boolean
          ot_multiplier: number
          trade: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          burden_percent?: number
          company_id?: string | null
          created_at?: string
          hourly_rate?: number
          id?: string
          is_active?: boolean
          ot_multiplier?: number
          trade: string
          updated_at?: string
        }
        Update: {
          burden_percent?: number
          company_id?: string | null
          created_at?: string
          hourly_rate?: number
          id?: string
          is_active?: boolean
          ot_multiplier?: number
          trade?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "trade_rates_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_companies: {
        Row: {
          access_level: string
          company_id: string
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_level?: string
          company_id: string
          created_at?: string
          id?: string
          user_id: string
        }
        Update: {
          access_level?: string
          company_id?: string
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_companies_company_id_fkey"
            columns: ["company_id"]
            isOneToOne: false
            referencedRelation: "companies"
            referencedColumns: ["id"]
          },
        ]
      }
      user_esign_preferences: {
        Row: {
          created_at: string
          full_name: string | null
          signature_data: string | null
          signature_type: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          full_name?: string | null
          signature_data?: string | null
          signature_type?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          full_name?: string | null
          signature_data?: string | null
          signature_type?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      weekly_report_runs: {
        Row: {
          error_message: string | null
          id: string
          is_test: boolean
          recipient_count: number
          sections: string[]
          sent_at: string
          status: string
          subscription_id: string
        }
        ComputedFields: never
        Insert: {
          error_message?: string | null
          id?: string
          is_test?: boolean
          recipient_count?: number
          sections?: string[]
          sent_at?: string
          status: string
          subscription_id: string
        }
        Update: {
          error_message?: string | null
          id?: string
          is_test?: boolean
          recipient_count?: number
          sections?: string[]
          sent_at?: string
          status?: string
          subscription_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "weekly_report_runs_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "weekly_report_subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      weekly_report_subscriptions: {
        Row: {
          attach_csv: boolean
          company_ids: string[] | null
          created_at: string
          date_range_days: number | null
          day_of_month: number | null
          day_of_week: number
          enabled: boolean
          frequency: string
          hour: number
          id: string
          last_sent_at: string | null
          name: string
          next_send_at: string | null
          only_changes: boolean
          project_ids: string[] | null
          recipients: string[]
          run_at: string | null
          sections: string[]
          subject_override: string | null
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          attach_csv?: boolean
          company_ids?: string[] | null
          created_at?: string
          date_range_days?: number | null
          day_of_month?: number | null
          day_of_week?: number
          enabled?: boolean
          frequency?: string
          hour?: number
          id?: string
          last_sent_at?: string | null
          name?: string
          next_send_at?: string | null
          only_changes?: boolean
          project_ids?: string[] | null
          recipients?: string[]
          run_at?: string | null
          sections?: string[]
          subject_override?: string | null
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          attach_csv?: boolean
          company_ids?: string[] | null
          created_at?: string
          date_range_days?: number | null
          day_of_month?: number | null
          day_of_week?: number
          enabled?: boolean
          frequency?: string
          hour?: number
          id?: string
          last_sent_at?: string | null
          name?: string
          next_send_at?: string | null
          only_changes?: boolean
          project_ids?: string[] | null
          recipients?: string[]
          run_at?: string | null
          sections?: string[]
          subject_override?: string | null
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      approve_role_change: {
        Args: { admin_notes?: string; request_id: string }
        Returns: undefined
      }
      can_access_chat_room: { Args: { _room_id: string }; Returns: boolean }
      can_view_profile: { Args: { _profile_id: string }; Returns: boolean }
      compute_next_scheduled_send: {
        Args: {
          p_after: string
          p_day_of_month: number
          p_day_of_week: number
          p_frequency: string
          p_hour: number
          p_run_at: string
          p_tz: string
        }
        Returns: string
      }
      compute_next_weekly_send: {
        Args: { p_after: string; p_day: number; p_hour: number; p_tz: string }
        Returns: string
      }
      generate_equipment_alerts: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_any_company_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_company_access: { Args: { _company_id: string }; Returns: boolean }
      has_project_access: { Args: { _project_id: string }; Returns: boolean }
      is_app_admin: { Args: { _user_id: string }; Returns: boolean }
      recalc_project_completion: {
        Args: { p_project: string }
        Returns: undefined
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
