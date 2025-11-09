export type UserRole = 'PLATFORM_ADMIN' | 'COMPANY_ADMIN' | 'EMPLOYEE';
export type PackageType = 'TYPE_A' | 'TYPE_B';
export type ExamType = 'PRE_ASSESSMENT' | 'POST_ASSESSMENT' | 'GENERAL';
export type CourseStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED';
export type ContentType = 'VIDEO' | 'SLIDES' | 'TEXT';

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  employee_id?: string;
  role: UserRole;
  company_id?: string;
  created_at: string;
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  package_type: PackageType;
  license_limit: number;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  content_type: ContentType;
  content_url?: string;
  content_data?: any;
  duration_minutes: number;
  order_index: number;
  created_at: string;
}

export interface Quiz {
  id: string;
  course_id: string;
  question: string;
  options: string[];
  correct_answer: string;
  explanation?: string;
  order_index: number;
}

export interface Exam {
  id: string;
  title: string;
  description: string;
  exam_type: ExamType;
  passing_score: number;
  time_limit_minutes?: number;
  created_at: string;
}

export interface ExamQuestion {
  id: string;
  exam_id: string;
  question: string;
  options: string[];
  correct_answer: string;
  explanation?: string;
  order_index: number;
}

export interface EmployeeCourse {
  id: string;
  employee_id: string;
  course_id: string;
  assigned_at: string;
  started_at?: string;
  completed_at?: string;
  status: CourseStatus;
}

export interface ExamResult {
  id: string;
  employee_id: string;
  exam_id: string;
  score: number;
  total_questions: number;
  percentage: number;
  passed: boolean;
  answers: Array<{
    question_id: string;
    selected_answer: string;
    correct_answer: string;
    is_correct: boolean;
  }>;
  started_at: string;
  completed_at: string;
  certificate_url?: string;
}

export interface PublicAssessment {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  company_name?: string;
  job_title?: string;
  score: number;
  total_questions: number;
  answers: Array<{
    question: string;
    selected_answer: string;
    correct_answer: string;
    is_correct: boolean;
  }>;
  completed_at: string;
}

export interface DemoRequest {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  company_name?: string;
  message?: string;
  created_at: string;
}

export type PhishingCampaignStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'RUNNING' | 'COMPLETED' | 'REJECTED';
export type PhishingTemplateCategory = 'CREDENTIAL_HARVEST' | 'SOCIAL_ENGINEERING' | 'EXECUTIVE_IMPERSONATION' | 'FINANCIAL' | 'GENERAL';
export type PhishingDifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';
export type PhishingPriority = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';

export interface PhishingCampaignQuota {
  id: string;
  company_id: string;
  annual_quota: number;
  used_campaigns: number;
  quota_year: number;
  last_reset_date: string;
  created_at: string;
  updated_at: string;
}

export interface PhishingTemplate {
  id: string;
  name: string;
  description: string;
  subject: string;
  html_content: string;
  category: PhishingTemplateCategory;
  difficulty_level: PhishingDifficultyLevel;
  language: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface PhishingCampaignRequest {
  id: string;
  ticket_number: string;
  company_id: string;
  requested_by: string;
  campaign_name: string;
  template_id?: string;
  target_departments: string[];
  target_employee_count: number;
  scheduled_date?: string;
  status: PhishingCampaignStatus;
  priority: PhishingPriority;
  notes?: string;
  admin_notes?: string;
  approved_by?: string;
  approved_at?: string;
  rejected_reason?: string;
  email_subject?: string;
  email_html_body?: string;
  email_text_body?: string;
  landing_page_html?: string;
  redirect_url?: string;
  from_address?: string;
  from_name?: string;
  track_opens?: boolean;
  track_clicks?: boolean;
  capture_credentials?: boolean;
  capture_passwords?: boolean;
  created_at: string;
  updated_at: string;
}

export interface PhishingCampaign {
  id: string;
  request_id?: string;
  company_id: string;
  gophish_campaign_id?: string;
  campaign_name: string;
  template_id?: string;
  status: PhishingCampaignStatus;
  launch_date?: string;
  completion_date?: string;
  total_targets: number;
  emails_sent: number;
  emails_opened: number;
  links_clicked: number;
  data_submitted: number;
  emails_reported: number;
  credentials_entered?: number;
  click_rate?: number;
  reporting_rate?: number;
  credential_rate?: number;
  open_rate?: number;
  created_at: string;
  updated_at: string;
}

export interface PhishingCampaignTarget {
  id: string;
  campaign_id: string;
  employee_id: string;
  email: string;
  department_id?: string;
  status: string;
  sent_at?: string;
  opened_at?: string;
  clicked_at?: string;
  submitted_at?: string;
  reported_at?: string;
  credentials_entered?: boolean;
  credentials_entered_at?: string;
  ip_address?: string;
  user_agent?: string;
  browser?: string;
  os?: string;
  created_at: string;
}

export interface DepartmentVulnerabilityStats {
  id: string;
  company_id: string;
  department_id: string;
  campaign_id: string;
  total_targets: number;
  emails_opened: number;
  links_clicked: number;
  credentials_entered: number;
  emails_reported: number;
  vulnerability_score: number;
  calculated_at: string;
}

export interface PhishingDomain {
  id: string;
  company_id: string;
  domain_name: string;
  is_verified: boolean;
  dns_record?: string;
  verification_token?: string;
  verified_at?: string;
  created_at: string;
  updated_at: string;
}
