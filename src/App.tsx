import React, { useEffect, useMemo, useState } from 'react';
import {
  AppRoleMode,
  BlockerOption,
  CalendarEvent,
  HistoryEntityType,
  HistoryEntry,
  NavTab,
  NotificationItem,
  Profile,
  Project,
  ProjectMember,
  Task,
  TaskStatus,
  User,
} from './types';
import {
  INITIAL_BLOCKER_OPTIONS,
  INITIAL_EVENTS,
  INITIAL_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_PERMISSIONS,
  INITIAL_PROFILES,
  INITIAL_PROJECTS,
  INITIAL_TASKS,
  INITIAL_USERS,
} from './data/initialData';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { DashboardHome } from './components/DashboardHome';
import { UsersView } from './components/UsersView';
import { ProfilesPermissionsView } from './components/ProfilesPermissionsView';
import { ProjectsView } from './components/ProjectsView';
import { TasksView } from './components/TasksView';
import { BlockerSettingsView } from './components/BlockerSettingsView';
import { PlanningView } from './components/PlanningView';
import { NotificationsView } from './components/NotificationsView';
import { HistoryView } from './components/HistoryView';
import { ProfileView } from './components/ProfileView';
import { DEFAULT_DEMO_PASSWORD, LoginView } from './components/LoginView';
import {
  CreateTaskModal,
  ProjectMembersModal,
  ProjectModal,
  ReportBlockerModal,
  TaskDetailModal,
  UserModal,
} from './components/Modals';

const STORAGE_KEY = 'klara_workspace_state_v2';
const AUTH_STORAGE_KEY = 'klara_auth_session_v1';
const SIDEBAR_COLLAPSED_KEY = 'klara_sidebar_collapsed_v1';

function loadAuthenticatedUserId(users: User[]): string | null {
  try {
    const savedId =
      localStorage.getItem(AUTH_STORAGE_KEY) || sessionStorage.getItem(AUTH_STORAGE_KEY);
    if (!savedId) return null;
    const match = users.find((u) => u.id === savedId && u.active);
    return match ? match.id : null;
  } catch {
    return null;
  }
}

interface PersistedState {
  users: User[];
  profiles: Profile[];
  projects: Project[];
  tasks: Task[];
  events: CalendarEvent[];
  notifications: NotificationItem[];
  history: HistoryEntry[];
  customBlockerOptions: BlockerOption[];
  excludedBlockerTaskIds: string[];
  allowOtherBlockerOption: boolean;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error('empty');
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      users: parsed.users?.length ? parsed.users : INITIAL_USERS,
      profiles: parsed.profiles?.length ? parsed.profiles : INITIAL_PROFILES,
      projects: parsed.projects?.length ? parsed.projects : INITIAL_PROJECTS,
      tasks: parsed.tasks?.length ? parsed.tasks : INITIAL_TASKS,
      events: parsed.events?.length ? parsed.events : INITIAL_EVENTS,
      notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
      history: parsed.history?.length ? parsed.history : INITIAL_HISTORY,
      customBlockerOptions: parsed.customBlockerOptions ?? INITIAL_BLOCKER_OPTIONS,
      excludedBlockerTaskIds: parsed.excludedBlockerTaskIds ?? [],
      allowOtherBlockerOption: parsed.allowOtherBlockerOption ?? true,
    };
  } catch {
    return {
      users: INITIAL_USERS,
      profiles: INITIAL_PROFILES,
      projects: INITIAL_PROJECTS,
      tasks: INITIAL_TASKS,
      events: INITIAL_EVENTS,
      notifications: INITIAL_NOTIFICATIONS,
      history: INITIAL_HISTORY,
      customBlockerOptions: INITIAL_BLOCKER_OPTIONS,
      excludedBlockerTaskIds: [],
      allowOtherBlockerOption: true,
    };
  }
}

function nowTimestampFr(): string {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `07/12/2026 à ${hh}:${mm}`;
}

