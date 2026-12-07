import React, { useMemo, useState } from 'react';
import { Bell, BellOff, Trash2, CheckCheck, AlertTriangle, Info, Search } from 'lucide-react';
import { NotificationItem } from '../types';
import { Pagination } from './Pagination';

interface NotificationsViewProps {
  notifications: NotificationItem[];
  onToggleRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onOpenNotification?: (notification: NotificationItem) => void;
}

const TYPE_LABEL: Record<NotificationItem['type'], string> = {
  blocker: 'Blocage',
  assignment: 'Affectation',
  status: 'Statut',
  reminder: 'Rappel',
};

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onToggleRead,
  onMarkAllRead,
  onDelete,
  onOpenNotification,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'unread' | 'blocker' | 'reminder'>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notifications.filter((n) => {
      if (filter === 'unread' && n.read) return false;
      if (filter === 'blocker' && n.type !== 'blocker') return false;
      if (filter === 'reminder' && n.type !== 'reminder') return false;
      if (!q) return true;
      return n.title.toLowerCase().includes(q) || n.message.toLowerCase().includes(q);
    });
  }, [notifications, search, filter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, safePage, pageSize]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">Notifications</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5 tabular-nums">
            {unreadCount} non {unreadCount > 1 ? 'lues' : 'lue'} · {notifications.length} au total
          </p>
        </div>

        <button
          type="button"
          onClick={onMarkAllRead}
          disabled={unreadCount === 0}
          className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7F2] text-xs font-semibold text-[#3F4354] hover:bg-[#F7F8FC] disabled:opacity-40 inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCheck className="w-4 h-4 text-[#6D6AF4]" />
          Tout marquer comme lu
        </button>
      </div>

      <section className="bg-white rounded-lg border border-[#E9ECF4] overflow-hidden shadow-[0_1px_4px_rgba(20,21,31,0.03)]">
        <div className="p-4 sm:p-5 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Rechercher une notification..."
              className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
            />
          </div>

          <div className="inline-flex items-center flex-wrap gap-1 p-1 bg-[#F5F6FB] rounded-lg">
            {(
              [
                { id: 'all', label: 'Toutes' },
                { id: 'unread', label: `Non lues (${unreadCount})` },
                { id: 'blocker', label: 'Blocages' },
                { id: 'reminder', label: 'Rappels' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  filter === tab.id ? 'bg-white text-[#5B58E6] shadow-xs' : 'text-[#6B7280]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                <th className="py-3 px-5">Message</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
              {paginated.map((n) => (
                <tr
                  key={n.id}
                  onClick={() => onOpenNotification?.(n)}
                  className={`${n.read ? 'bg-white hover:bg-[#FAFBFD]' : 'bg-[#FAF9FF] hover:bg-[#F3F2FF]'} ${
                    onOpenNotification ? 'cursor-pointer' : ''
                  }`}
                >
                  <td className="py-3.5 px-5">
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                          n.type === 'blocker'
                            ? 'bg-[#FFE4E6] text-[#BE123C]'
                            : 'bg-[#EEF0FF] text-[#6D6AF4]'
                        }`}
                      >
                        {n.type === 'blocker' ? (
                          <AlertTriangle className="w-4 h-4" />
                        ) : (
                          <Info className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className={n.read ? 'text-[#54586A]' : 'font-bold text-[#14151F]'}>
                          {n.title}
                        </p>
                        <p className="text-[12.5px] text-[#6B7280] mt-0.5">{n.message}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-semibold text-[#54586A] whitespace-nowrap">
                    {TYPE_LABEL[n.type]}
                  </td>
                  <td className="py-3.5 px-4 text-[12px] text-[#8A8FA3] tabular-nums whitespace-nowrap">
                    {n.createdAt}
                  </td>
                  <td
                    className="py-3.5 px-5 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => onToggleRead(n.id)}
                        title={n.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                        className="p-1.5 rounded-lg text-[#7C8196] hover:bg-[#F2F3FD] hover:text-[#6D6AF4] cursor-pointer"
                      >
                        {n.read ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(n.id)}
                        title="Supprimer"
                        className="p-1.5 rounded-lg text-[#7C8196] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginated.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-sm text-[#8A8FA3]">
                    Aucune notification dans cette catégorie.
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
