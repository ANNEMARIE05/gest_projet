import React, { useMemo, useState } from 'react';
import {
  Plus,
  Maximize2,
  MoreHorizontal,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  CheckSquare,
  Target,
  FolderKanban,
  Calendar as CalendarIcon,
  Clock,
  Bell,
  BellOff,
  Trash2,
  Video,
  AlertTriangle,
  GripVertical,
  Users,
  BarChart3,
  PieChart as PieChartIcon,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  AppRoleMode,
  CalendarEvent,
  NavTab,
  NotificationItem,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from '../types';
import { Avatar } from './Avatar';
import { ProjectIcon } from './ProjectIcon';

interface DashboardHomeProps {
  roleMode: AppRoleMode;
  currentUser: User;
  users: User[];
  projects: Project[];
  tasks: Task[];
  events: CalendarEvent[];
  notifications: NotificationItem[];
  onSwitchRoleMode: (mode: AppRoleMode) => void;
  onNavigate: (tab: NavTab) => void;
  onSelectProject: (projectId: string) => void;
  onSelectTask: (task: Task) => void;
  onOpenCreateProject: () => void;
  onOpenCreateUser: () => void;
  onOpenCreateTask: (defaultStatus?: TaskStatus) => void;
  onOpenReportBlocker: (task?: Task) => void;
  onToggleNotificationRead: (id: string) => void;
  onDeleteNotification: (id: string) => void;
}

const WEEK_DAYS = [
  { date: '2026-12-04', short: 'Ven', num: '04' },
  { date: '2026-12-05', short: 'Sam', num: '05' },
  { date: '2026-12-06', short: 'Dim', num: '06' },
  { date: '2026-12-07', short: 'Lun', num: '07' },
  { date: '2026-12-08', short: 'Mar', num: '08' },
  { date: '2026-12-09', short: 'Mer', num: '09' },
  { date: '2026-12-10', short: 'Jeu', num: '10' },
];

const PRIORITY_STYLE: Record<TaskPriority, { label: string; className: string }> = {
  high: { label: 'Haute', className: 'bg-[#FDE7E7] text-[#C83737]' },
  medium: { label: 'Moyenne', className: 'bg-[#FEF3D6] text-[#B4690E]' },
  low: { label: 'Basse', className: 'bg-[#EEF1F7] text-[#5B6275]' },
};

const PROJECT_BAR_COLORS: Record<Project['color'], string> = {
  purple: '#8B5CF6',
  blue: '#3B82F6',
  cyan: '#06B6D4',
  indigo: '#6D6AF4',
  emerald: '#10B981',
};

function formatRelativeDueDate(dateStr: string): { label: string; isUrgent: boolean } {
  const today = new Date('2026-12-07T00:00:00');
  const target = new Date(`${dateStr}T00:00:00`);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: `En retard (${Math.abs(diffDays)} j)`, isUrgent: true };
  if (diffDays === 0) return { label: "Aujourd'hui", isUrgent: true };
  if (diffDays === 1) return { label: 'Demain', isUrgent: false };
  return { label: `Dans ${diffDays} j`, isUrgent: false };
}

