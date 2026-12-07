import React, { useMemo, useState } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, Plus, CheckCircle2, Search } from 'lucide-react';
import { CalendarEvent, Project, Task, User } from '../types';
import { Avatar } from './Avatar';
import { ProjectDot } from './ProjectIcon';
import { Pagination } from './Pagination';

interface PlanningViewProps {
  events: CalendarEvent[];
  tasks: Task[];
  projects: Project[];
  users: User[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onSelectTask: (task: Task) => void;
}

const EVENT_TYPE_LABEL: Record<CalendarEvent['type'], string> = {
  meeting: 'Réunion',
  deadline: 'Échéance',
  milestone: 'Jalon',
};

export const PlanningView: React.FC<PlanningViewProps> = ({
  events,
  tasks,
  projects,
  users,
  onAddEvent,
  onSelectTask,
}) => {
  const [sectionTab, setSectionTab] = useState<'activities' | 'deadlines'>('activities');
  const [search, setSearch] = useState('');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<CalendarEvent['type'] | 'all'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [date, setDate] = useState('2026-12-08');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [location, setLocation] = useState('Visioconférence');

  const filteredEvents = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...events]
      .filter((e) => {
        if (projectFilter !== 'all' && e.projectId !== projectFilter) return false;
        if (typeFilter !== 'all' && e.type !== typeFilter) return false;
        if (!q) return true;
        return e.title.toLowerCase().includes(q) || e.location.toLowerCase().includes(q);
      })
      .sort((a, b) => `${a.date} ${a.startTime}`.localeCompare(`${b.date} ${b.startTime}`));
  }, [events, search, projectFilter, typeFilter]);

  const filteredDeadlines = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...tasks]
      .filter((t) => {
        if (t.status === 'done') return false;
        if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
        if (!q) return true;
        return t.title.toLowerCase().includes(q);
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [tasks, search, projectFilter]);

  const activeTotal =
    sectionTab === 'activities' ? filteredEvents.length : filteredDeadlines.length;
  const totalPages = Math.max(1, Math.ceil(activeTotal / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedEvents = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredEvents.slice(start, start + pageSize);
  }, [filteredEvents, safePage, pageSize]);

  const paginatedDeadlines = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredDeadlines.slice(start, start + pageSize);
  }, [filteredDeadlines, safePage, pageSize]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const proj = projects.find((p) => p.id === projectId);
    onAddEvent({
      title: title.trim(),
      projectId: projectId || projects[0]?.id || '',
      date,
      startTime,
      endTime,
      type: 'meeting',
      location: location.trim() || 'Visioconférence',
      attendeeIds: proj ? proj.members.map((m) => m.userId) : users.slice(0, 3).map((u) => u.id),
    });
    setTitle('');
    setAdding(false);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">Mon Planning</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Consultez vos échéances à venir et vos activités planifiées sur vos projets.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="klara-primary-gradient text-white px-3.5 py-2 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          Planifier une activité
        </button>
      </div>

      {adding && (
        <form
          onSubmit={handleSubmit}
          className="mb-4 bg-white rounded-lg border border-[#DCE0F8] p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-[#54586A] mb-1">Activité</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : Point de revue livrables"
              className="w-full px-3 py-2 text-sm bg-[#F8F9FD] border border-[#E5E7F2] rounded-lg focus:outline-none focus:border-[#6D6AF4]"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-[#54586A] mb-1">Projet</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F8F9FD] border border-[#E5E7F2] rounded-lg focus:outline-none focus:border-[#6D6AF4]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#54586A] mb-1">Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F8F9FD] border border-[#E5E7F2] rounded-lg"
            />
          </div>
          <div className="md:col-span-3 flex items-center gap-2">
            <input
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full px-2.5 py-2 text-sm bg-[#F8F9FD] border border-[#E5E7F2] rounded-lg"
            />
            <input
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full px-2.5 py-2 text-sm bg-[#F8F9FD] border border-[#E5E7F2] rounded-lg"
            />
          </div>
          <div className="md:col-span-6">
            <label className="block text-xs font-semibold text-[#54586A] mb-1">Lieu / Canal</label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F8F9FD] border border-[#E5E7F2] rounded-lg"
            />
          </div>
          <div className="md:col-span-6 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="px-4 py-2 rounded-lg text-xs font-medium text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="klara-primary-gradient text-white px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer"
            >
              Ajouter au planning
            </button>
          </div>
        </form>
      )}

      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden">
        {/* Tabs + Filters */}
        <div className="p-4 sm:p-5 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 bg-[#F5F6FB] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setSectionTab('activities');
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                sectionTab === 'activities'
                  ? 'bg-white text-[#5B58E6] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#14151F]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Activités à venir ({filteredEvents.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setSectionTab('deadlines');
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-md text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                sectionTab === 'deadlines'
                  ? 'bg-white text-[#5B58E6] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#14151F]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              Échéances ({filteredDeadlines.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[240px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Rechercher..."
                className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>

            <select
              aria-label="Filtrer par projet"
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg cursor-pointer"
            >
              <option value="all">Tous les projets</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            {sectionTab === 'activities' && (
              <select
                aria-label="Filtrer par type"
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value as CalendarEvent['type'] | 'all');
                  setPage(1);
                }}
                className="px-3 py-1.5 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg cursor-pointer"
              >
                <option value="all">Tous les types</option>
                <option value="meeting">Réunions</option>
                <option value="deadline">Échéances</option>
                <option value="milestone">Jalons</option>
              </select>
            )}
          </div>
        </div>

        {/* Activities Table */}
        {sectionTab === 'activities' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Activité</th>
                  <th className="py-3 px-4">Projet</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Date & Horaire</th>
                  <th className="py-3 px-4">Lieu</th>
                  <th className="py-3 px-5 text-right">Participants</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
                {paginatedEvents.map((ev) => {
                  const proj = projects.find((p) => p.id === ev.projectId);
                  const attendees = ev.attendeeIds
                    .map((id) => users.find((u) => u.id === id))
                    .filter((u): u is User => Boolean(u));

                  return (
                    <tr key={ev.id} className="hover:bg-[#FAFBFD] transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-[#14151F]">{ev.title}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="inline-flex items-center gap-2 text-[13px] text-[#3F4354]">
                          {proj && <ProjectDot color={proj.color} />}
                          {proj?.name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs font-semibold text-[#5B58E6]">
                        {EVENT_TYPE_LABEL[ev.type]}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-[#54586A] tabular-nums whitespace-nowrap">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#8A8FA3]" />
                          {ev.date} · {ev.startTime}–{ev.endTime}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-[#6B7280] whitespace-nowrap">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#2EC4B6]" />
                          {ev.location}
                        </span>
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex items-center justify-end -space-x-2">
                          {attendees.slice(0, 4).map((m) => (
                            <Avatar key={m.id} user={m} size="xs" />
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {paginatedEvents.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-sm text-[#8A8FA3]">
                      Aucune activité trouvée pour ces filtres.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Deadlines Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Tâche</th>
                  <th className="py-3 px-4">Projet</th>
                  <th className="py-3 px-4">Responsable</th>
                  <th className="py-3 px-4">Avancement</th>
                  <th className="py-3 px-5 text-right">Date d’échéance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
                {paginatedDeadlines.map((task) => {
                  const proj = projects.find((p) => p.id === task.projectId);
                  const assignee = users.find((u) => u.id === task.assigneeId);

                  return (
                    <tr
                      key={task.id}
                      onClick={() => onSelectTask(task)}
                      className="hover:bg-[#FAFBFD] cursor-pointer transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-[#14151F]">{task.title}</td>
                      <td className="py-3.5 px-4 text-[13px] text-[#3F4354] whitespace-nowrap">
                        <span className="inline-flex items-center gap-2">
                          {proj && <ProjectDot color={proj.color} />}
                          {proj?.name}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {assignee && (
                          <span className="inline-flex items-center gap-2 text-[12.5px] text-[#54586A]">
                            <Avatar user={assignee} size="xs" />
                            {assignee.firstName} {assignee.lastName}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5 w-32">
                          <div className="flex-1 h-1.5 bg-[#EFF1F8] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#2EC4B6] rounded-full"
                              style={{ width: `${task.progress}%` }}
                            />
                          </div>
                          <span className="text-xs font-semibold tabular-nums w-8 text-right">
                            {task.progress}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-right text-[12.5px] font-semibold text-[#5B58E6] tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                    </tr>
                  );
                })}
                {paginatedDeadlines.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-[#8A8FA3]">
                      Aucune échéance en cours.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={activeTotal}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </div>
  );
};
