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
      admin_audit_log: {
        Row: {
          action: string
          admin_id: string
          created_at: string
          details: NonNullable<Json>
          id: string
          target_id: string | null
          target_table: string | null
        }
        Insert: {
          action: string
          admin_id: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Update: {
          action?: string
          admin_id?: string
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_table?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "admin_audit_log_admin_id_fkey"
            columns: ["admin_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_milestones: {
        Row: {
          campaign_id: string
          completion: number
          deadline: string
          description: string | null
          id: string
          sort_order: number | null
          title: string
        }
        Insert: {
          campaign_id: string
          completion?: number
          deadline: string
          description?: string | null
          id?: string
          sort_order?: number | null
          title: string
        }
        Update: {
          campaign_id?: string
          completion?: number
          deadline?: string
          description?: string | null
          id?: string
          sort_order?: number | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_milestones_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "campaign_milestones_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_reservations: {
        Row: {
          campaign_category_snapshot: string | null
          campaign_funding_goal_snapshot: number
          campaign_id: string
          campaign_name_snapshot: string
          campaign_slug_snapshot: string
          cancelled_at: string | null
          created_at: string
          display_snapshot_captured_at: string
          id: string
          intended_amount: number
          note: string | null
          reservation_ref: string
          reward_tier_amount_uzs_snapshot: number | null
          reward_tier_description_snapshot: string | null
          reward_tier_estimated_delivery_snapshot: string | null
          reward_tier_id: string | null
          reward_tier_id_snapshot: string | null
          reward_tier_name_snapshot: string | null
          status: Database["public"]["Enums"]["reservation_status"]
          supporter_id: string
          updated_at: string
        }
        Insert: {
          campaign_category_snapshot?: string | null
          campaign_funding_goal_snapshot: number
          campaign_id: string
          campaign_name_snapshot: string
          campaign_slug_snapshot: string
          cancelled_at?: string | null
          created_at?: string
          display_snapshot_captured_at?: string
          id?: string
          intended_amount: number
          note?: string | null
          reservation_ref: string
          reward_tier_amount_uzs_snapshot?: number | null
          reward_tier_description_snapshot?: string | null
          reward_tier_estimated_delivery_snapshot?: string | null
          reward_tier_id?: string | null
          reward_tier_id_snapshot?: string | null
          reward_tier_name_snapshot?: string | null
          status?: Database["public"]["Enums"]["reservation_status"]
          supporter_id: string
          updated_at?: string
        }
        Update: {
          campaign_category_snapshot?: string | null
          campaign_funding_goal_snapshot?: number
          campaign_id?: string
          campaign_name_snapshot?: string
          campaign_slug_snapshot?: string
          cancelled_at?: string | null
          created_at?: string
          display_snapshot_captured_at?: string
          id?: string
          intended_amount?: number
          note?: string | null
          reservation_ref?: string
          reward_tier_amount_uzs_snapshot?: number | null
          reward_tier_description_snapshot?: string | null
          reward_tier_estimated_delivery_snapshot?: string | null
          reward_tier_id?: string | null
          reward_tier_id_snapshot?: string | null
          reward_tier_name_snapshot?: string | null
          status?: Database["public"]["Enums"]["reservation_status"]
          supporter_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_reservations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "campaign_reservations_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_reservations_reward_tier_id_fkey"
            columns: ["reward_tier_id"]
            isOneToOne: false
            referencedRelation: "reward_tiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_reservations_supporter_id_fkey"
            columns: ["supporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_telegram_channels: {
        Row: {
          campaign_id: string
          created_at: string
          invite_link: string
          set_by: string | null
          updated_at: string
        }
        Insert: {
          campaign_id: string
          created_at?: string
          invite_link: string
          set_by?: string | null
          updated_at?: string
        }
        Update: {
          campaign_id?: string
          created_at?: string
          invite_link?: string
          set_by?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_telegram_channels_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "campaign_telegram_channels_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "campaign_telegram_channels_set_by_fkey"
            columns: ["set_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_updates: {
        Row: {
          body: string
          campaign_id: string
          created_at: string
          id: string
          title: string
        }
        Insert: {
          body: string
          campaign_id: string
          created_at?: string
          id?: string
          title: string
        }
        Update: {
          body?: string
          campaign_id?: string
          created_at?: string
          id?: string
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "campaign_updates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "campaign_updates_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      campaigns: {
        Row: {
          category: string | null
          created_at: string
          deadline: string
          full_description: string | null
          funding_goal: number
          funding_type: Database["public"]["Enums"]["funding_type"]
          id: string
          image_urls: NonNullable<Json>
          market: string | null
          mission: string | null
          name: string
          owner_id: string
          problem: string | null
          risks: string | null
          short_description: string
          slug: string
          solution: string | null
          status: Database["public"]["Enums"]["campaign_status"]
          tags: NonNullable<Json>
          thumbnail_url: string | null
          traction: string | null
          updated_at: string
          video_url: string | null
          vision: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string
          deadline: string
          full_description?: string | null
          funding_goal: number
          funding_type?: Database["public"]["Enums"]["funding_type"]
          id?: string
          image_urls?: NonNullable<Json>
          market?: string | null
          mission?: string | null
          name: string
          owner_id: string
          problem?: string | null
          risks?: string | null
          short_description: string
          slug: string
          solution?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          tags?: NonNullable<Json>
          thumbnail_url?: string | null
          traction?: string | null
          updated_at?: string
          video_url?: string | null
          vision?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          deadline?: string
          full_description?: string | null
          funding_goal?: number
          funding_type?: Database["public"]["Enums"]["funding_type"]
          id?: string
          image_urls?: NonNullable<Json>
          market?: string | null
          mission?: string | null
          name?: string
          owner_id?: string
          problem?: string | null
          risks?: string | null
          short_description?: string
          slug?: string
          solution?: string | null
          status?: Database["public"]["Enums"]["campaign_status"]
          tags?: NonNullable<Json>
          thumbnail_url?: string | null
          traction?: string | null
          updated_at?: string
          video_url?: string | null
          vision?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "campaigns_owner_id_fkey"
            columns: ["owner_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_documents: {
        Row: {
          created_at: string
          document_type: string
          id: string
          mime_type: string
          original_name: string | null
          profile_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          size_bytes: number
          status: Database["public"]["Enums"]["kyc_status"]
          storage_bucket: string
          storage_path: string
        }
        Insert: {
          created_at?: string
          document_type: string
          id?: string
          mime_type: string
          original_name?: string | null
          profile_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          size_bytes: number
          status?: Database["public"]["Enums"]["kyc_status"]
          storage_bucket?: string
          storage_path: string
        }
        Update: {
          created_at?: string
          document_type?: string
          id?: string
          mime_type?: string
          original_name?: string | null
          profile_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          size_bytes?: number
          status?: Database["public"]["Enums"]["kyc_status"]
          storage_bucket?: string
          storage_path?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_documents_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_documents_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_submissions: {
        Row: {
          checklist: NonNullable<Json>
          company_name: string | null
          company_number: string | null
          consent_version: string
          document_ids: string[]
          id: string
          legal_name: string
          profile_id: string
          reason: string | null
          review_method: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string
        }
        Insert: {
          checklist?: NonNullable<Json>
          company_name?: string | null
          company_number?: string | null
          consent_version: string
          document_ids: string[]
          id?: string
          legal_name: string
          profile_id: string
          reason?: string | null
          review_method?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["kyc_status"]
          submitted_at?: string
        }
        Update: {
          checklist?: NonNullable<Json>
          company_name?: string | null
          company_number?: string | null
          consent_version?: string
          document_ids?: string[]
          id?: string
          legal_name?: string
          profile_id?: string
          reason?: string | null
          review_method?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: Database["public"]["Enums"]["kyc_status"]
          submitted_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "kyc_submissions_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "kyc_submissions_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      kyc_verifications: {
        Row: {
          accredited: boolean
          address_verified: boolean
          created_at: string
          documents_submitted: boolean
          id: string
          identity_verified: boolean
          profile_id: string
          provider: string | null
          provider_ref: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
        }
        Insert: {
          accredited?: boolean
          address_verified?: boolean
          created_at?: string
          documents_submitted?: boolean
          id?: string
          identity_verified?: boolean
          profile_id: string
          provider?: string | null
          provider_ref?: string | null
          rejected_reason?: string | null
          status?: Database["public"]["Enums"]["kyc_status"]
          submitted_at?: string | null
          updated_at?: string
          verified_at?: string | null
        }
        Update: {
          accredited?: boolean
          address_verified?: boolean
          created_at?: string
          documents_submitted?: boolean
          id?: string
          identity_verified?: boolean
          profile_id?: string
          provider?: string | null
          provider_ref?: string | null
          rejected_reason?: string | null
          status?: Database["public"]["Enums"]["kyc_status"]
          submitted_at?: string | null
          updated_at?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "kyc_verifications_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          message: string
          project_id: string | null
          read: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          message: string
          project_id?: string | null
          read?: boolean
          title: string
          type: Database["public"]["Enums"]["notification_type"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          message?: string
          project_id?: string | null
          read?: boolean
          title?: string
          type?: Database["public"]["Enums"]["notification_type"]
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "notifications_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "notifications_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      payouts: {
        Row: {
          campaign_id: string
          created_at: string
          creator_id: string
          gross_amount: number
          id: string
          net_amount: number
          platform_fee_amount: number
          platform_fee_rate: number
          received_at: string | null
          sent_at: string | null
          settled_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
        }
        Insert: {
          campaign_id: string
          created_at?: string
          creator_id: string
          gross_amount: number
          id?: string
          net_amount: number
          platform_fee_amount: number
          platform_fee_rate?: number
          received_at?: string | null
          sent_at?: string | null
          settled_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
        }
        Update: {
          campaign_id?: string
          created_at?: string
          creator_id?: string
          gross_amount?: number
          id?: string
          net_amount?: number
          platform_fee_amount?: number
          platform_fee_rate?: number
          received_at?: string | null
          sent_at?: string | null
          settled_at?: string | null
          status?: Database["public"]["Enums"]["payout_status"]
        }
        Relationships: [
          {
            foreignKeyName: "payouts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "payouts_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: true
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payouts_creator_id_fkey"
            columns: ["creator_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_settings: {
        Row: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        Insert: {
          key: string
          updated_at?: string
          value: NonNullable<Json>
        }
        Update: {
          key?: string
          updated_at?: string
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      pledges: {
        Row: {
          amount: number
          backer_id: string
          campaign_id: string
          created_at: string
          id: string
          pledged_at: string
          reward_fulfillment_status: Database["public"]["Enums"]["reward_fulfillment"]
          reward_tier_id: string | null
          status: Database["public"]["Enums"]["pledge_status"]
          txn_ref: string
          updated_at: string
        }
        Insert: {
          amount: number
          backer_id: string
          campaign_id: string
          created_at?: string
          id?: string
          pledged_at?: string
          reward_fulfillment_status?: Database["public"]["Enums"]["reward_fulfillment"]
          reward_tier_id?: string | null
          status?: Database["public"]["Enums"]["pledge_status"]
          txn_ref: string
          updated_at?: string
        }
        Update: {
          amount?: number
          backer_id?: string
          campaign_id?: string
          created_at?: string
          id?: string
          pledged_at?: string
          reward_fulfillment_status?: Database["public"]["Enums"]["reward_fulfillment"]
          reward_tier_id?: string | null
          status?: Database["public"]["Enums"]["pledge_status"]
          txn_ref?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "pledges_backer_id_fkey"
            columns: ["backer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pledges_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "pledges_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "pledges_reward_tier_id_fkey"
            columns: ["reward_tier_id"]
            isOneToOne: false
            referencedRelation: "reward_tiers"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          company_name: string | null
          created_at: string
          currency: string
          email_notifications: boolean
          id: string
          identity_verified: boolean
          industry: string | null
          investment_focus: string | null
          locale: string
          location: string | null
          login_alerts: boolean
          max_investment: number | null
          min_investment: number | null
          name: string
          phone: string | null
          preferred_industries: NonNullable<Json>
          preferred_stages: NonNullable<Json>
          project_description: string | null
          role: Database["public"]["Enums"]["user_role"]
          social_links: NonNullable<Json>
          status: Database["public"]["Enums"]["account_status"]
          updated_at: string
          username: string | null
          website: string | null
        }
        Insert: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          company_name?: string | null
          created_at?: string
          currency?: string
          email_notifications?: boolean
          id: string
          identity_verified?: boolean
          industry?: string | null
          investment_focus?: string | null
          locale?: string
          location?: string | null
          login_alerts?: boolean
          max_investment?: number | null
          min_investment?: number | null
          name: string
          phone?: string | null
          preferred_industries?: NonNullable<Json>
          preferred_stages?: NonNullable<Json>
          project_description?: string | null
          role: Database["public"]["Enums"]["user_role"]
          social_links?: NonNullable<Json>
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
          username?: string | null
          website?: string | null
        }
        Update: {
          avatar_url?: string | null
          banner_url?: string | null
          bio?: string | null
          company_name?: string | null
          created_at?: string
          currency?: string
          email_notifications?: boolean
          id?: string
          identity_verified?: boolean
          industry?: string | null
          investment_focus?: string | null
          locale?: string
          location?: string | null
          login_alerts?: boolean
          max_investment?: number | null
          min_investment?: number | null
          name?: string
          phone?: string | null
          preferred_industries?: NonNullable<Json>
          preferred_stages?: NonNullable<Json>
          project_description?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          social_links?: NonNullable<Json>
          status?: Database["public"]["Enums"]["account_status"]
          updated_at?: string
          username?: string | null
          website?: string | null
        }
        Relationships: []
      }
      refunds: {
        Row: {
          amount: number
          completed_at: string | null
          created_at: string
          expected_at: string | null
          id: string
          pledge_id: string
          status: Database["public"]["Enums"]["refund_status"]
          transaction_id: string | null
        }
        Insert: {
          amount: number
          completed_at?: string | null
          created_at?: string
          expected_at?: string | null
          id?: string
          pledge_id: string
          status?: Database["public"]["Enums"]["refund_status"]
          transaction_id?: string | null
        }
        Update: {
          amount?: number
          completed_at?: string | null
          created_at?: string
          expected_at?: string | null
          id?: string
          pledge_id?: string
          status?: Database["public"]["Enums"]["refund_status"]
          transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "refunds_pledge_id_fkey"
            columns: ["pledge_id"]
            isOneToOne: true
            referencedRelation: "pledges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "refunds_transaction_id_fkey"
            columns: ["transaction_id"]
            isOneToOne: false
            referencedRelation: "transactions"
            referencedColumns: ["id"]
          },
        ]
      }
      reward_tiers: {
        Row: {
          amount_uzs: number
          campaign_id: string
          created_at: string
          description: string
          estimated_delivery: string
          id: string
          is_popular: boolean
          name: string
          quantity_limit: number | null
          slots_taken: number
          sort_order: number | null
          telegram_link: string | null
        }
        Insert: {
          amount_uzs: number
          campaign_id: string
          created_at?: string
          description: string
          estimated_delivery: string
          id?: string
          is_popular?: boolean
          name: string
          quantity_limit?: number | null
          slots_taken?: number
          sort_order?: number | null
          telegram_link?: string | null
        }
        Update: {
          amount_uzs?: number
          campaign_id?: string
          created_at?: string
          description?: string
          estimated_delivery?: string
          id?: string
          is_popular?: boolean
          name?: string
          quantity_limit?: number | null
          slots_taken?: number
          sort_order?: number | null
          telegram_link?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reward_tiers_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "reward_tiers_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          campaign_id: string
          description: string | null
          id: string
          image_url: string | null
          linkedin_url: string | null
          name: string
          role: string
          sort_order: number | null
          twitter_url: string | null
        }
        Insert: {
          campaign_id: string
          description?: string | null
          id?: string
          image_url?: string | null
          linkedin_url?: string | null
          name: string
          role: string
          sort_order?: number | null
          twitter_url?: string | null
        }
        Update: {
          campaign_id?: string
          description?: string | null
          id?: string
          image_url?: string | null
          linkedin_url?: string | null
          name?: string
          role?: string
          sort_order?: number | null
          twitter_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "team_members_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "team_members_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      testimonials: {
        Row: {
          avatar_url: string | null
          feedback: string
          funds_raised: number | null
          id: string
          location: string | null
          name: string
          pledge_amount: number | null
          project_supported: string
          published: boolean
          reward_tier: string | null
          role: Database["public"]["Enums"]["testimonial_role"]
          sort_order: number
        }
        Insert: {
          avatar_url?: string | null
          feedback: string
          funds_raised?: number | null
          id?: string
          location?: string | null
          name: string
          pledge_amount?: number | null
          project_supported: string
          published?: boolean
          reward_tier?: string | null
          role: Database["public"]["Enums"]["testimonial_role"]
          sort_order?: number
        }
        Update: {
          avatar_url?: string | null
          feedback?: string
          funds_raised?: number | null
          id?: string
          location?: string | null
          name?: string
          pledge_amount?: number | null
          project_supported?: string
          published?: boolean
          reward_tier?: string | null
          role?: Database["public"]["Enums"]["testimonial_role"]
          sort_order?: number
        }
        Relationships: []
      }
      transactions: {
        Row: {
          amount: number
          created_at: string
          gateway: Database["public"]["Enums"]["payment_gateway"]
          gateway_ref: string | null
          id: string
          paid_at: string | null
          pledge_id: string
          receipt_url: string | null
          status: Database["public"]["Enums"]["transaction_status"]
        }
        Insert: {
          amount: number
          created_at?: string
          gateway: Database["public"]["Enums"]["payment_gateway"]
          gateway_ref?: string | null
          id?: string
          paid_at?: string | null
          pledge_id: string
          receipt_url?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
        }
        Update: {
          amount?: number
          created_at?: string
          gateway?: Database["public"]["Enums"]["payment_gateway"]
          gateway_ref?: string | null
          id?: string
          paid_at?: string | null
          pledge_id?: string
          receipt_url?: string | null
          status?: Database["public"]["Enums"]["transaction_status"]
        }
        Relationships: [
          {
            foreignKeyName: "transactions_pledge_id_fkey"
            columns: ["pledge_id"]
            isOneToOne: true
            referencedRelation: "pledges"
            referencedColumns: ["id"]
          },
        ]
      }
      verification_provider_events: {
        Row: {
          created_at: string
          details: NonNullable<Json>
          id: string
          profile_id: string
          provider: Database["public"]["Enums"]["verification_provider"]
          provider_ref: string | null
          status: Database["public"]["Enums"]["verification_provider_status"]
        }
        Insert: {
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          profile_id: string
          provider: Database["public"]["Enums"]["verification_provider"]
          provider_ref?: string | null
          status: Database["public"]["Enums"]["verification_provider_status"]
        }
        Update: {
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          profile_id?: string
          provider?: Database["public"]["Enums"]["verification_provider"]
          provider_ref?: string | null
          status?: Database["public"]["Enums"]["verification_provider_status"]
        }
        Relationships: [
          {
            foreignKeyName: "verification_provider_events_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      xazna_invoices: {
        Row: {
          amount_minor: number
          campaign_id: string
          created_at: string
          currency: string
          description: string | null
          expires_at: string
          id: string
          invoice: string
          paid_at: string | null
          pledge_id: string | null
          reward_tier_id: string | null
          status: Database["public"]["Enums"]["xazna_invoice_status"]
          supporter_id: string
          updated_at: string
          xazna_transaction_id: string | null
        }
        Insert: {
          amount_minor: number
          campaign_id: string
          created_at?: string
          currency?: string
          description?: string | null
          expires_at: string
          id?: string
          invoice: string
          paid_at?: string | null
          pledge_id?: string | null
          reward_tier_id?: string | null
          status?: Database["public"]["Enums"]["xazna_invoice_status"]
          supporter_id: string
          updated_at?: string
          xazna_transaction_id?: string | null
        }
        Update: {
          amount_minor?: number
          campaign_id?: string
          created_at?: string
          currency?: string
          description?: string | null
          expires_at?: string
          id?: string
          invoice?: string
          paid_at?: string | null
          pledge_id?: string | null
          reward_tier_id?: string | null
          status?: Database["public"]["Enums"]["xazna_invoice_status"]
          supporter_id?: string
          updated_at?: string
          xazna_transaction_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "xazna_invoices_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaign_stats"
            referencedColumns: ["campaign_id"]
          },
          {
            foreignKeyName: "xazna_invoices_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "campaigns"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xazna_invoices_pledge_id_fkey"
            columns: ["pledge_id"]
            isOneToOne: true
            referencedRelation: "pledges"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xazna_invoices_reward_tier_id_fkey"
            columns: ["reward_tier_id"]
            isOneToOne: false
            referencedRelation: "reward_tiers"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "xazna_invoices_supporter_id_fkey"
            columns: ["supporter_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      campaign_interest_stats: {
        Row: {
          campaign_id: string | null
          reserved_interest_amount: number | null
          reservers_count: number | null
        }
        Relationships: []
      }
      campaign_stats: {
        Row: {
          backers_count: number | null
          campaign_id: string | null
          funds_raised: number | null
          progress: number | null
        }
        Relationships: []
      }
      public_profiles: {
        Row: {
          id: string | null
          identity_verified: boolean | null
          name: string | null
        }
        Relationships: []
      }
      reservation_supporter_profiles: {
        Row: {
          id: string | null
          name: string | null
        }
        Relationships: []
      }
      reward_tier_private_details: {
        Row: {
          campaign_id: string | null
          telegram_link: string | null
          tier_id: string | null
        }
        Relationships: []
      }
      supporter_reservation_display: {
        Row: {
          campaign_category: string | null
          campaign_funding_goal: number | null
          campaign_id: string | null
          campaign_name: string | null
          campaign_slug: string | null
          campaign_status: Database["public"]["Enums"]["campaign_status"] | null
          intended_amount: number | null
          reservation_created_at: string | null
          reservation_id: string | null
          reservation_ref: string | null
          reservation_status:
            | Database["public"]["Enums"]["reservation_status"]
            | null
          reward_tier_amount_uzs: number | null
          reward_tier_description: string | null
          reward_tier_estimated_delivery: string | null
          reward_tier_id: string | null
          reward_tier_name: string | null
          reward_tier_telegram_link: string | null
        }
        Relationships: []
      }
    }
    Functions: {
      _log_admin_action: {
        Args: {
          p_action: string
          p_details?: Json
          p_target_id: string
          p_target_table: string
        }
        Returns: undefined
      }
      admin_advance_payout: {
        Args: { p_payout_id: string }
        Returns: {
          campaign_id: string
          created_at: string
          creator_id: string
          gross_amount: number
          id: string
          net_amount: number
          platform_fee_amount: number
          platform_fee_rate: number
          received_at: string | null
          sent_at: string | null
          settled_at: string | null
          status: Database["public"]["Enums"]["payout_status"]
        }
        SetofOptions: {
          from: "*"
          to: "payouts"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_analytics_campaign_success: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_analytics_category_breakdown: {
        Args: Record<PropertyKey, never>
        Returns: {
          campaigns: number
          category: string
          pledged: number
        }[]
      }
      admin_analytics_kyc_funnel: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_analytics_signups_by_role: {
        Args: { p_bucket?: string; p_from: string; p_to: string }
        Returns: {
          bucket_start: string
          founders: number
          supporters: number
        }[]
      }
      admin_analytics_timeseries: {
        Args: {
          p_bucket?: string
          p_from: string
          p_metric: string
          p_to: string
        }
        Returns: {
          bucket_start: string
          value: number
        }[]
      }
      admin_analytics_top_backers: {
        Args: { p_limit?: number }
        Returns: {
          backer_id: string
          name: string
          pledge_count: number
          total_pledged: number
        }[]
      }
      admin_analytics_top_campaigns: {
        Args: { p_limit?: number }
        Returns: {
          backers_count: number
          campaign_id: string
          funds_raised: number
          name: string
          progress: number
          slug: string
          status: string
        }[]
      }
      admin_broadcast_notification: {
        Args: { p_audience?: string; p_message: string; p_title: string }
        Returns: number
      }
      admin_complete_refund: {
        Args: { p_refund_id: string }
        Returns: {
          amount: number
          completed_at: string | null
          created_at: string
          expected_at: string | null
          id: string
          pledge_id: string
          status: Database["public"]["Enums"]["refund_status"]
          transaction_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "refunds"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_delete_campaign_update: {
        Args: { p_reason: string; p_update_id: string }
        Returns: undefined
      }
      admin_get_overview_stats: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      admin_initiate_refund: {
        Args: { p_pledge_id: string; p_reason: string }
        Returns: {
          amount: number
          completed_at: string | null
          created_at: string
          expected_at: string | null
          id: string
          pledge_id: string
          status: Database["public"]["Enums"]["refund_status"]
          transaction_id: string | null
        }
        SetofOptions: {
          from: "*"
          to: "refunds"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_review_kyc: {
        Args: { p_decision: string; p_profile_id: string; p_reason?: string }
        Returns: {
          accredited: boolean
          address_verified: boolean
          created_at: string
          documents_submitted: boolean
          id: string
          identity_verified: boolean
          profile_id: string
          provider: string | null
          provider_ref: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "kyc_verifications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_campaign_status: {
        Args: {
          p_campaign_id: string
          p_new_status: Database["public"]["Enums"]["campaign_status"]
          p_reason?: string
          p_telegram_link?: string
        }
        Returns: {
          category: string | null
          created_at: string
          deadline: string
          full_description: string | null
          funding_goal: number
          funding_type: Database["public"]["Enums"]["funding_type"]
          id: string
          image_urls: NonNullable<Json>
          market: string | null
          mission: string | null
          name: string
          owner_id: string
          problem: string | null
          risks: string | null
          short_description: string
          slug: string
          solution: string | null
          status: Database["public"]["Enums"]["campaign_status"]
          tags: NonNullable<Json>
          thumbnail_url: string | null
          traction: string | null
          updated_at: string
          video_url: string | null
          vision: string | null
        }
        SetofOptions: {
          from: "*"
          to: "campaigns"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_campaign_telegram: {
        Args: { p_campaign_id: string; p_invite_link: string }
        Returns: {
          campaign_id: string
          created_at: string
          invite_link: string
          set_by: string | null
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "campaign_telegram_channels"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_pledge_fulfillment: {
        Args: {
          p_pledge_id: string
          p_status: Database["public"]["Enums"]["reward_fulfillment"]
        }
        Returns: {
          amount: number
          backer_id: string
          campaign_id: string
          created_at: string
          id: string
          pledged_at: string
          reward_fulfillment_status: Database["public"]["Enums"]["reward_fulfillment"]
          reward_tier_id: string | null
          status: Database["public"]["Enums"]["pledge_status"]
          txn_ref: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "pledges"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_set_user_status: {
        Args: {
          p_profile_id: string
          p_status: Database["public"]["Enums"]["account_status"]
        }
        Returns: {
          avatar_url: string | null
          banner_url: string | null
          bio: string | null
          company_name: string | null
          created_at: string
          currency: string
          email_notifications: boolean
          id: string
          identity_verified: boolean
          industry: string | null
          investment_focus: string | null
          locale: string
          location: string | null
          login_alerts: boolean
          max_investment: number | null
          min_investment: number | null
          name: string
          phone: string | null
          preferred_industries: NonNullable<Json>
          preferred_stages: NonNullable<Json>
          project_description: string | null
          role: Database["public"]["Enums"]["user_role"]
          social_links: NonNullable<Json>
          status: Database["public"]["Enums"]["account_status"]
          updated_at: string
          username: string | null
          website: string | null
        }
        SetofOptions: {
          from: "*"
          to: "profiles"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_settle_campaign: { Args: { p_campaign_id: string }; Returns: Json }
      admin_update_setting: {
        Args: { p_key: string; p_value: Json }
        Returns: {
          key: string
          updated_at: string
          value: NonNullable<Json>
        }
        SetofOptions: {
          from: "*"
          to: "platform_settings"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      admin_user_emails: {
        Args: { p_profile_ids: string[] }
        Returns: {
          email: string
          profile_id: string
        }[]
      }
      campaign_deadline_from_date: { Args: { p_date: string }; Returns: string }
      campaign_interest_rollup: {
        Args: Record<PropertyKey, never>
        Returns: {
          campaign_id: string
          reserved_interest_amount: number
          reservers_count: number
        }[]
      }
      can_read_campaign: { Args: { p_campaign_id: string }; Returns: boolean }
      can_read_campaign_telegram: {
        Args: { p_campaign_id: string }
        Returns: boolean
      }
      cancel_reservation: {
        Args: { p_reservation_id: string }
        Returns: {
          campaign_category_snapshot: string | null
          campaign_funding_goal_snapshot: number
          campaign_id: string
          campaign_name_snapshot: string
          campaign_slug_snapshot: string
          cancelled_at: string | null
          created_at: string
          display_snapshot_captured_at: string
          id: string
          intended_amount: number
          note: string | null
          reservation_ref: string
          reward_tier_amount_uzs_snapshot: number | null
          reward_tier_description_snapshot: string | null
          reward_tier_estimated_delivery_snapshot: string | null
          reward_tier_id: string | null
          reward_tier_id_snapshot: string | null
          reward_tier_name_snapshot: string | null
          status: Database["public"]["Enums"]["reservation_status"]
          supporter_id: string
          updated_at: string
        }
        SetofOptions: {
          from: "*"
          to: "campaign_reservations"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      create_campaign_v1: {
        Args: { payload: Json }
        Returns: {
          campaign_id: string
          slug: string
          status: Database["public"]["Enums"]["campaign_status"]
        }[]
      }
      create_pledge: {
        Args: {
          p_amount: number
          p_campaign_id: string
          p_reward_tier_id?: string
        }
        Returns: {
          pledge_id: string
          reward_tier_id: string
          txn_ref: string
        }[]
      }
      create_reservation: {
        Args: {
          p_campaign_id: string
          p_intended_amount: number
          p_note?: string
          p_reward_tier_id?: string
        }
        Returns: {
          reservation_id: string
          reservation_ref: string
          reward_tier_id: string
        }[]
      }
      create_xazna_invoice: {
        Args: {
          p_amount_minor: number
          p_campaign_id: string
          p_reward_tier_id?: string
          p_ttl_minutes?: number
        }
        Returns: {
          amount_minor: number
          expires_at: string
          invoice: string
          invoice_id: string
        }[]
      }
      dearmor: { Args: { "": string }; Returns: string }
      fips_mode: { Args: Record<PropertyKey, never>; Returns: boolean }
      gen_random_uuid: { Args: Record<PropertyKey, never>; Returns: string }
      gen_salt: { Args: { "": string }; Returns: string }
      identity_verification_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      is_active_user: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_campaign_open: { Args: { p_campaign_id: string }; Returns: boolean }
      is_founder: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_supporter: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_valid_telegram_invite: { Args: { p_link: string }; Returns: boolean }
      owns_campaign: { Args: { p_campaign_id: string }; Returns: boolean }
      pgp_armor_headers: {
        Args: { "": string }
        Returns: Record<string, unknown>[]
      }
      public_profile_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          identity_verified: boolean
          name: string
        }[]
      }
      public_registered_supporter_count: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      regexp_match:
        | { Args: { pattern: string; string: string }; Returns: string[] }
        | {
            Args: { flags: string; pattern: string; string: string }
            Returns: string[]
          }
      regexp_matches:
        | { Args: { pattern: string; string: string }; Returns: string[][] }
        | {
            Args: { flags: string; pattern: string; string: string }
            Returns: string[][]
          }
      regexp_replace:
        | {
            Args: { pattern: string; replacement: string; string: string }
            Returns: string
          }
        | {
            Args: {
              flags: string
              pattern: string
              replacement: string
              string: string
            }
            Returns: string
          }
      regexp_split_to_array:
        | { Args: { pattern: string; string: string }; Returns: string[] }
        | {
            Args: { flags: string; pattern: string; string: string }
            Returns: string[]
          }
      regexp_split_to_table:
        | { Args: { pattern: string; string: string }; Returns: string[] }
        | {
            Args: { flags: string; pattern: string; string: string }
            Returns: string[]
          }
      reservation_supporter_profile_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          id: string
          name: string
        }[]
      }
      review_founder_kyc: {
        Args: {
          p_checklist?: Json
          p_decision: string
          p_reason?: string
          p_submission_id: string
        }
        Returns: {
          accredited: boolean
          address_verified: boolean
          created_at: string
          documents_submitted: boolean
          id: string
          identity_verified: boolean
          profile_id: string
          provider: string | null
          provider_ref: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "kyc_verifications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      review_gate_enabled: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      revoke_founder_kyc: {
        Args: { p_expected_ref: string; p_profile_id: string; p_reason: string }
        Returns: undefined
      }
      reward_tier_private_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          campaign_id: string
          telegram_link: string
          tier_id: string
        }[]
      }
      submit_founder_kyc: {
        Args: { p_payload: Json }
        Returns: {
          accredited: boolean
          address_verified: boolean
          created_at: string
          documents_submitted: boolean
          id: string
          identity_verified: boolean
          profile_id: string
          provider: string | null
          provider_ref: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "kyc_verifications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      submit_kyc: {
        Args: Record<PropertyKey, never>
        Returns: {
          accredited: boolean
          address_verified: boolean
          created_at: string
          documents_submitted: boolean
          id: string
          identity_verified: boolean
          profile_id: string
          provider: string | null
          provider_ref: string | null
          rejected_reason: string | null
          status: Database["public"]["Enums"]["kyc_status"]
          submitted_at: string | null
          updated_at: string
          verified_at: string | null
        }
        SetofOptions: {
          from: "*"
          to: "kyc_verifications"
          isOneToOne: true
          isSetofReturn: false
        }
      }
      supporter_reservation_display_rows: {
        Args: Record<PropertyKey, never>
        Returns: {
          campaign_category: string
          campaign_funding_goal: number
          campaign_id: string
          campaign_name: string
          campaign_slug: string
          campaign_status: Database["public"]["Enums"]["campaign_status"]
          intended_amount: number
          reservation_created_at: string
          reservation_id: string
          reservation_ref: string
          reservation_status: Database["public"]["Enums"]["reservation_status"]
          reward_tier_amount_uzs: number
          reward_tier_description: string
          reward_tier_estimated_delivery: string
          reward_tier_id: string
          reward_tier_name: string
          reward_tier_telegram_link: string
        }[]
      }
      update_campaign_v1: {
        Args: { payload: Json }
        Returns: {
          campaign_id: string
          slug: string
          updated_at: string
        }[]
      }
      xazna_apply_payment: {
        Args: {
          p_amount_minor: number
          p_invoice: string
          p_paid_at?: string
          p_xazna_transaction_id: string
        }
        Returns: {
          outcome: string
          pledge_id: string
          txn_ref: string
        }[]
      }
      xazna_expire_stale_invoices: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
    }
    Enums: {
      account_status: "active" | "suspended" | "deleted"
      campaign_status:
        | "draft"
        | "submitted"
        | "active"
        | "successful"
        | "ended"
        | "cancelled"
      funding_type: "reward"
      kyc_status: "pending" | "verified" | "rejected"
      notification_type:
        | "investment_confirmed"
        | "project_update"
        | "new_message"
        | "kyc_update"
        | "campaign_status"
        | "announcement"
      payment_gateway: "payme" | "click" | "bank_transfer" | "xazna"
      payout_status: "ended" | "processing" | "sent" | "received"
      pledge_status:
        | "pending"
        | "authorized"
        | "captured"
        | "refunded"
        | "failed"
        | "canceled"
      refund_status: "initiated" | "completed" | "failed"
      reservation_status: "active" | "cancelled"
      reward_fulfillment: "pending" | "in_production" | "shipped" | "delivered"
      testimonial_role: "Supporter" | "Creator"
      transaction_status: "pending" | "confirmed" | "failed" | "refunded"
      user_role: "founder" | "supporter" | "admin"
      verification_provider: "manual" | "myid"
      verification_provider_status:
        | "disabled"
        | "started"
        | "completed"
        | "failed"
      xazna_invoice_status: "created" | "paid" | "cancelled" | "expired"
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
      account_status: ["active", "suspended", "deleted"],
      campaign_status: [
        "draft",
        "submitted",
        "active",
        "successful",
        "ended",
        "cancelled",
      ],
      funding_type: ["reward"],
      kyc_status: ["pending", "verified", "rejected"],
      notification_type: [
        "investment_confirmed",
        "project_update",
        "new_message",
        "kyc_update",
        "campaign_status",
        "announcement",
      ],
      payment_gateway: ["payme", "click", "bank_transfer", "xazna"],
      payout_status: ["ended", "processing", "sent", "received"],
      pledge_status: [
        "pending",
        "authorized",
        "captured",
        "refunded",
        "failed",
        "canceled",
      ],
      refund_status: ["initiated", "completed", "failed"],
      reservation_status: ["active", "cancelled"],
      reward_fulfillment: ["pending", "in_production", "shipped", "delivered"],
      testimonial_role: ["Supporter", "Creator"],
      transaction_status: ["pending", "confirmed", "failed", "refunded"],
      user_role: ["founder", "supporter", "admin"],
      verification_provider: ["manual", "myid"],
      verification_provider_status: [
        "disabled",
        "started",
        "completed",
        "failed",
      ],
      xazna_invoice_status: ["created", "paid", "cancelled", "expired"],
    },
  },
} as const