export const DashboardHome: React.FC<DashboardHomeProps> = ({
  roleMode,
  currentUser,
  users,
  projects,
  tasks,
  events,
  notifications,
  onNavigate,
  onSelectProject,
  onSelectTask,
  onOpenCreateProject,
  onOpenCreateUser,
  onOpenCreateTask,
  onOpenReportBlocker,
  onToggleNotificationRead,
  onDeleteNotification,
}) => {
  const [expandedGroups, setExpandedGroups] = useState<Record<TaskStatus, boolean>>({
    in_progress: true,
    blocked: true,
    todo: false,
    upcoming: false,
    done: false,
  });

  const [projectFilter, setProjectFilter] = useState<'active' | 'all' | 'archived'>('active');
  const [projectFilterMenuOpen, setProjectFilterMenuOpen] = useState(false);
  const [taskPriorityFilter, setTaskPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [selectedDay, setSelectedDay] = useState('2026-12-07');
  const [remindersOpen, setRemindersOpen] = useState(true);
  const [progressionPage, setProgressionPage] = useState(1);
  const [remindersPage, setRemindersPage] = useState(1);

  const toggleGroup = (status: TaskStatus) => {
    setExpandedGroups((prev) => ({ ...prev, [status]: !prev[status] }));
  };

  // --- Live KPI Stats ---
  const stats = useMemo(() => {
    const activeProjects = projects.filter((p) => p.status === 'active').length;
    const archivedProjects = projects.length - activeProjects;
    const inProgressTasks = tasks.filter((t) => t.status === 'in_progress').length;
    const doneTasks = tasks.filter((t) => t.status === 'done').length;
    const blockedTasks = tasks.filter((t) => t.status === 'blocked').length;
    const avgProgress =
      tasks.length > 0
        ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / tasks.length)
        : 0;
    const activeUsers = users.filter((u) => u.active).length;

    return {
      activeProjects,
      archivedProjects,
      inProgressTasks,
      doneTasks,
      blockedTasks,
      avgProgress,
      activeUsers,
      totalUsers: users.length,
    };
  }, [projects, tasks, users]);

  // --- Chart 1: Avancement par projet ---
  const projectProgressChartData = useMemo(() => {
    return projects
      .filter((p) => p.status === 'active')
      .map((p) => {
        const pTasks = tasks.filter((t) => t.projectId === p.id);
        const avg =
          pTasks.length > 0
            ? Math.round(pTasks.reduce((s, t) => s + t.progress, 0) / pTasks.length)
            : 0;
        return {
          id: p.id,
          name: p.name.length > 15 ? `${p.name.slice(0, 14)}…` : p.name,
          fullName: p.name,
          avancement: avg,
          taches: pTasks.length,
          fill: PROJECT_BAR_COLORS[p.color],
        };
      });
  }, [projects, tasks]);

  // --- Chart 2: Répartition des tâches par statut ---
  const taskStatusChartData = useMemo(() => {
    const counts = {
      in_progress: tasks.filter((t) => t.status === 'in_progress').length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      upcoming: tasks.filter((t) => t.status === 'upcoming').length,
      blocked: tasks.filter((t) => t.status === 'blocked').length,
      done: tasks.filter((t) => t.status === 'done').length,
    };
    return [
      { name: 'En cours', value: counts.in_progress, color: '#2EC4B6' },
      { name: 'À faire', value: counts.todo, color: '#6D6AF4' },
      { name: 'À venir', value: counts.upcoming, color: '#F59E0B' },
      { name: 'Bloqué', value: counts.blocked, color: '#EF4444' },
      { name: 'Terminé', value: counts.done, color: '#10B981' },
    ];
  }, [tasks]);

  const filteredProjects = useMemo(() => {
    if (projectFilter === 'all') return projects;
    return projects.filter((p) => p.status === projectFilter);
  }, [projects, projectFilter]);

  const filteredTasks = useMemo(() => {
    if (taskPriorityFilter === 'all') return tasks;
    return tasks.filter((t) => t.priority === taskPriorityFilter);
  }, [tasks, taskPriorityFilter]);

  const tasksByStatus = useMemo(() => {
    return {
      in_progress: filteredTasks.filter((t) => t.status === 'in_progress'),
      blocked: filteredTasks.filter((t) => t.status === 'blocked'),
      todo: filteredTasks.filter((t) => t.status === 'todo'),
      upcoming: filteredTasks.filter((t) => t.status === 'upcoming'),
      done: filteredTasks.filter((t) => t.status === 'done'),
    };
  }, [filteredTasks]);

  const allOpenProgressionTasks = useMemo(() => {
    return tasks.filter((t) => t.status !== 'done');
  }, [tasks]);

  const progressionTotalPages = Math.max(1, Math.ceil(allOpenProgressionTasks.length / 3));
  const safeProgressionPage = Math.min(progressionPage, progressionTotalPages);
  const progressionTasks = useMemo(() => {
    const start = (safeProgressionPage - 1) * 3;
    return allOpenProgressionTasks.slice(start, start + 3);
  }, [allOpenProgressionTasks, safeProgressionPage]);

  const remindersTotalPages = Math.max(1, Math.ceil(notifications.length / 3));
  const safeRemindersPage = Math.min(remindersPage, remindersTotalPages);
  const visibleDashboardReminders = useMemo(() => {
    const start = (safeRemindersPage - 1) * 3;
    return notifications.slice(start, start + 3);
  }, [notifications, safeRemindersPage]);

  const selectedDayEvents = useMemo(() => {
    return events.filter((e) => e.date === selectedDay);
  }, [events, selectedDay]);

  const selectedDayIndex = WEEK_DAYS.findIndex((d) => d.date === selectedDay);

  const stepDay = (delta: number) => {
    const next = Math.min(WEEK_DAYS.length - 1, Math.max(0, selectedDayIndex + delta));
    setSelectedDay(WEEK_DAYS[next].date);
  };

  const statusGroups: {
    status: TaskStatus;
    label: string;
    badgeClass: string;
    dotColor: string;
  }[] = [
    {
      status: 'in_progress',
      label: 'EN COURS',
      badgeClass: 'bg-[#B9F3EC] text-[#0E6E68]',
      dotColor: 'bg-[#43C6BC]',
    },
    {
      status: 'blocked',
      label: 'BLOQUÉ',
      badgeClass: 'bg-[#FDE2E4] text-[#BE123C]',
      dotColor: 'bg-[#E11D48]',
    },
    {
      status: 'todo',
      label: 'À FAIRE',
      badgeClass: 'bg-[#EDF0F7] text-[#475569]',
      dotColor: 'bg-[#94A3B8]',
    },
    {
      status: 'upcoming',
      label: 'À VENIR',
      badgeClass: 'bg-[#FCE5C2] text-[#9A5B13]',
      dotColor: 'bg-[#F59E0B]',
    },
  ];

  const kpiCards =
    roleMode === 'admin'
      ? [
          {
            label: 'Projets actifs',
            value: String(stats.activeProjects),
            subtext: `${stats.archivedProjects} archivé · ${projects.length} total`,
            icon: <FolderKanban className="w-4 h-4 text-[#6D6AF4]" />,
            iconBg: 'bg-[#F1F1FE]',
            onClick: () => onNavigate('projects'),
          },
          {
            label: 'Tâches en cours',
            value: String(stats.inProgressTasks),
            subtext: `${stats.doneTasks} terminée · ${tasks.length} total`,
            icon: <CheckSquare className="w-4 h-4 text-[#0F766E]" />,
            iconBg: 'bg-[#E6F9F6]',
            onClick: () => onNavigate('tasks'),
          },
          {
            label: 'Avancement moyen',
            value: `${stats.avgProgress}%`,
            subtext: `${stats.blockedTasks} point${stats.blockedTasks > 1 ? 's' : ''} bloquant${stats.blockedTasks > 1 ? 's' : ''}`,
            icon: <Target className="w-4 h-4 text-[#B45309]" />,
            iconBg: 'bg-[#FEF4E1]',
            onClick: () => onNavigate('tasks'),
          },
          {
            label: 'Utilisateurs actifs',
            value: `${stats.activeUsers}/${stats.totalUsers}`,
            subtext: `${stats.totalUsers - stats.activeUsers} compte désactivé`,
            icon: <Users className="w-4 h-4 text-[#2563EB]" />,
            iconBg: 'bg-[#EDF4FF]',
            onClick: () => onNavigate('users'),
          },
        ]
      : [
          {
            label: 'Mes projets autorisés',
            value: String(stats.activeProjects),
            subtext: `${projects.length} au total`,
            icon: <FolderKanban className="w-4 h-4 text-[#6D6AF4]" />,
            iconBg: 'bg-[#F1F1FE]',
            onClick: () => onNavigate('projects'),
          },
          {
            label: 'Tâches en cours',
            value: String(stats.inProgressTasks),
            subtext: `${stats.doneTasks} clôturée · ${tasks.length} assignées`,
            icon: <CheckSquare className="w-4 h-4 text-[#0F766E]" />,
            iconBg: 'bg-[#E6F9F6]',
            onClick: () => onNavigate('tasks'),
          },
          {
            label: 'Progression moyenne',
            value: `${stats.avgProgress}%`,
            subtext: 'Sur l’ensemble de vos tâches',
            icon: <Target className="w-4 h-4 text-[#2563EB]" />,
            iconBg: 'bg-[#EDF4FF]',
            onClick: () => onNavigate('tasks'),
          },
          {
            label: 'Blocages signalés',
            value: String(stats.blockedTasks),
            subtext: `${events.length} activités au planning`,
            icon: <AlertTriangle className="w-4 h-4 text-[#BE123C]" />,
            iconBg: 'bg-[#FFE8EC]',
            onClick: () => onNavigate('tasks'),
          },
        ];

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      {/* Compact Greeting Row */}
      <div className="mb-4">
        <p className="text-[12px] font-medium text-[#6B7280]">Lun, 7 Décembre</p>
        <div className="mt-0.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
            <h1 className="text-[23px] sm:text-[26px] font-bold tracking-[-0.02em] text-[#14151F] leading-tight">
              Bonjour, {currentUser.firstName}
            </h1>
            <p className="text-[16px] sm:text-[18px] font-medium tracking-[-0.015em] greeting-gradient-text leading-snug">
              {roleMode === 'admin'
                ? 'Comment gérer vos projets aujourd’hui ?'
                : 'Comment avancer sur vos tâches aujourd’hui ?'}
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2">
            {roleMode === 'admin' ? (
              <>
                <button
                  type="button"
                  onClick={onOpenCreateProject}
                  className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-1.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Nouveau projet
                </button>
                <button
                  type="button"
                  onClick={onOpenCreateUser}
                  className="bg-white hover:bg-[#F7F9FF] text-[#222536] border border-[#DCE6F5] px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Nouvel utilisateur
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('profiles')}
                  className="bg-white hover:bg-[#F7F9FF] text-[#222536] border border-[#CFEAE8] px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Permissions
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="bg-white hover:bg-[#F7F9FF] text-[#222536] border border-[#DCE6F5] px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Historique
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-1.5 rounded-full text-[12px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <CheckSquare className="w-3.5 h-3.5" />
                  Mettre à jour un statut
                </button>
                <button
                  type="button"
                  onClick={() => onOpenReportBlocker()}
                  className="bg-white hover:bg-[#FFF7F7] text-[#222536] border border-[#F3D4D8] px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Signaler un blocage
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('planning')}
                  className="bg-white hover:bg-[#F7F9FF] text-[#222536] border border-[#CFEAE8] px-3 py-1.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Mon planning
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* KPI Stats Row (4 compact cards, crisp rounded-lg) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 mb-3.5">
        {kpiCards.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={kpi.onClick}
            className="bg-white rounded-lg border border-[#E9ECF4] hover:border-[#D3D7EC] shadow-[0_1px_4px_rgba(20,21,31,0.03)] px-4 py-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[12px] font-medium text-[#6B7280] truncate">{kpi.label}</span>
              <span className={`w-7 h-7 rounded-md ${kpi.iconBg} flex items-center justify-center shrink-0`}>
                {kpi.icon}
              </span>
            </div>
            <p className="text-[22px] font-bold text-[#14151F] tabular-nums leading-tight">
              {kpi.value}
            </p>
            <p className="text-[11.5px] text-[#8A8FA3] mt-1 tabular-nums truncate">
              {kpi.subtext}
            </p>
          </button>
        ))}
      </div>

      {/* Graphs Row (Live Recharts Bar + Donut, compact & sharp rounded-lg) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 mb-3.5">
        {/* Bar Chart: Avancement par projet */}
        <section className="lg:col-span-7 bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#6D6AF4]" />
              <h2 className="text-[14.5px] font-bold text-[#14151F]">Avancement par projet (%)</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-[12px] font-medium text-[#6D6AF4] hover:text-[#4F46E5] cursor-pointer"
            >
              Voir les projets
            </button>
          </div>
          <div className="h-[190px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={projectProgressChartData}
                margin={{ top: 6, right: 10, left: -20, bottom: 0 }}
                barCategoryGap="26%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F2F8" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 11.5, fill: '#6B7280' }}
                  axisLine={{ stroke: '#ECEEF6' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fontSize: 11, fill: '#8A8FA3' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={false}
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #E6E8F2',
                    boxShadow: '0 6px 20px -6px rgba(20,21,31,0.12)',
                    fontSize: '12px',
                  }}
                  formatter={(value) => [`${value}%`, 'Avancement moyen']}
                  labelFormatter={(_, payload) =>
                    payload?.[0]?.payload?.fullName || ''
                  }
                />
                <Bar dataKey="avancement" radius={[5, 5, 0, 0]} maxBarSize={42}>
                  {projectProgressChartData.map((entry) => (
                    <Cell key={entry.id} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Donut Chart: Répartition des tâches par statut */}
        <section className="lg:col-span-5 bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#2EC4B6]" />
              <h2 className="text-[14.5px] font-bold text-[#14151F]">Répartition des tâches</h2>
            </div>
            <span className="text-[12px] text-[#8A8FA3] tabular-nums">
              {tasks.length} tâches
            </span>
          </div>

          <div className="grid grid-cols-12 items-center gap-2 h-[190px]">
            <div className="col-span-6 h-full relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={taskStatusChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={48}
                    outerRadius={72}
                    paddingAngle={2}
                    strokeWidth={0}
                  >
                    {taskStatusChartData.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      borderRadius: '8px',
                      border: '1px solid #E6E8F2',
                      boxShadow: '0 6px 20px -6px rgba(20,21,31,0.12)',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[19px] font-bold text-[#14151F] tabular-nums leading-none">
                  {tasks.length}
                </span>
                <span className="text-[10.5px] text-[#8A8FA3] mt-0.5">Total</span>
              </div>
            </div>

            <div className="col-span-6 space-y-2 pr-1">
              {taskStatusChartData.map((item) => {
                const pct = tasks.length > 0 ? Math.round((item.value / tasks.length) * 100) : 0;
                return (
                  <div key={item.name} className="flex items-center justify-between text-[12px]">
                    <span className="flex items-center gap-2 text-[#475569] truncate">
                      <span
                        className="w-2.5 h-2.5 rounded-[3px] shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate">{item.name}</span>
                    </span>
                    <span className="font-semibold text-[#14151F] tabular-nums shrink-0 ml-2">
                      {item.value}{' '}
                      <span className="text-[11px] font-normal text-[#8A8FA3]">({pct}%)</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* Main Bento Grid — Tighter Spacing (gap-3.5) & Crisp rounded-lg Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* LEFT COLUMN (7 cols) */}
        <div className="xl:col-span-7 flex flex-col gap-3.5">
          {/* Card 1: Mes Tâches */}
          <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_6px_22px_-12px_rgba(109,106,244,0.14)] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
              <div className="flex items-center gap-2">
                <GripVertical className="w-4 h-4 text-[#C4C8D8]" aria-hidden="true" />
                <CheckSquare className="w-[17px] h-[17px] text-[#5B5F74]" />
                <h2 className="text-[15px] font-bold text-[#14151F]">
                  {roleMode === 'admin' ? 'Suivi des Tâches' : 'Mes Tâches'}
                </h2>
              </div>
              <div className="flex items-center gap-1">
                <select
                  aria-label="Filtrer par priorité"
                  value={taskPriorityFilter}
                  onChange={(e) => setTaskPriorityFilter(e.target.value as TaskPriority | 'all')}
                  className="text-[11.5px] font-medium text-[#54586A] bg-[#F7F8FC] border border-[#E6E8F2] rounded-md px-2 py-1 focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
                >
                  <option value="all">Toutes priorités</option>
                  <option value="high">Haute</option>
                  <option value="medium">Moyenne</option>
                  <option value="low">Basse</option>
                </select>
                <button
                  type="button"
                  onClick={() => onOpenCreateTask('in_progress')}
                  title="Ajouter une tâche"
                  className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F4F5FB] hover:text-[#14151F] transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  title="Afficher toutes les tâches"
                  className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F4F5FB] hover:text-[#14151F] transition-colors cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  title="Options des tâches"
                  className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F4F5FB] hover:text-[#14151F] transition-colors cursor-pointer"
                >
                  <MoreHorizontal className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {statusGroups.map((group) => {
                const groupTasks = tasksByStatus[group.status];
                const isExpanded = expandedGroups[group.status];

                return (
                  <div key={group.status}>
                    <button
                      type="button"
                      onClick={() => toggleGroup(group.status)}
                      className="flex items-center gap-2 mb-1.5 cursor-pointer"
                    >
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5 text-[#8A8FA3]" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5 text-[#8A8FA3]" />
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-[5px] text-[10.5px] font-bold tracking-wide ${group.badgeClass}`}
                      >
                        {group.label}
                      </span>
                      <span className="text-[11.5px] text-[#8A8FA3] tabular-nums">
                        · {groupTasks.length} {groupTasks.length > 1 ? 'tâches' : 'tâche'}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="pl-1.5">
                        {groupTasks.length > 0 ? (
                          <>
                            <div className="grid grid-cols-12 items-center text-[11px] font-medium text-[#9CA3AF] pb-1.5 border-b border-[#F2F3F8]">
                              <div className="col-span-7 pl-2">Nom</div>
                              <div className="col-span-2 text-center">Priorité</div>
                              <div className="col-span-3 text-right pr-2">Échéance</div>
                            </div>
                            <div className="divide-y divide-[#F4F5FA]">
                              {groupTasks.map((task) => {
                                const due = formatRelativeDueDate(task.dueDate);
                                const prio = PRIORITY_STYLE[task.priority];
                                const proj = projects.find((p) => p.id === task.projectId);
                                return (
                                  <button
                                    key={task.id}
                                    type="button"
                                    onClick={() => onSelectTask(task)}
                                    className="w-full grid grid-cols-12 items-center py-2 px-2 hover:bg-[#F9FAFE] rounded-md transition-colors text-left cursor-pointer"
                                  >
                                    <div className="col-span-7 flex items-center gap-2 min-w-0 pr-2">
                                      <span
                                        className={`w-2 h-2 rounded-[2px] shrink-0 ${group.dotColor}`}
                                      />
                                      <div className="min-w-0">
                                        <p className="text-[13px] font-medium text-[#1D1F2C] truncate">
                                          {task.title}
                                        </p>
                                        {task.status === 'blocked' && task.blockerReason ? (
                                          <p className="text-[11px] text-[#BE123C] truncate flex items-center gap-1">
                                            <AlertTriangle className="w-3 h-3 shrink-0" />
                                            {task.blockerReason}
                                          </p>
                                        ) : (
                                          <p className="text-[11px] text-[#8A8FA3] truncate">
                                            {proj?.name} · {task.progress}%
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                    <div className="col-span-2 flex justify-center">
                                      <span
                                        className={`px-2 py-0.5 rounded-[5px] text-[10.5px] font-semibold ${prio.className}`}
                                      >
                                        {prio.label}
                                      </span>
                                    </div>
                                    <div
                                      className={`col-span-3 text-right pr-1 text-[12px] tabular-nums font-medium ${
                                        due.isUrgent ? 'text-[#DF4D4D]' : 'text-[#54586A]'
                                      }`}
                                    >
                                      {due.label}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </>
                        ) : (
                          <p className="text-xs text-[#9CA3AF] py-1.5 pl-4">
                            Aucune tâche dans cette section.
                          </p>
                        )}

                        {group.status === 'in_progress' && (
                          <button
                            type="button"
                            onClick={() => onOpenCreateTask('in_progress')}
                            className="mt-1.5 ml-2 inline-flex items-center gap-1 text-[12px] font-medium text-[#6B7280] hover:text-[#6D6AF4] transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Ajouter une tâche
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Card 2: Suivi de progression */}
          <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <Target className="w-[17px] h-[17px] text-[#6D6AF4]" />
                <h2 className="text-[15px] font-bold text-[#14151F]">Suivi de progression</h2>
              </div>
              <div className="flex items-center gap-2">
                {progressionTotalPages > 1 && (
                  <div className="flex items-center gap-1 text-[11.5px] text-[#8A8FA3] tabular-nums">
                    <button
                      type="button"
                      disabled={safeProgressionPage <= 1}
                      onClick={() => setProgressionPage((p) => Math.max(1, p - 1))}
                      className="p-1 rounded-md hover:bg-[#F4F5FB] disabled:opacity-35 cursor-pointer"
                      aria-label="Page précédente"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span>
                      {safeProgressionPage}/{progressionTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeProgressionPage >= progressionTotalPages}
                      onClick={() => setProgressionPage((p) => Math.min(progressionTotalPages, p + 1))}
                      className="p-1 rounded-md hover:bg-[#F4F5FB] disabled:opacity-35 cursor-pointer"
                      aria-label="Page suivante"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('tasks')}
                  className="text-[12px] font-medium text-[#6D6AF4] hover:text-[#4F46E5] transition-colors cursor-pointer"
                >
                  Renseigner
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {progressionTasks.map((task) => {
                const proj = projects.find((p) => p.id === task.projectId);
                const assignee = users.find((u) => u.id === task.assigneeId);
                const barColor =
                  task.status === 'blocked'
                    ? 'bg-[#EF4444]'
                    : task.progress >= 50
                      ? 'bg-[#2EC4B6]'
                      : 'bg-[#F59E0B]';

                return (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => onSelectTask(task)}
                    className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-1.5 px-2 -mx-2 rounded-md hover:bg-[#F8F9FD] transition-colors text-left cursor-pointer"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-[13.5px] font-semibold text-[#181924] truncate">
                        {task.title}
                      </p>
                      <p className="text-[11.5px] text-[#8A8FA3] truncate">
                        {proj?.name || 'Projet'} ·{' '}
                        {assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Non assigné'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0 sm:w-[160px]">
                      <div className="flex-1 h-1.5 bg-[#EFF1F8] rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                      <span className="text-[12.5px] font-semibold text-[#181924] tabular-nums w-9 text-right">
                        {task.progress}%
                      </span>
                    </div>
                  </button>
                );
              })}

              {progressionTasks.length === 0 && (
                <p className="text-xs text-[#8A8FA3] py-2">
                  Toutes les tâches en cours sont complétées.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN (5 cols) */}
        <div className="xl:col-span-5 flex flex-col gap-3.5">
          {/* Card 3: Projets */}
          <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4">
            <div className="flex items-center justify-between mb-3.5 relative">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2">
                  <FolderKanban className="w-[17px] h-[17px] text-[#5B5F74]" />
                  <h2 className="text-[15px] font-bold text-[#14151F]">
                    {roleMode === 'admin' ? 'Projets' : 'Mes Projets'}
                  </h2>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setProjectFilterMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-[#8A8FA3] hover:text-[#14151F] transition-colors cursor-pointer"
                  >
                    {projectFilter === 'active'
                      ? 'Récents'
                      : projectFilter === 'archived'
                        ? 'Archivés'
                        : 'Tous'}
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>

                  {projectFilterMenuOpen && (
                    <div className="absolute left-0 top-6 z-20 w-32 bg-white border border-[#E6E8F2] rounded-lg shadow-lg p-1">
                      {(
                        [
                          { id: 'active', label: 'Récents' },
                          { id: 'all', label: 'Tous' },
                          { id: 'archived', label: 'Archivés' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setProjectFilter(opt.id);
                            setProjectFilterMenuOpen(false);
                          }}
                          className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer ${
                            projectFilter === opt.id
                              ? 'bg-[#F2F3FD] text-[#5B58E6]'
                              : 'text-[#54586A] hover:bg-[#F8F9FD]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-[12px] font-medium text-[#6D6AF4] hover:text-[#4F46E5] cursor-pointer"
              >
                Tout voir
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={roleMode === 'admin' ? onOpenCreateProject : () => onNavigate('projects')}
                className="flex items-center gap-2.5 p-1.5 -m-1 rounded-md hover:bg-[#F8F9FD] transition-colors text-left cursor-pointer group"
              >
                <div className="w-9 h-9 rounded-md border border-dashed border-[#C7CCE0] group-hover:border-[#6D6AF4] flex items-center justify-center text-[#8A8FA3] group-hover:text-[#6D6AF4] shrink-0 transition-colors">
                  <Plus className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-[#181924] truncate">
                    {roleMode === 'admin' ? 'Créer un projet' : 'Voir les projets'}
                  </p>
                  <p className="text-[11px] text-[#8A8FA3] truncate">
                    {roleMode === 'admin' ? 'Nouvel espace' : `${projects.length} autorisés`}
                  </p>
                </div>
              </button>

              {filteredProjects.slice(0, 3).map((proj) => {
                const projTasksCount = tasks.filter((t) => t.projectId === proj.id).length;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => onSelectProject(proj.id)}
                    className="flex items-center gap-2.5 p-1.5 -m-1 rounded-md hover:bg-[#F8F9FD] transition-colors text-left cursor-pointer"
                  >
                    <ProjectIcon color={proj.color} size="sm" />
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[#181924] truncate">
                        {proj.name}
                      </p>
                      <p className="text-[11px] text-[#8A8FA3] tabular-nums truncate">
                        {projTasksCount} {projTasksCount > 1 ? 'tâches' : 'tâche'} ·{' '}
                        {proj.members.length} {proj.members.length > 1 ? 'membres' : 'membre'}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Card 4: Planning */}
          <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-2">
                  <CalendarIcon className="w-[17px] h-[17px] text-[#5B5F74]" />
                  <h2 className="text-[15px] font-bold text-[#14151F]">Planning</h2>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('planning')}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-[#6B7280] hover:text-[#14151F] cursor-pointer"
                >
                  Décembre
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('planning')}
                className="text-[12px] font-medium text-[#6D6AF4] hover:text-[#4F46E5] cursor-pointer"
              >
                Échéances
              </button>
            </div>

            <div className="flex items-center justify-between gap-1 mb-3">
              <button
                type="button"
                onClick={() => stepDay(-1)}
                disabled={selectedDayIndex <= 0}
                aria-label="Jour précédent"
                className="p-1 rounded-md text-[#8A8FA3] hover:bg-[#F4F5FB] disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="grid grid-cols-7 gap-1 flex-1">
                {WEEK_DAYS.map((day) => {
                  const isSelected = day.date === selectedDay;
                  const hasEvent = events.some((e) => e.date === day.date);
                  return (
                    <button
                      key={day.date}
                      type="button"
                      onClick={() => setSelectedDay(day.date)}
                      className={`flex flex-col items-center py-1.5 rounded-md transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#6C6AF4] text-white shadow-[0_4px_12px_-4px_rgba(108,106,244,0.6)]'
                          : 'text-[#181924] hover:bg-[#F5F6FC]'
                      }`}
                    >
                      <span
                        className={`text-[10.5px] font-medium ${
                          isSelected ? 'text-white/80' : 'text-[#9CA3AF]'
                        }`}
                      >
                        {day.short}
                      </span>
                      <span className="text-[13px] font-semibold tabular-nums mt-0.5">
                        {day.num}
                      </span>
                      <span
                        className={`w-1 h-1 rounded-full mt-0.5 ${
                          hasEvent
                            ? isSelected
                              ? 'bg-white'
                              : 'bg-[#6C6AF4]/60'
                            : 'bg-transparent'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepDay(1)}
                disabled={selectedDayIndex >= WEEK_DAYS.length - 1}
                aria-label="Jour suivant"
                className="p-1 rounded-md text-[#8A8FA3] hover:bg-[#F4F5FB] disabled:opacity-30 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {selectedDayEvents.length > 0 ? (
              <div className="space-y-2">
                {selectedDayEvents.slice(0, 1).map((ev) => {
                  const attendees = ev.attendeeIds
                    .map((id) => users.find((u) => u.id === id))
                    .filter((u): u is User => Boolean(u));
                  const extraCount = Math.max(0, attendees.length - 4);

                  return (
                    <div
                      key={ev.id}
                      onClick={() => onNavigate('planning')}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && onNavigate('planning')}
                      className="bg-[#F4F4FD] hover:bg-[#ECECFB] transition-colors rounded-md p-3 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-[13.5px] font-bold text-[#181924]">{ev.title}</h3>
                          <p className="text-[11.5px] text-[#6B7280] tabular-nums mt-0.5">
                            {ev.date === '2026-12-07' ? "Aujourd'hui" : ev.date} · {ev.startTime} -{' '}
                            {ev.endTime}
                          </p>
                        </div>
                        <MoreHorizontal className="w-4 h-4 text-[#6B7280] shrink-0" />
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-[5px] bg-white text-[11px] font-medium text-[#3F4354]">
                          <Video className="w-3 h-3 text-[#2EC4B6]" />
                          {ev.location}
                        </span>

                        <div className="flex items-center -space-x-2">
                          {attendees.slice(0, 4).map((member) => (
                            <Avatar key={member.id} user={member} size="xs" />
                          ))}
                          {extraCount > 0 && (
                            <span className="w-6 h-6 rounded-full bg-[#6C6AF4] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                              +{extraCount}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="bg-[#F8F9FD] rounded-md p-3 text-center">
                <p className="text-[12.5px] font-medium text-[#6B7280]">
                  Aucune activité programmée ce jour.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('planning')}
                  className="mt-1 text-xs font-semibold text-[#6D6AF4] hover:underline cursor-pointer"
                >
                  Consulter tout le planning
                </button>
              </div>
            )}
          </section>

          {/* Card 5: Notifications & Rappels */}
          <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <Clock className="w-[17px] h-[17px] text-[#5B5F74]" />
                <h2 className="text-[15px] font-bold text-[#14151F]">Notifications & Rappels</h2>
              </div>
              <div className="flex items-center gap-2">
                {remindersTotalPages > 1 && (
                  <div className="flex items-center gap-1 text-[11.5px] text-[#8A8FA3] tabular-nums">
                    <button
                      type="button"
                      disabled={safeRemindersPage <= 1}
                      onClick={() => setRemindersPage((p) => Math.max(1, p - 1))}
                      className="p-1 rounded-md hover:bg-[#F4F5FB] disabled:opacity-35 cursor-pointer"
                      aria-label="Page précédente"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <span>
                      {safeRemindersPage}/{remindersTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={safeRemindersPage >= remindersTotalPages}
                      onClick={() => setRemindersPage((p) => Math.min(remindersTotalPages, p + 1))}
                      className="p-1 rounded-md hover:bg-[#F4F5FB] disabled:opacity-35 cursor-pointer"
                      aria-label="Page suivante"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('notifications')}
                  className="text-[12px] font-medium text-[#6D6AF4] hover:text-[#4F46E5] cursor-pointer"
                >
                  Tout voir
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setRemindersOpen((o) => !o)}
              className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#181924] mb-2 cursor-pointer"
            >
              {remindersOpen ? (
                <ChevronDown className="w-3.5 h-3.5 text-[#8A8FA3]" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-[#8A8FA3]" />
              )}
              <span>Aujourd’hui</span>
              <span className="text-[11.5px] font-medium text-[#8A8FA3] tabular-nums">
                · {notifications.length}
              </span>
            </button>

            {remindersOpen && (
              <div className="divide-y divide-[#F2F3F8]">
                {visibleDashboardReminders.map((notif) => (
                  <div key={notif.id} className="py-2 flex items-start justify-between gap-2.5">
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[12.5px] leading-snug ${
                          notif.read ? 'text-[#8A8FA3] line-through' : 'text-[#222536] font-medium'
                        }`}
                      >
                        {notif.title}
                      </p>
                      <p className="text-[11px] text-[#8A8FA3] truncate mt-0.5">{notif.message}</p>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleNotificationRead(notif.id)}
                        title={notif.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                        className="p-1.5 rounded-md text-[#7C8196] hover:bg-[#F3F4FA] hover:text-[#6D6AF4] transition-colors cursor-pointer"
                      >
                        {notif.read ? (
                          <BellOff className="w-3.5 h-3.5" />
                        ) : (
                          <Bell className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNotification(notif.id)}
                        title="Supprimer"
                        className="p-1.5 rounded-md text-[#7C8196] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {notifications.length === 0 && (
                  <p className="text-xs text-[#8A8FA3] py-2">Aucune notification en attente.</p>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
