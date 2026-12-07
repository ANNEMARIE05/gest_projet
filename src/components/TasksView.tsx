import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  AlertTriangle,
  CheckCircle2,
  Table2,
  LayoutList,
} from 'lucide-react';
import { AppRoleMode, Project, Task, TaskPriority, TaskStatus, User } from '../types';
import { Avatar } from './Avatar';
import { Pagination } from './Pagination';

interface TasksViewProps {
  roleMode: AppRoleMode;
  tasks: Task[];
  projects: Project[];
  users: User[];
  onOpenCreateTask: (defaultStatus?: TaskStatus) => void;
  onUpdateTaskStatus: (taskId: string, status: TaskStatus) => void;
  onUpdateTaskProgress: (taskId: string, progress: number) => void;
  onOpenReportBlocker: (task: Task) => void;
  onClearBlocker: (taskId: string) => void;
}

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'À faire' },
  { value: 'in_progress', label: 'En cours' },
  { value: 'upcoming', label: 'À venir' },
  { value: 'blocked', label: 'Bloqué' },
  { value: 'done', label: 'Terminé' },
];

const PRIORITY_STYLE: Record<TaskPriority, { label: string; className: string }> = {
  high: { label: 'Haute', className: 'bg-[#FDE7E7] text-[#C83737]' },
  medium: { label: 'Moyenne', className: 'bg-[#FEF3D6] text-[#B4690E]' },
  low: { label: 'Basse', className: 'bg-[#EEF1F7] text-[#5B6275]' },
};

