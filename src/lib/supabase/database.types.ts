export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = "learner" | "admin" | "superadmin" | "creator";

export type CreatorVerificationStatus =
  | "unsubmitted"
  | "pending"
  | "approved"
  | "rejected";

export type CourseStatus = "draft" | "published";

export type CourseOrigin = "platform" | "creator";

export type PricingType = "free" | "paid";

export type LessonType = "video" | "pdf" | "quiz" | "text" | "image";

export type PurchaseKind = "subscription" | "course" | "certification";

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string;
          role: UserRole;
          avatar_url: string | null;
          department: string;
          flagged: boolean;
          suspended: boolean;
          job_title: string;
          phone: string;
          location: string;
          bio: string;
          creator_verification_status: CreatorVerificationStatus;
          creator_verified_at: string | null;
          creator_verification_rejection_reason: string;
          admin_permissions: Json;
          preferences: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string;
          role?: UserRole;
          avatar_url?: string | null;
          department?: string;
          flagged?: boolean;
          suspended?: boolean;
          job_title?: string;
          phone?: string;
          location?: string;
          bio?: string;
          creator_verification_status?: CreatorVerificationStatus;
          creator_verified_at?: string | null;
          creator_verification_rejection_reason?: string;
          admin_permissions?: Json;
          preferences?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string;
          role?: UserRole;
          avatar_url?: string | null;
          department?: string;
          flagged?: boolean;
          suspended?: boolean;
          job_title?: string;
          phone?: string;
          location?: string;
          bio?: string;
          creator_verification_status?: CreatorVerificationStatus;
          creator_verified_at?: string | null;
          creator_verification_rejection_reason?: string;
          admin_permissions?: Json;
          preferences?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      creator_verification_requests: {
        Row: {
          id: string;
          user_id: string;
          organization_name: string;
          address: string;
          phone: string;
          category_id: string;
          website_url: string | null;
          linkedin_url: string | null;
          facebook_url: string | null;
          document_url: string | null;
          status: CreatorVerificationStatus;
          rejection_reason: string;
          submitted_at: string;
          reviewed_at: string | null;
          reviewed_by: string | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          organization_name: string;
          address: string;
          phone: string;
          category_id: string;
          website_url?: string | null;
          linkedin_url?: string | null;
          facebook_url?: string | null;
          document_url?: string | null;
          status?: CreatorVerificationStatus;
          rejection_reason?: string;
          submitted_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string;
          organization_name?: string;
          address?: string;
          phone?: string;
          category_id?: string;
          website_url?: string | null;
          linkedin_url?: string | null;
          facebook_url?: string | null;
          document_url?: string | null;
          status?: CreatorVerificationStatus;
          rejection_reason?: string;
          submitted_at?: string;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
        };
        Relationships: [];
      };
      app_settings: {
        Row: {
          key: string;
          value: Json;
          updated_at: string;
        };
        Insert: {
          key: string;
          value?: Json;
          updated_at?: string;
        };
        Update: {
          key?: string;
          value?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      categories: {
        Row: {
          id: string;
          slug: string;
          name: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          name: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          name?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      courses: {
        Row: {
          id: string;
          title: string;
          description: string;
          instructor_name: string;
          instructor_profession: string;
          instructor_socials: Json;
          category_id: string | null;
          status: CourseStatus;
          thumbnail_url: string | null;
          enrollment_count: number;
          pricing_type: PricingType;
          price: number | null;
          discount_price: number | null;
          discount_starts_at: string | null;
          discount_ends_at: string | null;
          public_listing: boolean;
          search_indexing: boolean;
          show_enrolled_count: boolean;
          allow_enrollment: boolean;
          issue_certificate: boolean;
          sequential_progression: boolean;
          max_students: number;
          published_at: string | null;
          rating_avg: number;
          rating_count: number;
          created_by: string | null;
          origin: CourseOrigin;
          admin_disabled: boolean;
          admin_disabled_reason: string;
          admin_disabled_at: string | null;
          admin_disabled_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          title: string;
          description?: string;
          instructor_name?: string;
          instructor_profession?: string;
          instructor_socials?: Json;
          category_id?: string | null;
          status?: CourseStatus;
          thumbnail_url?: string | null;
          enrollment_count?: number;
          pricing_type?: PricingType;
          price?: number | null;
          discount_price?: number | null;
          discount_starts_at?: string | null;
          discount_ends_at?: string | null;
          public_listing?: boolean;
          search_indexing?: boolean;
          show_enrolled_count?: boolean;
          allow_enrollment?: boolean;
          issue_certificate?: boolean;
          sequential_progression?: boolean;
          max_students?: number;
          published_at?: string | null;
          rating_avg?: number;
          rating_count?: number;
          created_by?: string | null;
          origin?: CourseOrigin;
          admin_disabled?: boolean;
          admin_disabled_reason?: string;
          admin_disabled_at?: string | null;
          admin_disabled_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          title?: string;
          description?: string;
          instructor_name?: string;
          instructor_profession?: string;
          instructor_socials?: Json;
          category_id?: string | null;
          status?: CourseStatus;
          thumbnail_url?: string | null;
          enrollment_count?: number;
          pricing_type?: PricingType;
          price?: number | null;
          discount_price?: number | null;
          discount_starts_at?: string | null;
          discount_ends_at?: string | null;
          public_listing?: boolean;
          search_indexing?: boolean;
          show_enrolled_count?: boolean;
          allow_enrollment?: boolean;
          issue_certificate?: boolean;
          sequential_progression?: boolean;
          max_students?: number;
          published_at?: string | null;
          rating_avg?: number;
          rating_count?: number;
          created_by?: string | null;
          origin?: CourseOrigin;
          admin_disabled?: boolean;
          admin_disabled_reason?: string;
          admin_disabled_at?: string | null;
          admin_disabled_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      modules: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          position: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          position?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      lessons: {
        Row: {
          id: string;
          module_id: string;
          title: string;
          type: LessonType;
          position: number;
          meta: string;
          duration: string;
          description: string;
          video_url: string;
          asset_url: string;
          quiz_questions: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          module_id: string;
          title: string;
          type: LessonType;
          position?: number;
          meta?: string;
          duration?: string;
          description?: string;
          video_url?: string;
          asset_url?: string;
          quiz_questions?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          module_id?: string;
          title?: string;
          type?: LessonType;
          position?: number;
          meta?: string;
          duration?: string;
          description?: string;
          video_url?: string;
          asset_url?: string;
          quiz_questions?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      purchases: {
        Row: {
          id: string;
          user_id: string;
          course_id: string | null;
          kind: PurchaseKind;
          amount: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id?: string | null;
          kind: PurchaseKind;
          amount: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string | null;
          kind?: PurchaseKind;
          amount?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          lesson_id: string;
          score: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          lesson_id: string;
          score: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          lesson_id?: string;
          score?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      certificate_templates: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          description: string;
          signatory_name: string;
          signatory_title: string;
          design: string;
          colors: Json;
          institution_name: string;
          logo_url: string | null;
          signature_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          course_id: string;
          title: string;
          description?: string;
          signatory_name?: string;
          signatory_title?: string;
          design?: string;
          colors?: Json;
          institution_name?: string;
          logo_url?: string | null;
          signature_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          course_id?: string;
          title?: string;
          description?: string;
          signatory_name?: string;
          signatory_title?: string;
          design?: string;
          colors?: Json;
          institution_name?: string;
          logo_url?: string | null;
          signature_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      issued_certificates: {
        Row: {
          id: string;
          template_id: string;
          user_id: string;
          credential_code: string;
          issued_at: string;
        };
        Insert: {
          id?: string;
          template_id: string;
          user_id: string;
          credential_code?: string;
          issued_at?: string;
        };
        Update: {
          id?: string;
          template_id?: string;
          user_id?: string;
          credential_code?: string;
          issued_at?: string;
        };
        Relationships: [];
      };
      audit_logs: {
        Row: {
          id: number;
          actor_id: string | null;
          user_label: string;
          event_type: string;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: never;
          actor_id?: string | null;
          user_label: string;
          event_type: string;
          status?: string;
          created_at?: string;
        };
        Update: {
          id?: never;
          actor_id?: string | null;
          user_label?: string;
          event_type?: string;
          status?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      enrollments: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          progress: number;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          progress?: number;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          progress?: number;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      reviews: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          rating: number;
          comment: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          rating: number;
          comment?: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          rating?: number;
          comment?: string;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          kind: string;
          title: string;
          message: string;
          href: string | null;
          read_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          kind?: string;
          title: string;
          message?: string;
          href?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          kind?: string;
          title?: string;
          message?: string;
          href?: string | null;
          read_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      lesson_progress: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          lesson_id: string;
          completed_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          lesson_id: string;
          completed_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          lesson_id?: string;
          completed_at?: string;
        };
        Relationships: [];
      };
      favorites: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          course_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          course_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          course_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      activity_events: {
        Row: {
          id: number;
          user_id: string;
          kind: string;
          occurred_at: string;
        };
        Insert: {
          id?: never;
          user_id: string;
          kind?: string;
          occurred_at?: string;
        };
        Update: {
          id?: never;
          user_id?: string;
          kind?: string;
          occurred_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_user_role: {
        Args: Record<PropertyKey, never>;
        Returns: UserRole;
      };
      is_staff: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_creator: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_verified_creator: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      can_manage_owned_course: {
        Args: { cid: string };
        Returns: boolean;
      };
      is_author: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      is_course_owner: {
        Args: { cid: string };
        Returns: boolean;
      };
      course_owner_is_active: {
        Args: { owner_id: string };
        Returns: boolean;
      };
      inactive_course_owner_ids: {
        Args: { owner_ids: string[] };
        Returns: string[];
      };
      admin_dashboard_stats: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_engagement_heatmap: {
        Args: Record<PropertyKey, never>;
        Returns: {
          day_index: number;
          hour_index: number;
          value: number;
        }[];
      };
      admin_user_management_stats: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_managed_users: {
        Args: Record<PropertyKey, never>;
        Returns: {
          id: string;
          full_name: string;
          email: string;
          department: string;
          role: string;
          course_count: number;
          avg_progress: number;
          status: string;
          created_at: string;
          flagged: boolean;
          suspended: boolean;
          avatar_url: string | null;
        }[];
      };
      admin_staff_list: {
        Args: Record<PropertyKey, never>;
        Returns: {
          id: string;
          full_name: string;
          email: string;
          role: UserRole;
          last_active_at: string | null;
          admin_permissions: Json;
          suspended: boolean;
          avatar_url: string | null;
        }[];
      };
      admin_set_user_permissions: {
        Args: { target_id: string; new_permissions: Json };
        Returns: undefined;
      };
      admin_set_user_flagged: {
        Args: { target_id: string; is_flagged: boolean };
        Returns: undefined;
      };
      admin_set_user_suspended: {
        Args: { target_id: string; is_suspended: boolean };
        Returns: undefined;
      };
      admin_analytics_summary: {
        Args: { range_days?: number };
        Returns: Json;
      };
      admin_certificate_templates: {
        Args: Record<PropertyKey, never>;
        Returns: {
          id: string;
          course_id: string;
          course_title: string;
          course_status: CourseStatus;
          title: string;
          description: string;
          signatory_name: string;
          signatory_title: string;
          design: string;
          colors: Json;
          institution_name: string;
          logo_url: string | null;
          signature_url: string | null;
          issued_count: number;
          created_at: string;
        }[];
      };
      admin_engagement_trend: {
        Args: { range_days?: number };
        Returns: {
          bucket_start: string;
          value: number;
        }[];
      };
      admin_profile_overview: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      admin_set_user_role: {
        Args: { target_id: string; new_role: UserRole };
        Returns: undefined;
      };
      admin_storage_usage: {
        Args: Record<PropertyKey, never>;
        Returns: number;
      };
      creator_dashboard_stats: {
        Args: Record<PropertyKey, never>;
        Returns: Json;
      };
      creator_analytics_summary: {
        Args: { range_days?: number };
        Returns: Json;
      };
      creator_engagement_trend: {
        Args: { range_days?: number };
        Returns: {
          bucket_start: string;
          value: number;
        }[];
      };
      creator_course_learners: {
        Args: Record<PropertyKey, never>;
        Returns: {
          enrollment_id: string;
          user_id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          course_id: string;
          course_title: string;
          progress: number;
          completed_at: string | null;
          enrolled_at: string;
        }[];
      };
      admin_creators_list: {
        Args: Record<PropertyKey, never>;
        Returns: {
          id: string;
          full_name: string;
          email: string;
          avatar_url: string | null;
          suspended: boolean;
          created_at: string;
          course_count: number;
          published_count: number;
          last_active_at: string | null;
          verification_status: CreatorVerificationStatus;
          verified_at: string | null;
          rejection_reason: string;
          verification_request_id: string | null;
          organization_name: string | null;
          address: string | null;
          phone: string | null;
          category_name: string | null;
          website_url: string | null;
          linkedin_url: string | null;
          facebook_url: string | null;
          document_url: string | null;
          verification_submitted_at: string | null;
        }[];
      };
      creator_submit_verification: {
        Args: {
          organization_name: string;
          address: string;
          phone: string;
          category_id: string;
          website_url?: string | null;
          linkedin_url?: string | null;
          facebook_url?: string | null;
          document_url?: string | null;
        };
        Returns: string;
      };
      admin_review_creator_verification: {
        Args: {
          request_id: string;
          decision: "approved" | "rejected";
          reason?: string;
        };
        Returns: {
          creator_id: string;
          creator_email: string;
          creator_name: string;
        }[];
      };
      admin_revoke_creator_verification: {
        Args: { target_user_id: string; reason: string };
        Returns: {
          creator_id: string;
          creator_email: string;
          creator_name: string;
        }[];
      };
      admin_set_course_disabled: {
        Args: {
          target_course_id: string;
          is_disabled: boolean;
          reason?: string;
        };
        Returns: undefined;
      };
      apply_intended_signup_role: {
        Args: { target_id: string; desired: string };
        Returns: undefined;
      };
      has_admin_permission: {
        Args: { perm: string };
        Returns: boolean;
      };
      owns_storage_object: {
        Args: { object_name: string };
        Returns: boolean;
      };
      claim_ai_generation: {
        Args: { usage_kind?: string; daily_limit?: number };
        Returns: { allowed: boolean; remaining: number | null };
      };
    };
    Enums: {
      user_role: UserRole;
      course_status: CourseStatus;
      pricing_type: PricingType;
      lesson_type: LessonType;
      purchase_kind: PurchaseKind;
      creator_verification_status: CreatorVerificationStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}

export type Profile = Database["public"]["Tables"]["profiles"]["Row"];
export type Category = Database["public"]["Tables"]["categories"]["Row"];
export type CourseRow = Database["public"]["Tables"]["courses"]["Row"];
export type EnrollmentRow = Database["public"]["Tables"]["enrollments"]["Row"];
export type ActivityEventRow =
  Database["public"]["Tables"]["activity_events"]["Row"];
export type LessonRow = Database["public"]["Tables"]["lessons"]["Row"];
export type ModuleRow = Database["public"]["Tables"]["modules"]["Row"];
export type LessonProgressRow =
  Database["public"]["Tables"]["lesson_progress"]["Row"];
