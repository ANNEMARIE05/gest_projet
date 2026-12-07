export type AppRoleMode = 'admin' | 'user';

export type NavTab =
  | 'dashboard'
  | 'users'
  | 'profiles'
  | 'projects'
  | 'tasks'
  | 'blocker_settings'
  | 'planning'
  | 'notifications'
  | 'history'
  | 'profile';

export type PermissionCategory = 'Utilisateurs' | 'Profils' | 'Projets' | 'Tâches' | 'Système';

export interface Permission {
  id: string;
  code: string;
  label: string;
  description: string;
  category: PermissionCategory;
}

export interface Profile {
  id: string;
  name: string;
  description: string;
  isSystem?: boolean;
  permissionIds: string[]; // PROFIL_PERMISSION relation
}

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  jobTitle: string;
  department: string;
  avatar?: string;
  profileId: string; // UTILISATEUR -> PROFIL
  active: boolean;
  createdAt: string;
}

export type ProjectColor = 'purple' | 'blue' | 'cyan' | 'indigo' | 'emerald';

export interface ProjectMember {
  userId: string;
  roleInProject: string;
  assignedAt: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  color: ProjectColor;
  status: 'active' | 'archived';
  deadline: string;
  createdAt: string;
  members: ProjectMember[]; // PROJET_MEMBRE relation
}

export type TaskStatus = 'in_progress' | 'todo' | 'upcoming' | 'blocked' | 'done';
export type TaskPriority = 'high' | 'medium' | 'low';

export interface Task {
  id: string;
  projectId: string; // TACHE -> PROJET
  assigneeId: string; // TACHE -> UTILISATEUR
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  progress: number; // 0 to 100
  dueDate: string; // YYYY-MM-DD
  blockerReason?: string;
  blockerReportedAt?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  projectId: string;
  date: string; // YYYY-MM-DD
  startTime: string;
  endTime: string;
  type: 'meeting' | 'deadline' | 'milestone';
  location: string;
  attendeeIds: string[];
}

export interface NotificationItem {
  id: string;
  userId: string; // recipient or 'all'
  title: string;
  message: string;
  type: 'blocker' | 'assignment' | 'status' | 'reminder';
  createdAt: string;
  read: boolean;
  relatedProjectId?: string;
  relatedTaskId?: string;
}

export type HistoryEntityType = 'UTILISATEUR' | 'PROFIL' | 'PERMISSION' | 'PROJET' | 'TACHE';

export interface BlockerOption {
  id: string;
  label: string;
  description: string;
  active: boolean;
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  actorId: string;
  action: string;
  entityType: HistoryEntityType;
  entityLabel: string;
  details: string;
  timestamp: string;
}
