export interface Member {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  pathways_path: string | null;
  pathways_level: number | null;
  current_project: string | null;
  pathways_path_2: string | null;
  pathways_level_2: number | null;
  join_date: string | null; // ISO date
  is_inducted: boolean;
  mentor: string | null;
  is_active: boolean;
  notes: string | null;
  created_at: string;
}

export interface ExternalMember {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  club_name: string | null;
  pathways_path: string | null;
  pathways_level: number | null;
  notes: string | null;
  created_at: string;
}

export interface Role {
  id: string;
  name: string;
  description: string | null;
  sort_order: number;
}

export interface ChecklistItem {
  label: string;
  done: boolean;
}

export type MeetingStatus = "planned" | "completed" | "cancelled";

export interface Meeting {
  id: string;
  meeting_date: string; // ISO date
  theme: string | null;
  status: MeetingStatus;
  checklist: ChecklistItem[];
  notes: string | null;
  created_at: string;
}

export interface RoleAssignment {
  id: string;
  meeting_id: string;
  role_id: string;
  member_id: string | null;
  external_member_id: string | null;
  speech_title: string | null;
  project_name: string | null;
  is_confirmed: boolean;
  is_completed: boolean;
  created_at: string;
  // joined fields (populated by API, not stored)
  role_name?: string;
  member_name?: string;
  external_member_name?: string;
}

export interface RoleSuggestion {
  role_id: string;
  role_name: string;
  suggested_member_id: string | null;
  suggested_member_name: string | null;
  reason: string;
}
