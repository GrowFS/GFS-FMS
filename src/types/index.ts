import type { OrganizationRole } from "@/lib/constants/org-roles";

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Organization = {
  id: string;
  name: string;
  slug: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type OrganizationMember = {
  id: string;
  organization_id: string;
  user_id: string;
  role: OrganizationRole;
  department_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type Department = {
  id: string;
  organization_id: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

export type OrganizationMemberListItem = {
  id: string;
  organization_id: string;
  user_id: string;
  role: OrganizationRole;
  department_id: string | null;
  department_name: string | null;
  is_active: boolean;
  created_at: string;
  email: string;
  full_name: string | null;
};

export type ProcessTemplateVersionStatus = "draft" | "published" | "archived";

export type ProcessTemplate = {
  id: string;
  organization_id: string;
  name: string;
  description: string | null;
  is_active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
};

export type ProcessTemplateVersion = {
  id: string;
  organization_id: string;
  process_template_id: string;
  version_number: number;
  status: ProcessTemplateVersionStatus;
  published_at: string | null;
  published_by: string | null;
  created_at: string;
  updated_at: string;
};

export type ProcessTemplateTask = {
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
  default_assignee_name: string | null;
  default_assignee_email: string | null;
  created_at: string;
  updated_at: string;
};

export type TemplateDependencyType =
  | "finish_to_start"
  | "start_to_start"
  | "finish_to_finish"
  | "start_to_finish";

export type ProcessTemplateDependency = {
  id: string;
  organization_id: string;
  process_template_version_id: string;
  predecessor_task_id: string;
  successor_task_id: string;
  dependency_type: TemplateDependencyType;
  logic_type: "and" | "or";
  created_at: string;
};

export type ProcessTemplateListItem = ProcessTemplate & {
  latest_version: Pick<
    ProcessTemplateVersion,
    "id" | "version_number" | "status" | "published_at"
  > | null;
  draft_version: Pick<ProcessTemplateVersion, "id" | "version_number"> | null;
};

export type ProcessTemplateDetail = ProcessTemplate & {
  versions: ProcessTemplateVersion[];
  draft_tasks: ProcessTemplateTask[];
  draft_dependencies: ProcessTemplateDependency[];
};

export type ProcessTemplateCreate = {
  name: string;
  description?: string | null;
};

export type ProcessTemplateTaskCreate = {
  title: string;
  description?: string | null;
  sort_order?: number;
  default_assignee_id?: string | null;
  default_target_days?: number | null;
};

export type AppNotification = {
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

export type ProcessInstanceStatus =
  | "planned"
  | "active"
  | "on_hold"
  | "completed"
  | "cancelled";

export type TaskStatus =
  | "pending"
  | "ready"
  | "in_progress"
  | "blocked"
  | "completed"
  | "cancelled";

export type ProcessInstance = {
  id: string;
  organization_id: string;
  process_template_version_id: string;
  name: string;
  status: ProcessInstanceStatus;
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

export type Task = {
  id: string;
  organization_id: string;
  process_instance_id: string;
  process_template_task_id: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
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

export type TaskDependency = {
  id: string;
  organization_id: string;
  process_instance_id: string;
  predecessor_task_id: string;
  successor_task_id: string;
  dependency_type: string;
  logic_type: "and" | "or";
  created_at: string;
};

export type ProcessInstanceListItem = ProcessInstance & {
  template_name: string | null;
  version_number: number | null;
  task_count: number;
};

export type TaskAssignmentSummary = {
  task_id: string;
  assignee_id: string;
  assignee_email: string;
  assignee_name: string | null;
};

export type InstanceTask = Task & {
  assignment: TaskAssignmentSummary | null;
};

export type ProcessInstanceDetail = ProcessInstance & {
  template_name: string | null;
  version_number: number | null;
  tasks: InstanceTask[];
  task_dependencies: TaskDependency[];
};

export type PublishedTemplateVersion = {
  id: string;
  process_template_id: string;
  template_name: string;
  version_number: number;
  published_at: string | null;
  task_count: number;
};

export type Invitation = {
  id: string;
  organization_id: string;
  email: string;
  role: OrganizationRole;
  invited_by: string;
  token_hash: string;
  expires_at: string;
  accepted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type InvitationWithLink = Invitation & {
  invite_url: string;
};

export type PlatformOrganizationListItem = Organization & {
  member_count: number;
};

export type PlatformAdminListItem = {
  user_id: string;
  email: string;
  full_name: string | null;
  created_at: string;
};

export type CreatePlatformOrganizationResult = {
  organization: PlatformOrganizationListItem;
  founder:
    | {
        kind: "member_added";
        email: string;
        user_id: string;
      }
    | {
        kind: "invitation_sent";
        email: string;
        invitation: InvitationWithLink;
      };
};

export type SessionUser = {
  id: string;
  email: string;
  profile: Profile | null;
  isPlatformAdmin: boolean;
  organizations: Array<{
    organization: Organization;
    membership: OrganizationMember;
  }>;
  activeOrganizationId: string | null;
  activeRole: OrganizationRole | null;
};
