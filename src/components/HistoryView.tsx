import React, { useMemo, useState } from 'react';
import { History, Search } from 'lucide-react';
import { HistoryEntityType, HistoryEntry, User } from '../types';
import { Avatar } from './Avatar';
import { Pagination } from './Pagination';

interface HistoryViewProps {
  entries: HistoryEntry[];
  users: User[];
}

const ENTITY_LABELS: Record<HistoryEntityType, string> = {
  UTILISATEUR: 'Utilisateurs',
  PROFIL: 'Profils',
  PERMISSION: 'Permissions',
  PROJET: 'Projets',
  TACHE: 'Tâches',
};

export const HistoryView: React.FC<HistoryViewProps> = ({ entries, users }) => {
  const [entityFilter, setEntityFilter] = useState<HistoryEntityType | 'ALL'>('ALL');
  const [actorFilter, setActorFilter] = useState<string>('ALL');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (entityFilter !== 'ALL' && entry.entityType !== entityFilter) return false;
      if (actorFilter !== 'ALL' && entry.actorId !== actorFilter) return false;
      if (!q) return true;
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.entityLabel.toLowerCase().includes(q) ||
        entry.details.toLowerCase().includes(q)
      );
    });
  }, [entries, entityFilter, actorFilter, search]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      <div className="mb-4">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">
          Historique des actions
        </h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">
          Traçabilité chronologique des modifications sur les utilisateurs, profils, projets et tâches.
        </p>
      </div>

      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]">
            <div className="relative flex-1 min-w-[200px] max-w-xs">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Rechercher une action ou un élément..."
                className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>

            <select
              aria-label="Filtrer par auteur"
              value={actorFilter}
              onChange={(e) => {
                setActorFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-1.5 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg cursor-pointer"
            >
              <option value="ALL">Tous les auteurs</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.firstName} {u.lastName}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center flex-wrap gap-1 p-1 bg-[#F5F6FB] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setEntityFilter('ALL');
                setPage(1);
              }}
              className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                entityFilter === 'ALL' ? 'bg-white text-[#14151F] shadow-xs' : 'text-[#6B7280]'
              }`}
            >
              Tout
            </button>
            {(Object.keys(ENTITY_LABELS) as HistoryEntityType[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setEntityFilter(key);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  entityFilter === key ? 'bg-white text-[#14151F] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                {ENTITY_LABELS[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                <th className="py-3 px-5">Date & Heure</th>
                <th className="py-3 px-4">Auteur</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entité</th>
                <th className="py-3 px-4">Élément</th>
                <th className="py-3 px-5">Détails</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4FA] text-[13px]">
              {paginated.map((entry) => {
                const actor = users.find((u) => u.id === entry.actorId);
                return (
                  <tr key={entry.id} className="hover:bg-[#FAFBFD] transition-colors">
                    <td className="py-3.5 px-5 text-[12px] text-[#6B7280] tabular-nums whitespace-nowrap">
                      {entry.timestamp}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Avatar user={actor} size="xs" />
                        <span className="font-semibold text-[#14151F]">
                          {actor ? `${actor.firstName} ${actor.lastName}` : 'Système'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#222536] whitespace-nowrap">
                      {entry.action}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-[#54586A] whitespace-nowrap">
                      {ENTITY_LABELS[entry.entityType]}
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#5B58E6] whitespace-nowrap">
                      {entry.entityLabel}
                    </td>
                    <td className="py-3.5 px-5 text-[#6B7280] max-w-sm">
                      {entry.details}
                    </td>
                  </tr>
                );
              })}

              {paginated.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#8A8FA3]">
                    <div className="inline-flex flex-col items-center gap-2">
                      <History className="w-5 h-5 text-[#C4C8D8]" />
                      Aucune entrée d’historique correspondante.
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </div>
  );
};