export const TasksView: React.FC<TasksViewProps> = ({
  roleMode,
  tasks,
  projects,
  users,
  onOpenCreateTask,
  onUpdateTaskStatus,
  onUpdateTaskProgress,
  onOpenReportBlocker,
  onClearBlocker,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all');
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false;
      if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    });
  }, [tasks, search, statusFilter, projectFilter, priorityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedTasks = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, safePage, pageSize]);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">
            {roleMode === 'admin' ? 'Gestion des Tâches' : 'Mes Tâches'}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Consultez vos tâches, mettez à jour leur statut, renseignez votre progression ou signalez un blocage.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenCreateTask('in_progress')}
          className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-2 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nouvelle tâche
        </button>
      </div>

      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden">
        {/* Filters Toolbar */}
        <div className="p-4 sm:p-5 border-b border-[#F0F1F7] space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
              <div className="relative flex-1 min-w-[200px] max-w-xs">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Rechercher une tâche..."
                  className="w-full pl-9 pr-3.5 py-2 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
                />
              </div>

              <select
                aria-label="Filtrer par projet"
                value={projectFilter}
                onChange={(e) => {
                  setProjectFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
              >
                <option value="all">Tous les projets</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filtrer par priorité"
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value as TaskPriority | 'all');
                  setPage(1);
                }}
                className="px-3 py-2 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
              >
                <option value="all">Toutes priorités</option>
                <option value="high">Haute</option>
                <option value="medium">Moyenne</option>
                <option value="low">Basse</option>
              </select>
            </div>

            <div className="inline-flex items-center p-1 bg-[#F5F6FB] rounded-lg">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                title="Vue tableau"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'table' ? 'bg-white text-[#5B58E6] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                <Table2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                title="Vue liste détaillée"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'list' ? 'bg-white text-[#5B58E6] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="inline-flex items-center flex-wrap gap-1 p-1 bg-[#F5F6FB] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setStatusFilter('all');
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                statusFilter === 'all' ? 'bg-white text-[#14151F] shadow-xs' : 'text-[#6B7280]'
              }`}
            >
              Toutes ({tasks.length})
            </button>
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  setStatusFilter(opt.value);
                  setPage(1);
                }}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer whitespace-nowrap ${
                  statusFilter === opt.value
                    ? 'bg-white text-[#14151F] shadow-xs'
                    : 'text-[#6B7280]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Tâche & Projet</th>
                  <th className="py-3 px-4">Responsable</th>
                  <th className="py-3 px-4">Priorité</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4">Progression</th>
                  <th className="py-3 px-4">Échéance</th>
                  <th className="py-3 px-5 text-right">Blocage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
                {paginatedTasks.map((task) => {
                  const project = projects.find((p) => p.id === task.projectId);
                  const assignee = users.find((u) => u.id === task.assigneeId);
                  const prio = PRIORITY_STYLE[task.priority];

                  return (
                    <tr key={task.id} className="hover:bg-[#FAFBFD] transition-colors">
                      <td className="py-3.5 px-5 min-w-[230px]">
                        <p className="font-semibold text-[#14151F]">{task.title}</p>
                        <p className="text-[12px] text-[#6D6AF4] mt-0.5">{project?.name}</p>
                        {task.status === 'blocked' && task.blockerReason && (
                          <p className="text-[11.5px] text-[#BE123C] mt-1 flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-xs">{task.blockerReason}</span>
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {assignee && (
                          <div className="flex items-center gap-2">
                            <Avatar user={assignee} size="xs" />
                            <span className="text-[12.5px] font-medium text-[#3F4354]">
                              {assignee.firstName} {assignee.lastName.charAt(0)}.
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-md text-[11px] font-semibold ${prio.className}`}>
                          {prio.label}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          aria-label={`Statut de ${task.title}`}
                          value={task.status}
                          onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-[#E5E7F2] bg-[#F8F9FD] text-[#181924] focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 w-32">
                          <input
                            type="range"
                            min={0}
                            max={100}
                            step={5}
                            value={task.progress}
                            aria-label={`Progression de ${task.title}`}
                            onChange={(e) => onUpdateTaskProgress(task.id, Number(e.target.value))}
                            className="flex-1 accent-[#6D6AF4] cursor-pointer h-1.5"
                          />
                          <span className="text-xs font-bold text-[#14151F] tabular-nums w-8 text-right">
                            {task.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-[#54586A] tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {task.status === 'blocked' ? (
                          <button
                            type="button"
                            onClick={() => onClearBlocker(task.id)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Résoudre
                          </button>
                        ) : task.status !== 'done' ? (
                          <button
                            type="button"
                            onClick={() => onOpenReportBlocker(task)}
                            className="px-2.5 py-1.5 rounded-lg bg-[#FFF1F2] text-[#BE123C] hover:bg-[#FFE4E6] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Signaler
                          </button>
                        ) : (
                          <span className="text-xs text-[#9CA3AF]">Clôturée</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
                {paginatedTasks.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-[#8A8FA3]">
                      Aucune tâche ne correspond à ces critères.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Detailed List View */
          <div className="divide-y divide-[#F3F4FA]">
            {paginatedTasks.map((task) => {
              const project = projects.find((p) => p.id === task.projectId);
              const assignee = users.find((u) => u.id === task.assigneeId);

              return (
                <article key={task.id} className="p-5 hover:bg-[#FAFBFD] transition-colors">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#8A8FA3] mb-1">
                        <span className="font-semibold text-[#5B58E6]">{project?.name}</span>
                        <span>·</span>
                        <span className="tabular-nums">Échéance : {task.dueDate}</span>
                        <span>·</span>
                        <span>Priorité {PRIORITY_STYLE[task.priority].label}</span>
                      </div>
                      <h3 className="text-[15px] font-bold text-[#14151F]">{task.title}</h3>
                      <p className="text-[13px] text-[#6B7280] mt-0.5">{task.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      {assignee && <Avatar user={assignee} size="sm" />}
                      <div className="w-36 bg-[#F8F9FD] rounded-lg px-2.5 py-1.5 border border-[#ECEEF6]">
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="text-[#6B7280]">Avancement</span>
                          <span className="font-bold tabular-nums">{task.progress}%</span>
                        </div>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          step={5}
                          value={task.progress}
                          onChange={(e) => onUpdateTaskProgress(task.id, Number(e.target.value))}
                          className="w-full accent-[#6D6AF4] cursor-pointer h-1.5"
                        />
                      </div>
                      <select
                        value={task.status}
                        onChange={(e) => onUpdateTaskStatus(task.id, e.target.value as TaskStatus)}
                        className="px-2.5 py-2 rounded-lg text-xs font-semibold border border-[#E5E7F2] bg-[#F8F9FD]"
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </article>
              );
            })}
            {paginatedTasks.length === 0 && (
              <div className="p-10 text-center text-sm text-[#8A8FA3]">
                Aucune tâche ne correspond à ces critères.
              </div>
            )}
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={filteredTasks.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </div>
  );
};
