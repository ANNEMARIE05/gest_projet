import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Archive,
  RotateCcw,
  Pencil,
  UserPlus,
  Calendar,
  CheckSquare,
  Users,
  Search,
  AlertTriangle,
  LayoutList,
  Table2,
  Eye,
  X,
} from 'lucide-react';
import { AppRoleMode, Project, Task, User } from '../types';
import { Avatar } from './Avatar';
import { ProjectIcon } from './ProjectIcon';
import { Pagination } from './Pagination';

interface ProjectsViewProps {
  roleMode: AppRoleMode;
  projects: Project[];
  tasks: Task[];
  users: User[];
  selectedProjectId: string | null;
  onSelectProject: (projectId: string | null) => void;
  onOpenCreateProject: () => void;
  onEditProject: (project: Project) => void;
  onToggleArchiveProject: (projectId: string) => void;
  onOpenManageMembers: (project: Project) => void;
  onSelectTask: (task: Task) => void;
  onOpenCreateTask: (status?: Task['status'], projectId?: string) => void;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  roleMode,
  projects,
  tasks,
  users,
  selectedProjectId,
  onSelectProject,
  onOpenCreateProject,
  onEditProject,
  onToggleArchiveProject,
  onOpenManageMembers,
  onSelectTask,
  onOpenCreateTask,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'archived'>('all');
  const [memberFilter, setMemberFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'list'>('table');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter !== 'all' && p.status !== filter) return false;
      if (memberFilter !== 'all' && !p.members.some((m) => m.userId === memberFilter)) return false;
      if (!q) return true;
      return p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q);
    });
  }, [projects, search, filter, memberFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedProjects = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredProjects.slice(start, start + pageSize);
  }, [filteredProjects, safePage, pageSize]);

  const activeProject = selectedProjectId
    ? projects.find((p) => p.id === selectedProjectId) || null
    : null;

  useEffect(() => {
    if (!activeProject) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectProject(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeProject, onSelectProject]);

  const activeProjectTasks = useMemo(() => {
    if (!activeProject) return [];
    return tasks.filter((t) => t.projectId === activeProject.id);
  }, [tasks, activeProject]);

  const activeProjectProgress = useMemo(() => {
    if (activeProjectTasks.length === 0) return 0;
    const total = activeProjectTasks.reduce((acc, t) => acc + t.progress, 0);
    return Math.round(total / activeProjectTasks.length);
  }, [activeProjectTasks]);

  const getProjectStats = (project: Project) => {
    const pTasks = tasks.filter((t) => t.projectId === project.id);
    const avgProgress =
      pTasks.length > 0
        ? Math.round(pTasks.reduce((s, t) => s + t.progress, 0) / pTasks.length)
        : 0;
    return { taskCount: pTasks.length, avgProgress };
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">
            {roleMode === 'admin' ? 'Projets' : 'Mes Projets'}
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            {roleMode === 'admin'
              ? 'Créez, archivez, affectez les membres et suivez l’avancement de chaque projet.'
              : 'Consultez vos projets autorisés, leurs détails et les membres de votre équipe.'}
          </p>
        </div>

        {roleMode === 'admin' && (
          <button
            type="button"
            onClick={onOpenCreateProject}
            className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-2 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Créer un projet
          </button>
        )}
      </div>

      {/* Paginated Projects Table / List Card */}
      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden mb-4">
        {/* Toolbar with Filters + View Switcher */}
        <div className="p-4 sm:p-5 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Rechercher un projet..."
                className="w-full pl-9 pr-3.5 py-2 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>

            <select
              aria-label="Filtrer par membre"
              value={memberFilter}
              onChange={(e) => {
                setMemberFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
            >
              <option value="all">Tous les membres</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.firstName} {u.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="inline-flex items-center p-1 bg-[#F5F6FB] rounded-lg">
              {(
                [
                  { id: 'all', label: 'Tous' },
                  { id: 'active', label: 'Actifs' },
                  { id: 'archived', label: 'Archivés' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setFilter(tab.id);
                    setPage(1);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    filter === tab.id
                      ? 'bg-white text-[#14151F] shadow-xs'
                      : 'text-[#6B7280] hover:text-[#14151F]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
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
                title="Vue liste"
                className={`p-1.5 rounded-md cursor-pointer ${
                  viewMode === 'list' ? 'bg-white text-[#5B58E6] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                <LayoutList className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Table View */}
        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Projet</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4">Équipe</th>
                  <th className="py-3 px-4">Tâches</th>
                  <th className="py-3 px-4">Avancement</th>
                  <th className="py-3 px-4">Échéance</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
                {paginatedProjects.map((project) => {
                  const { taskCount, avgProgress } = getProjectStats(project);
                  const isSelected = activeProject?.id === project.id;
                  const memberUsers = project.members
                    .map((m) => users.find((u) => u.id === m.userId))
                    .filter((u): u is User => Boolean(u));

                  return (
                    <tr
                      key={project.id}
                      onClick={() => onSelectProject(project.id)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-[#F4F4FE]' : 'hover:bg-[#FAFBFD]'
                      }`}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <ProjectIcon color={project.color} size="sm" />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#14151F] truncate">{project.name}</p>
                            <p className="text-[12px] text-[#8A8FA3] truncate max-w-xs">
                              {project.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`text-xs font-semibold ${
                            project.status === 'active' ? 'text-[#0E6E68]' : 'text-[#8A8FA3]'
                          }`}
                        >
                          {project.status === 'active' ? 'Actif' : 'Archivé'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center -space-x-2">
                          {memberUsers.slice(0, 3).map((u) => (
                            <Avatar key={u.id} user={u} size="xs" />
                          ))}
                          {memberUsers.length > 3 && (
                            <span className="w-6 h-6 rounded-full bg-[#EEF0FF] text-[#5B58E6] text-[10px] font-bold flex items-center justify-center ring-2 ring-white tabular-nums">
                              +{memberUsers.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 tabular-nums text-[#3F4354] font-medium">
                        {taskCount}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 w-32">
                          <div className="flex-1 h-1.5 bg-[#EFF1F8] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#2EC4B6] rounded-full"
                              style={{ width: `${avgProgress}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold text-[#181924] tabular-nums w-8 text-right">
                            {avgProgress}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-[#54586A] tabular-nums whitespace-nowrap">
                        {project.deadline}
                      </td>
                      <td
                        className="py-3.5 px-5 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectProject(project.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold text-[#5B58E6] hover:bg-[#ECEBFF] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            Détails
                          </button>
                          {roleMode === 'admin' && (
                            <>
                              <button
                                type="button"
                                onClick={() => onEditProject(project)}
                                title="Modifier"
                                className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleArchiveProject(project.id)}
                                title={project.status === 'active' ? 'Archiver' : 'Restaurer'}
                                className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
                              >
                                {project.status === 'active' ? (
                                  <Archive className="w-3.5 h-3.5" />
                                ) : (
                                  <RotateCcw className="w-3.5 h-3.5" />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {paginatedProjects.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-sm text-[#8A8FA3]">
                      Aucun projet ne correspond à ces filtres.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* List View */
          <div className="divide-y divide-[#F3F4FA]">
            {paginatedProjects.map((project) => {
              const { taskCount, avgProgress } = getProjectStats(project);
              const isSelected = activeProject?.id === project.id;
              return (
                <div
                  key={project.id}
                  onClick={() => onSelectProject(project.id)}
                  className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer transition-colors ${
                    isSelected ? 'bg-[#F4F4FE]' : 'hover:bg-[#FAFBFD]'
                  }`}
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <ProjectIcon color={project.color} size="md" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="text-[14.5px] font-bold text-[#14151F] truncate">
                          {project.name}
                        </h3>
                        <span className="text-xs text-[#8A8FA3]">·</span>
                        <span
                          className={`text-xs font-semibold ${
                            project.status === 'active' ? 'text-[#0E6E68]' : 'text-[#8A8FA3]'
                          }`}
                        >
                          {project.status === 'active' ? 'Actif' : 'Archivé'}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#6B7280] mt-0.5 line-clamp-1">
                        {project.description}
                      </p>
                      <p className="text-[12px] text-[#8A8FA3] mt-1 tabular-nums">
                        {taskCount} tâches · {project.members.length} membres · Échéance{' '}
                        {project.deadline}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0 sm:w-64 justify-end">
                    <div className="flex items-center gap-2.5 flex-1 max-w-[140px]">
                      <div className="flex-1 h-1.5 bg-[#EFF1F8] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#2EC4B6] rounded-full"
                          style={{ width: `${avgProgress}%` }}
                        />
                      </div>
                      <span className="text-xs font-semibold tabular-nums w-9 text-right">
                        {avgProgress}%
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectProject(project.id);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold text-[#5B58E6] bg-[#F3F3FE] hover:bg-[#E7E6FC] cursor-pointer whitespace-nowrap"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Détails
                    </button>
                  </div>
                </div>
              );
            })}
            {paginatedProjects.length === 0 && (
              <div className="p-10 text-center text-sm text-[#8A8FA3]">
                Aucun projet ne correspond à ces filtres.
              </div>
            )}
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={filteredProjects.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>

      {/* Project Details Modal */}
      {activeProject && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#14151F]/35 backdrop-blur-[2px]"
            onClick={() => onSelectProject(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl border border-[#E6E8F2] shadow-[0_20px_56px_-16px_rgba(20,21,31,0.28)] overflow-hidden flex flex-col max-h-[88vh]">
            {/* Modal Header */}
            <div className="px-6 pt-5 pb-4 border-b border-[#F0F1F7] flex items-start justify-between gap-4 shrink-0">
              <div className="flex items-start gap-3.5 min-w-0">
                <ProjectIcon color={activeProject.color} size="lg" />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[18px] font-bold text-[#14151F] truncate">
                      {activeProject.name}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        activeProject.status === 'active'
                          ? 'bg-[#E6F8F6] text-[#0E6E68]'
                          : 'bg-[#F3F4F8] text-[#6B7280]'
                      }`}
                    >
                      {activeProject.status === 'active' ? 'Actif' : 'Archivé'}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#6B7280] mt-1">{activeProject.description}</p>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[12px] text-[#8A8FA3] tabular-nums">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      Échéance : {activeProject.deadline}
                    </span>
                    <span>·</span>
                    <span>Créé le {activeProject.createdAt}</span>
                    <span>·</span>
                    <span className="font-semibold text-[#181924]">
                      Avancement : {activeProjectProgress}%
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onSelectProject(null)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[#8A8FA3] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Progress Bar + Admin Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#F8F9FD] border border-[#ECEEF6]">
                <div className="flex-1 min-w-[180px]">
                  <div className="flex items-center justify-between text-xs font-semibold text-[#54586A] mb-1.5">
                    <span>Avancement global du projet</span>
                    <span className="text-[#14151F] tabular-nums">{activeProjectProgress}%</span>
                  </div>
                  <div className="h-2 bg-[#E8EBF5] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#2EC4B6] rounded-full transition-all"
                      style={{ width: `${activeProjectProgress}%` }}
                    />
                  </div>
                </div>

                {roleMode === 'admin' && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenManageMembers(activeProject)}
                      className="px-3 py-1.5 rounded-lg bg-[#F2F3FD] hover:bg-[#E7E6FC] text-[#5B58E6] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Affecter les membres
                    </button>
                    <button
                      type="button"
                      onClick={() => onEditProject(activeProject)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E6E8F2] text-xs font-semibold text-[#3F4354] hover:bg-[#F7F8FC] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleArchiveProject(activeProject.id)}
                      className="px-3 py-1.5 rounded-lg bg-white border border-[#E6E8F2] text-xs font-semibold text-[#3F4354] hover:bg-[#F7F8FC] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      {activeProject.status === 'active' ? (
                        <>
                          <Archive className="w-3.5 h-3.5" />
                          Archiver
                        </>
                      ) : (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" />
                          Restaurer
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                {/* Members */}
                <div className="md:col-span-5">
                  <h3 className="text-[13.5px] font-bold text-[#14151F] inline-flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4 text-[#6D6AF4]" />
                    Membres affectés ({activeProject.members.length})
                  </h3>
                  <div className="space-y-2">
                    {activeProject.members.map((m) => {
                      const memberUser = users.find((u) => u.id === m.userId);
                      if (!memberUser) return null;
                      return (
                        <div
                          key={m.userId}
                          className="flex items-center justify-between gap-3 p-2.5 rounded-lg bg-[#F8F9FD] border border-[#F0F1F7]"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <Avatar user={memberUser} size="sm" />
                            <div className="min-w-0">
                              <p className="text-[13px] font-semibold text-[#181924] truncate">
                                {memberUser.firstName} {memberUser.lastName}
                              </p>
                              <p className="text-[11.5px] text-[#8A8FA3] truncate">
                                {m.roleInProject}
                              </p>
                            </div>
                          </div>
                          <span className="text-[11px] text-[#9CA3AF] tabular-nums shrink-0">
                            {m.assignedAt}
                          </span>
                        </div>
                      );
                    })}
                    {activeProject.members.length === 0 && (
                      <p className="text-xs text-[#8A8FA3] p-3 text-center rounded-lg bg-[#F8F9FD]">
                        Aucun membre affecté à ce projet.
                      </p>
                    )}
                  </div>
                </div>

                {/* Project Tasks */}
                <div className="md:col-span-7">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-[13.5px] font-bold text-[#14151F] inline-flex items-center gap-2">
                      <CheckSquare className="w-4 h-4 text-[#2EC4B6]" />
                      Tâches du projet ({activeProjectTasks.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => onOpenCreateTask('todo', activeProject.id)}
                      className="text-xs font-semibold text-[#6D6AF4] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Ajouter une tâche
                    </button>
                  </div>
                  <div className="divide-y divide-[#F3F4FA] border border-[#F0F1F7] rounded-lg overflow-hidden">
                    {activeProjectTasks.map((task) => {
                      const assignee = users.find((u) => u.id === task.assigneeId);
                      return (
                        <button
                          key={task.id}
                          type="button"
                          onClick={() => onSelectTask(task)}
                          className="w-full py-3 px-3.5 flex items-center justify-between gap-3 hover:bg-[#FAFBFD] transition-colors text-left cursor-pointer"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="text-[13px] font-semibold text-[#181924] truncate">
                              {task.title}
                            </p>
                            <p className="text-[11.5px] text-[#8A8FA3] mt-0.5 flex items-center gap-2">
                              <span>
                                {assignee
                                  ? `${assignee.firstName} ${assignee.lastName}`
                                  : 'Non assigné'}
                              </span>
                              <span>·</span>
                              <span className="tabular-nums">{task.dueDate}</span>
                              {task.status === 'blocked' && (
                                <span className="inline-flex items-center gap-1 text-[#C83737] font-semibold">
                                  <AlertTriangle className="w-3 h-3" />
                                  Bloqué
                                </span>
                              )}
                            </p>
                          </div>
                          <span className="text-xs font-semibold text-[#181924] tabular-nums shrink-0">
                            {task.progress}%
                          </span>
                        </button>
                      );
                    })}
                    {activeProjectTasks.length === 0 && (
                      <p className="text-xs text-[#8A8FA3] p-4 text-center">
                        Aucune tâche associée à ce projet.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3.5 border-t border-[#F0F1F7] bg-[#FAFBFD] flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => onSelectProject(null)}
                className="px-4 py-2 rounded-lg text-xs font-semibold text-[#54586A] hover:bg-[#ECEEF6] cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