export default function App() {
  const initial = useMemo(() => loadPersistedState(), []);

  const [users, setUsers] = useState<User[]>(initial.users);
  const [profiles, setProfiles] = useState<Profile[]>(initial.profiles);
  const [projects, setProjects] = useState<Project[]>(initial.projects);
  const [tasks, setTasks] = useState<Task[]>(initial.tasks);
  const [events, setEvents] = useState<CalendarEvent[]>(initial.events);
  const [notifications, setNotifications] = useState<NotificationItem[]>(initial.notifications);
  const [history, setHistory] = useState<HistoryEntry[]>(initial.history);
  const [customBlockerOptions, setCustomBlockerOptions] = useState<BlockerOption[]>(
    initial.customBlockerOptions
  );
  const [excludedBlockerTaskIds, setExcludedBlockerTaskIds] = useState<string[]>(
    initial.excludedBlockerTaskIds
  );
  const [allowOtherBlockerOption, setAllowOtherBlockerOption] = useState<boolean>(
    initial.allowOtherBlockerOption
  );

  const initialAuthUserId = useMemo(() => loadAuthenticatedUserId(initial.users), [initial.users]);
  const initialAuthUser = initial.users.find((u) => u.id === initialAuthUserId);

  const [authenticatedUserId, setAuthenticatedUserId] = useState<string | null>(initialAuthUserId);
  const [currentUserId, setCurrentUserId] = useState<string>(initialAuthUser?.id || 'u-sophie');
  const [roleMode, setRoleMode] = useState<AppRoleMode>(
    initialAuthUser ? (initialAuthUser.profileId === 'prof-admin' ? 'admin' : 'user') : 'admin'
  );
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(SIDEBAR_COLLAPSED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  // Modals State
  const [projectModalState, setProjectModalState] = useState<{
    open: boolean;
    editing: Project | null;
  }>({ open: false, editing: null });

  const [userModalState, setUserModalState] = useState<{
    open: boolean;
    editing: User | null;
  }>({ open: false, editing: null });

  const [createTaskModalState, setCreateTaskModalState] = useState<{
    open: boolean;
    defaultStatus?: TaskStatus;
    defaultProjectId?: string;
  }>({ open: false });

  const [selectedTaskModal, setSelectedTaskModal] = useState<Task | null>(null);

  const [reportBlockerState, setReportBlockerState] = useState<{
    open: boolean;
    task: Task | null;
  }>({ open: false, task: null });

  const [membersModalProject, setMembersModalProject] = useState<Project | null>(null);

  // Persist to localStorage
  useEffect(() => {
    try {
      const state: PersistedState = {
        users,
        profiles,
        projects,
        tasks,
        events,
        notifications,
        history,
        customBlockerOptions,
        excludedBlockerTaskIds,
        allowOtherBlockerOption,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    users,
    profiles,
    projects,
    tasks,
    events,
    notifications,
    history,
    customBlockerOptions,
    excludedBlockerTaskIds,
    allowOtherBlockerOption,
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];

  const logHistory = (
    action: string,
    entityType: HistoryEntityType,
    entityLabel: string,
    details: string
  ) => {
    const entry: HistoryEntry = {
      id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      actorId: currentUser.id,
      action,
      entityType,
      entityLabel,
      details,
      timestamp: nowTimestampFr(),
    };
    setHistory((prev) => [entry, ...prev]);
  };

  // Switch between Admin view and User view
  const handleSwitchRoleMode = (mode: AppRoleMode) => {
    setRoleMode(mode);
    if (mode === 'admin') {
      const adminUser = users.find((u) => u.profileId === 'prof-admin' && u.active) || users[0];
      setCurrentUserId(adminUser.id);
      if (activeTab === 'planning') {
        setActiveTab('dashboard');
      }
    } else {
      const memberUser =
        users.find((u) => u.id === 'u-lucas' && u.active) ||
        users.find((u) => u.profileId !== 'prof-admin' && u.active) ||
        users[0];
      setCurrentUserId(memberUser.id);
      if (
        activeTab === 'users' ||
        activeTab === 'profiles' ||
        activeTab === 'blocker_settings' ||
        activeTab === 'history'
      ) {
        setActiveTab('dashboard');
      }
    }
  };

  const handleSwitchUser = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    setCurrentUserId(target.id);
    const isAdmin = target.profileId === 'prof-admin';
    setRoleMode(isAdmin ? 'admin' : 'user');
    setActiveTab('dashboard');
  };

  // Scoped datasets based on roleMode (Admin sees all; User sees authorized projects & their tasks)
  const visibleProjects = useMemo(() => {
    if (roleMode === 'admin') return projects;
    return projects.filter((p) => p.members.some((m) => m.userId === currentUser.id));
  }, [projects, roleMode, currentUser.id]);

  const visibleTasks = useMemo(() => {
    if (roleMode === 'admin') return tasks;
    const allowedProjIds = new Set(visibleProjects.map((p) => p.id));
    return tasks.filter(
      (t) => t.assigneeId === currentUser.id || allowedProjIds.has(t.projectId)
    );
  }, [tasks, roleMode, currentUser.id, visibleProjects]);

  const visibleEvents = useMemo(() => {
    if (roleMode === 'admin') return events;
    const allowedProjIds = new Set(visibleProjects.map((p) => p.id));
    return events.filter(
      (e) => e.attendeeIds.includes(currentUser.id) || allowedProjIds.has(e.projectId)
    );
  }, [events, roleMode, currentUser.id, visibleProjects]);

  const visibleNotifications = useMemo(() => {
    return notifications.filter((n) => n.userId === 'all' || n.userId === currentUser.id);
  }, [notifications, currentUser.id]);

  const unreadNotificationsCount = visibleNotifications.filter((n) => !n.read).length;

  // --- CRUD Handlers ---

  const handleSaveProject = (data: {
    id?: string;
    name: string;
    description: string;
    deadline: string;
  }) => {
    if (data.id) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === data.id
            ? {
                ...p,
                name: data.name,
                description: data.description,
                deadline: data.deadline,
              }
            : p
        )
      );
      logHistory('Projet modifié', 'PROJET', data.name, `Échéance mise à jour au ${data.deadline}.`);
      showToast(`Projet « ${data.name} » mis à jour.`);
    } else {
      const newProj: Project = {
        id: `proj-${Date.now()}`,
        name: data.name,
        description: data.description,
        color: 'indigo',
        status: 'active',
        deadline: data.deadline,
        createdAt: '2026-12-07',
        members: [
          {
            userId: currentUser.id,
            roleInProject: 'Responsable',
            assignedAt: '2026-12-07',
          },
        ],
      };
      setProjects((prev) => [newProj, ...prev]);
      logHistory('Projet créé', 'PROJET', data.name, `Nouvel espace créé (échéance ${data.deadline}).`);
      showToast(`Projet « ${data.name} » créé.`);
    }
  };

  const handleToggleArchiveProject = (projectId: string) => {
    const target = projects.find((p) => p.id === projectId);
    if (!target) return;
    const nextStatus = target.status === 'active' ? 'archived' : 'active';
    setProjects((prev) =>
      prev.map((p) => (p.id === projectId ? { ...p, status: nextStatus } : p))
    );
    logHistory(
      nextStatus === 'archived' ? 'Projet archivé' : 'Projet restauré',
      'PROJET',
      target.name,
      nextStatus === 'archived'
        ? 'Le projet a été déplacé dans les archives.'
        : 'Le projet a été réactivé.'
    );
    showToast(
      nextStatus === 'archived'
        ? `Projet « ${target.name} » archivé.`
        : `Projet « ${target.name} » restauré.`
    );
  };

  const handleSaveProjectMembers = (projectId: string, members: ProjectMember[]) => {
    const target = projects.find((p) => p.id === projectId);
    setProjects((prev) => prev.map((p) => (p.id === projectId ? { ...p, members } : p)));
    if (target) {
      logHistory(
        'Membres affectés',
        'PROJET',
        target.name,
        `Équipe mise à jour (${members.length} membres affectés).`
      );
      showToast(`Équipe du projet « ${target.name} » mise à jour.`);
    }
  };

  const handleSaveUser = (data: {
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    jobTitle: string;
    department: string;
    profileId: string;
  }) => {
    const profName = profiles.find((p) => p.id === data.profileId)?.name || 'Profil';
    if (data.id) {
      setUsers((prev) =>
        prev.map((u) => (u.id === data.id ? { ...u, ...data } : u))
      );
      logHistory(
        'Utilisateur modifié',
        'UTILISATEUR',
        `${data.firstName} ${data.lastName}`,
        `Informations mises à jour (profil ${profName}).`
      );
      showToast(`Compte de ${data.firstName} ${data.lastName} mis à jour.`);
    } else {
      const newUser: User = {
        id: `u-${Date.now()}`,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        jobTitle: data.jobTitle,
        department: data.department,
        profileId: data.profileId,
        active: true,
        createdAt: '2026-12-07',
      };
      setUsers((prev) => [...prev, newUser]);
      logHistory(
        'Utilisateur créé',
        'UTILISATEUR',
        `${newUser.firstName} ${newUser.lastName}`,
        `Nouveau compte créé avec le profil ${profName}.`
      );
      showToast(`Utilisateur ${newUser.firstName} ${newUser.lastName} créé.`);
    }
  };

  const handleToggleUserActive = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const nextActive = !target.active;
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, active: nextActive } : u)));
    logHistory(
      nextActive ? 'Compte activé' : 'Compte désactivé',
      'UTILISATEUR',
      `${target.firstName} ${target.lastName}`,
      nextActive ? 'Accès à la plateforme réactivé.' : 'Accès suspendu par l’administrateur.'
    );
    showToast(
      nextActive
        ? `${target.firstName} ${target.lastName} activé.`
        : `${target.firstName} ${target.lastName} désactivé.`
    );
  };

  const handleAssignProfile = (userId: string, profileId: string) => {
    const target = users.find((u) => u.id === userId);
    const prof = profiles.find((p) => p.id === profileId);
    if (!target || !prof) return;
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, profileId } : u)));
    logHistory(
      'Profil attribué',
      'UTILISATEUR',
      `${target.firstName} ${target.lastName}`,
      `Nouveau profil attribué : ${prof.name}.`
    );
    showToast(`Profil « ${prof.name} » attribué à ${target.firstName}.`);
  };

  const handleCreateProfile = (name: string, description: string) => {
    const newProf: Profile = {
      id: `prof-${Date.now()}`,
      name,
      description,
      permissionIds: ['perm-projects-view'],
    };
    setProfiles((prev) => [...prev, newProf]);
    logHistory('Profil créé', 'PROFIL', name, description);
    showToast(`Profil « ${name} » créé.`);
  };

  const handleUpdateProfileDetails = (profileId: string, name: string, description: string) => {
    setProfiles((prev) =>
      prev.map((p) => (p.id === profileId ? { ...p, name, description } : p))
    );
  };

  const handleDeleteProfile = (profileId: string) => {
    const target = profiles.find((p) => p.id === profileId);
    if (!target || target.isSystem) return;
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
    setUsers((prev) =>
      prev.map((u) => (u.profileId === profileId ? { ...u, profileId: 'prof-member' } : u))
    );
    logHistory('Profil supprimé', 'PROFIL', target.name, 'Les comptes associés ont été basculés sur Collaborateur.');
    showToast(`Profil « ${target.name} » supprimé.`);
  };

  const handleTogglePermission = (profileId: string, permissionId: string) => {
    const prof = profiles.find((p) => p.id === profileId);
    const perm = INITIAL_PERMISSIONS.find((p) => p.id === permissionId);
    if (!prof || !perm || prof.isSystem) return;
    const exists = prof.permissionIds.includes(permissionId);
    setProfiles((prev) =>
      prev.map((p) =>
        p.id === profileId
          ? {
              ...p,
              permissionIds: exists
                ? p.permissionIds.filter((id) => id !== permissionId)
                : [...p.permissionIds, permissionId],
            }
          : p
      )
    );
    logHistory(
      exists ? 'Permission retirée' : 'Permission accordée',
      'PERMISSION',
      prof.name,
      `${exists ? 'Retrait' : 'Ajout'} du droit « ${perm.label} ».`
    );
  };

  const handleCreateTask = (taskData: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskData,
      id: `t-${Date.now()}`,
    };
    setTasks((prev) => [newTask, ...prev]);
    logHistory('Tâche créée', 'TACHE', newTask.title, `Échéance fixée au ${newTask.dueDate}.`);
    showToast(`Tâche « ${newTask.title} » ajoutée.`);
  };

  const handleUpdateTaskStatus = (taskId: string, status: TaskStatus) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status,
              progress: status === 'done' ? 100 : t.progress,
              blockerReason: status !== 'blocked' ? undefined : t.blockerReason,
            }
          : t
      )
    );
    logHistory('Statut mis à jour', 'TACHE', target.title, `Nouveau statut : ${status}.`);
    showToast(`Statut de « ${target.title} » mis à jour.`);
  };

  const handleUpdateTaskProgress = (taskId: string, progress: number) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              progress,
              status: progress === 100 ? 'done' : t.status === 'done' ? 'in_progress' : t.status,
            }
          : t
      )
    );
  };

  const handleReportBlocker = (taskId: string, reason: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: 'blocked',
              blockerReason: reason,
              blockerReportedAt: nowTimestampFr(),
            }
          : t
      )
    );
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: 'all',
      title: `Blocage signalé : ${target.title}`,
      message: `${currentUser.firstName} ${currentUser.lastName} : ${reason}`,
      type: 'blocker',
      createdAt: "À l'instant",
      read: false,
      relatedProjectId: target.projectId,
      relatedTaskId: target.id,
    };
    setNotifications((prev) => [notif, ...prev]);
    logHistory('Blocage signalé', 'TACHE', target.title, `Raison : ${reason}`);
    showToast(`Blocage signalé sur « ${target.title} ».`);
  };

  const handleReportCustomBlocker = (subjectLabel: string, reason: string) => {
    const notif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: 'all',
      title: `Blocage signalé : ${subjectLabel}`,
      message: `${currentUser.firstName} ${currentUser.lastName} : ${reason}`,
      type: 'blocker',
      createdAt: "À l'instant",
      read: false,
    };
    setNotifications((prev) => [notif, ...prev]);
    logHistory('Blocage signalé', 'TACHE', subjectLabel, `Raison : ${reason}`);
    showToast(`Blocage signalé sur « ${subjectLabel} ».`);
  };

  const handleSaveBlockerOption = (data: { id?: string; label: string; description: string }) => {
    if (data.id) {
      setCustomBlockerOptions((prev) =>
        prev.map((opt) =>
          opt.id === data.id
            ? { ...opt, label: data.label, description: data.description }
            : opt
        )
      );
      logHistory('Tâche concernée modifiée', 'TACHE', data.label, data.description);
      showToast(`Élément « ${data.label} » mis à jour.`);
    } else {
      const newOpt: BlockerOption = {
        id: `blk-opt-${Date.now()}`,
        label: data.label,
        description: data.description,
        active: true,
        createdAt: '2026-12-07',
      };
      setCustomBlockerOptions((prev) => [newOpt, ...prev]);
      logHistory('Tâche concernée ajoutée', 'TACHE', data.label, data.description);
      showToast(`Élément « ${data.label} » ajouté aux tâches concernées.`);
    }
  };

  const handleToggleBlockerOptionActive = (optionId: string) => {
    const target = customBlockerOptions.find((o) => o.id === optionId);
    if (!target) return;
    setCustomBlockerOptions((prev) =>
      prev.map((o) => (o.id === optionId ? { ...o, active: !o.active } : o))
    );
    showToast(
      !target.active
        ? `« ${target.label} » activé dans le signalement.`
        : `« ${target.label} » masqué du signalement.`
    );
  };

  const handleDeleteBlockerOption = (optionId: string) => {
    const target = customBlockerOptions.find((o) => o.id === optionId);
    if (!target) return;
    setCustomBlockerOptions((prev) => prev.filter((o) => o.id !== optionId));
    logHistory('Tâche concernée supprimée', 'TACHE', target.label, 'Retiré de la liste de paramétrage.');
    showToast(`Élément « ${target.label} » supprimé.`);
  };

  const handleToggleBlockerTaskEligible = (taskId: string) => {
    setExcludedBlockerTaskIds((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId]
    );
  };

  const handleToggleAllowOtherBlocker = () => {
    setAllowOtherBlockerOption((prev) => !prev);
  };

  const handleClearBlocker = (taskId: string) => {
    const target = tasks.find((t) => t.id === taskId);
    if (!target) return;
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? { ...t, status: 'in_progress', blockerReason: undefined, blockerReportedAt: undefined }
          : t
      )
    );
    logHistory('Blocage résolu', 'TACHE', target.title, 'La tâche a repris son cours normal.');
    showToast(`Blocage levé sur « ${target.title} ».`);
  };

  const handleAddEvent = (eventData: Omit<CalendarEvent, 'id'>) => {
    setEvents((prev) => [{ ...eventData, id: `ev-${Date.now()}` }, ...prev]);
    showToast(`Activité « ${eventData.title} » ajoutée au planning.`);
  };

  const handleToggleNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: !n.read } : n)));
  };

  const handleMarkAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleDeleteNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleSaveProfileInfo = (
    userId: string,
    updates: Pick<User, 'firstName' | 'lastName' | 'jobTitle' | 'department'>
  ) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, ...updates } : u)));
    logHistory('Profil personnel mis à jour', 'UTILISATEUR', `${updates.firstName} ${updates.lastName}`, 'Informations personnelles actualisées.');
  };

  const handleChangePassword = (
    userId: string,
    currentPwd: string,
    newPwd: string
  ): { ok: true } | { ok: false; error: string } => {
    const target = users.find((u) => u.id === userId);
    if (!target) {
      return { ok: false, error: 'Utilisateur introuvable.' };
    }
    const expectedPassword = target.password || DEFAULT_DEMO_PASSWORD;
    if (currentPwd !== expectedPassword) {
      return { ok: false, error: 'Le mot de passe actuel est incorrect.' };
    }
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, password: newPwd } : u))
    );
    logHistory(
      'Mot de passe modifié',
      'UTILISATEUR',
      `${target.firstName} ${target.lastName}`,
      'Le mot de passe du compte a été modifié depuis Mon Profil.'
    );
    showToast('Mot de passe mis à jour.');
    return { ok: true };
  };

  const handleLogin = (
    email: string,
    password: string,
    rememberMe: boolean
  ): { ok: true } | { ok: false; error: string } => {
    const normalized = email.trim().toLowerCase();
    const matchedUser = users.find((u) => u.email.toLowerCase() === normalized);

    if (!matchedUser) {
      return { ok: false, error: 'Aucun compte trouvé avec cette adresse e-mail.' };
    }
    if (!matchedUser.active) {
      return { ok: false, error: 'Ce compte a été désactivé par un administrateur.' };
    }
    const expectedPassword = matchedUser.password || DEFAULT_DEMO_PASSWORD;
    if (password !== expectedPassword) {
      return { ok: false, error: 'Mot de passe incorrect. Veuillez réessayer.' };
    }

    setAuthenticatedUserId(matchedUser.id);
    setCurrentUserId(matchedUser.id);
    setRoleMode(matchedUser.profileId === 'prof-admin' ? 'admin' : 'user');
    setActiveTab('dashboard');
    setSelectedProjectId(null);

    try {
      if (rememberMe) {
        localStorage.setItem(AUTH_STORAGE_KEY, matchedUser.id);
        sessionStorage.removeItem(AUTH_STORAGE_KEY);
      } else {
        sessionStorage.setItem(AUTH_STORAGE_KEY, matchedUser.id);
        localStorage.removeItem(AUTH_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }

    showToast(`Bienvenue, ${matchedUser.firstName} !`);
    return { ok: true };
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      sessionStorage.removeItem(AUTH_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    setAuthenticatedUserId(null);
    setMobileMenuOpen(false);
    setSelectedProjectId(null);
    setSelectedTaskModal(null);
    setProjectModalState({ open: false, editing: null });
    setUserModalState({ open: false, editing: null });
    setCreateTaskModalState({ open: false });
    setReportBlockerState({ open: false, task: null });
    setMembersModalProject(null);
  };

  const handleToggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  const handleOpenNotification = (notification: NotificationItem) => {
    if (!notification.read) {
      setNotifications((prev) =>
        prev.map((n) => (n.id === notification.id ? { ...n, read: true } : n))
      );
    }
    if (notification.relatedTaskId) {
      const matchedTask = visibleTasks.find((t) => t.id === notification.relatedTaskId);
      if (matchedTask) {
        setSelectedTaskModal(matchedTask);
        return;
      }
    }
    if (notification.relatedProjectId) {
      const matchedProject = visibleProjects.find((p) => p.id === notification.relatedProjectId);
      if (matchedProject) {
        setSelectedProjectId(matchedProject.id);
        setActiveTab('projects');
        return;
      }
    }
    setActiveTab('notifications');
  };

  if (!authenticatedUserId) {
    return <LoginView users={users} profiles={profiles} onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen flex bg-[#F8F9FD] text-[#14151F]">
      <Sidebar
        roleMode={roleMode}
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab === 'projects') setSelectedProjectId(null);
        }}
        currentUser={currentUser}
        users={users}
        profiles={profiles}
        visibleProjects={visibleProjects}
        unreadNotificationsCount={unreadNotificationsCount}
        selectedProjectId={selectedProjectId}
        onSelectProject={(projId) => {
          setSelectedProjectId(projId);
          setActiveTab('projects');
        }}
        onSwitchUser={handleSwitchUser}
        onSwitchRoleMode={handleSwitchRoleMode}
        onOpenCreateProject={() => setProjectModalState({ open: true, editing: null })}
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Persistent Top Navbar (Desktop & Mobile) */}
        <Navbar
          roleMode={roleMode}
          activeTab={activeTab}
          currentUser={currentUser}
          notifications={visibleNotifications}
          unreadNotificationsCount={unreadNotificationsCount}
          sidebarCollapsed={sidebarCollapsed}
          onToggleSidebarCollapse={handleToggleSidebarCollapse}
          globalSearch={globalSearch}
          onGlobalSearchChange={setGlobalSearch}
          onGlobalSearchSubmit={() => {
            const q = globalSearch.trim().toLowerCase();
            if (!q) return;
            const matchedProject = visibleProjects.find((p) =>
              p.name.toLowerCase().includes(q)
            );
            if (matchedProject) {
              setSelectedProjectId(matchedProject.id);
              setActiveTab('projects');
              return;
            }
            const matchedTask = visibleTasks.find((t) =>
              t.title.toLowerCase().includes(q)
            );
            if (matchedTask) {
              setSelectedTaskModal(matchedTask);
              return;
            }
            setActiveTab('tasks');
          }}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSwitchRoleMode={handleSwitchRoleMode}
          onNavigate={setActiveTab}
          onToggleNotificationRead={handleToggleNotificationRead}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onDeleteNotification={handleDeleteNotification}
          onOpenNotification={handleOpenNotification}
          onOpenPrimaryAction={() => {
            if (roleMode === 'admin') {
              setProjectModalState({ open: true, editing: null });
            } else {
              setReportBlockerState({ open: true, task: null });
            }
          }}
        />

        <main className="flex-1">
          {activeTab === 'dashboard' && (
            <DashboardHome
              roleMode={roleMode}
              currentUser={currentUser}
              users={users}
              projects={visibleProjects}
              tasks={visibleTasks}
              events={visibleEvents}
              notifications={visibleNotifications}
              onSwitchRoleMode={handleSwitchRoleMode}
              onNavigate={setActiveTab}
              onSelectProject={(projId) => {
                setSelectedProjectId(projId);
                setActiveTab('projects');
              }}
              onSelectTask={(task) => setSelectedTaskModal(task)}
              onOpenCreateProject={() => setProjectModalState({ open: true, editing: null })}
              onOpenCreateUser={() => setUserModalState({ open: true, editing: null })}
              onOpenCreateTask={(status) =>
                setCreateTaskModalState({ open: true, defaultStatus: status })
              }
              onOpenReportBlocker={(task) =>
                setReportBlockerState({ open: true, task: task || null })
              }
              onToggleNotificationRead={handleToggleNotificationRead}
              onDeleteNotification={handleDeleteNotification}
            />
          )}

          {activeTab === 'users' && roleMode === 'admin' && (
            <UsersView
              users={users}
              profiles={profiles}
              onOpenCreateUser={() => setUserModalState({ open: true, editing: null })}
              onEditUser={(user) => setUserModalState({ open: true, editing: user })}
              onToggleUserActive={handleToggleUserActive}
              onAssignProfile={handleAssignProfile}
            />
          )}

          {activeTab === 'profiles' && roleMode === 'admin' && (
            <ProfilesPermissionsView
              profiles={profiles}
              permissions={INITIAL_PERMISSIONS}
              users={users}
              onCreateProfile={handleCreateProfile}
              onUpdateProfileDetails={handleUpdateProfileDetails}
              onDeleteProfile={handleDeleteProfile}
              onTogglePermission={handleTogglePermission}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsView
              roleMode={roleMode}
              projects={visibleProjects}
              tasks={visibleTasks}
              users={users}
              selectedProjectId={selectedProjectId}
              onSelectProject={setSelectedProjectId}
              onOpenCreateProject={() => setProjectModalState({ open: true, editing: null })}
              onEditProject={(proj) => setProjectModalState({ open: true, editing: proj })}
              onToggleArchiveProject={handleToggleArchiveProject}
              onOpenManageMembers={(proj) => setMembersModalProject(proj)}
              onSelectTask={(task) => setSelectedTaskModal(task)}
              onOpenCreateTask={(status, projId) =>
                setCreateTaskModalState({
                  open: true,
                  defaultStatus: status,
                  defaultProjectId: projId,
                })
              }
            />
          )}

          {activeTab === 'tasks' && (
            <TasksView
              roleMode={roleMode}
              tasks={visibleTasks}
              projects={visibleProjects}
              users={users}
              onOpenCreateTask={(status) =>
                setCreateTaskModalState({ open: true, defaultStatus: status })
              }
              onUpdateTaskStatus={handleUpdateTaskStatus}
              onUpdateTaskProgress={handleUpdateTaskProgress}
              onOpenReportBlocker={(task) => setReportBlockerState({ open: true, task })}
              onClearBlocker={handleClearBlocker}
            />
          )}

          {activeTab === 'blocker_settings' && roleMode === 'admin' && (
            <BlockerSettingsView
              customOptions={customBlockerOptions}
              tasks={tasks}
              projects={projects}
              excludedTaskIds={excludedBlockerTaskIds}
              allowOtherOption={allowOtherBlockerOption}
              onSaveOption={handleSaveBlockerOption}
              onToggleOptionActive={handleToggleBlockerOptionActive}
              onDeleteOption={handleDeleteBlockerOption}
              onToggleTaskEligible={handleToggleBlockerTaskEligible}
              onToggleAllowOther={handleToggleAllowOtherBlocker}
              onOpenTestBlockerModal={() => setReportBlockerState({ open: true, task: null })}
            />
          )}

          {activeTab === 'planning' && (
            <PlanningView
              events={visibleEvents}
              tasks={visibleTasks}
              projects={visibleProjects}
              users={users}
              onAddEvent={handleAddEvent}
              onSelectTask={(task) => setSelectedTaskModal(task)}
            />
          )}

          {activeTab === 'notifications' && (
            <NotificationsView
              notifications={visibleNotifications}
              onToggleRead={handleToggleNotificationRead}
              onMarkAllRead={handleMarkAllNotificationsRead}
              onDelete={handleDeleteNotification}
              onOpenNotification={handleOpenNotification}
            />
          )}

          {activeTab === 'history' && roleMode === 'admin' && (
            <HistoryView entries={history} users={users} />
          )}

          {activeTab === 'profile' && (
            <ProfileView
              user={currentUser}
              profile={profiles.find((p) => p.id === currentUser.profileId)}
              permissions={INITIAL_PERMISSIONS}
              onSaveProfileInfo={handleSaveProfileInfo}
              onChangePassword={handleChangePassword}
            />
          )}
        </main>
      </div>

      {/* Interactive Modals */}
      {projectModalState.open && (
        <ProjectModal
          editingProject={projectModalState.editing}
          onClose={() => setProjectModalState({ open: false, editing: null })}
          onSave={handleSaveProject}
        />
      )}

      {userModalState.open && (
        <UserModal
          editingUser={userModalState.editing}
          profiles={profiles}
          onClose={() => setUserModalState({ open: false, editing: null })}
          onSave={handleSaveUser}
        />
      )}

      {createTaskModalState.open && (
        <CreateTaskModal
          projects={visibleProjects.filter((p) => p.status === 'active')}
          users={users}
          defaultStatus={createTaskModalState.defaultStatus}
          defaultProjectId={createTaskModalState.defaultProjectId}
          defaultAssigneeId={currentUser.id}
          onClose={() => setCreateTaskModalState({ open: false })}
          onCreate={handleCreateTask}
        />
      )}

      {selectedTaskModal && (
        <TaskDetailModal
          task={tasks.find((t) => t.id === selectedTaskModal.id) || selectedTaskModal}
          project={projects.find((p) => p.id === selectedTaskModal.projectId)}
          assignee={users.find((u) => u.id === selectedTaskModal.assigneeId)}
          onClose={() => setSelectedTaskModal(null)}
          onUpdateStatus={handleUpdateTaskStatus}
          onUpdateProgress={handleUpdateTaskProgress}
          onReportBlocker={handleReportBlocker}
          onClearBlocker={handleClearBlocker}
        />
      )}

      {reportBlockerState.open && (
        <ReportBlockerModal
          tasks={visibleTasks}
          customOptions={customBlockerOptions}
          excludedTaskIds={excludedBlockerTaskIds}
          allowOtherOption={allowOtherBlockerOption}
          initialTask={reportBlockerState.task}
          onClose={() => setReportBlockerState({ open: false, task: null })}
          onSubmit={handleReportBlocker}
          onSubmitCustom={handleReportCustomBlocker}
        />
      )}

      {membersModalProject && (
        <ProjectMembersModal
          project={projects.find((p) => p.id === membersModalProject.id) || membersModalProject}
          users={users}
          onClose={() => setMembersModalProject(null)}
          onSaveMembers={handleSaveProjectMembers}
        />
      )}

      {/* Subtle Action Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 bg-[#14151F] text-white text-xs font-medium px-4 py-2.5 rounded-full shadow-[0_10px_28px_-6px_rgba(20,21,31,0.35)]"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
