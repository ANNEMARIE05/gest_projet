import React, { useMemo, useState } from 'react';
import { Plus, Search, Pencil, UserCheck, UserX } from 'lucide-react';
import { Profile, User } from '../types';
import { Avatar } from './Avatar';
import { Pagination } from './Pagination';

interface UsersViewProps {
  users: User[];
  profiles: Profile[];
  onOpenCreateUser: () => void;
  onEditUser: (user: User) => void;
  onToggleUserActive: (userId: string) => void;
  onAssignProfile: (userId: string, profileId: string) => void;
}

export const UsersView: React.FC<UsersViewProps> = ({
  users,
  profiles,
  onOpenCreateUser,
  onEditUser,
  onToggleUserActive,
  onAssignProfile,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [profileFilter, setProfileFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const filteredUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (statusFilter === 'active' && !u.active) return false;
      if (statusFilter === 'inactive' && u.active) return false;
      if (profileFilter !== 'all' && u.profileId !== profileFilter) return false;
      if (!q) return true;
      return (
        `${u.firstName} ${u.lastName}`.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q) ||
        u.jobTitle.toLowerCase().includes(q)
      );
    });
  }, [users, search, statusFilter, profileFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, safePage, pageSize]);

  const activeCount = users.filter((u) => u.active).length;

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">Utilisateurs</h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5 tabular-nums">
            {users.length} comptes enregistrés · {activeCount} actifs ·{' '}
            {users.length - activeCount} désactivés
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenCreateUser}
          className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-2 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Créer un utilisateur
        </button>
      </div>

      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden">
        {/* Filters Toolbar */}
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
                placeholder="Rechercher par nom, email ou service..."
                className="w-full pl-9 pr-3.5 py-2 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white transition-colors"
              />
            </div>

            <select
              aria-label="Filtrer par profil"
              value={profileFilter}
              onChange={(e) => {
                setProfileFilter(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] cursor-pointer"
            >
              <option value="all">Tous les profils</option>
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex items-center p-1 bg-[#F5F6FB] rounded-lg">
            {(
              [
                { id: 'all', label: 'Tous' },
                { id: 'active', label: 'Actifs' },
                { id: 'inactive', label: 'Désactivés' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setStatusFilter(tab.id);
                  setPage(1);
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === tab.id
                    ? 'bg-white text-[#14151F] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#14151F]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                <th className="py-3 px-5">Utilisateur</th>
                <th className="py-3 px-4">Service & Poste</th>
                <th className="py-3 px-4">Profil attribué</th>
                <th className="py-3 px-4">Statut du compte</th>
                <th className="py-3 px-4">Créé le</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
              {paginatedUsers.map((user) => (
                <tr key={user.id} className="hover:bg-[#FAFBFD] transition-colors">
                  <td className="py-3.5 px-5">
                    <div className="flex items-center gap-3">
                      <Avatar user={user} size="md" />
                      <div className="min-w-0">
                        <p className="font-semibold text-[#14151F] truncate">
                          {user.firstName} {user.lastName}
                        </p>
                        <p className="text-[12px] text-[#8A8FA3] truncate">{user.email}</p>
                      </div>
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <p className="font-medium text-[#222536]">{user.jobTitle}</p>
                    <p className="text-[12px] text-[#8A8FA3]">{user.department}</p>
                  </td>

                  <td className="py-3.5 px-4">
                    <select
                      aria-label={`Attribuer un profil à ${user.firstName} ${user.lastName}`}
                      value={user.profileId}
                      onChange={(e) => onAssignProfile(user.id, e.target.value)}
                      className="text-[12.5px] font-medium text-[#181924] bg-[#F8F9FD] hover:bg-[#F2F3FD] border border-[#E5E7F2] rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-[#6D6AF4] cursor-pointer transition-colors"
                    >
                      {profiles.map((prof) => (
                        <option key={prof.id} value={prof.id}>
                          {prof.name}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 text-[12.5px] font-semibold ${
                        user.active ? 'text-[#0E6E68]' : 'text-[#8A8FA3]'
                      }`}
                    >
                      {user.active ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5 text-[#2EC4B6]" />
                          Actif
                        </>
                      ) : (
                        <>
                          <UserX className="w-3.5 h-3.5 text-[#9CA3AF]" />
                          Désactivé
                        </>
                      )}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-[12.5px] text-[#6B7280] tabular-nums whitespace-nowrap">
                    {user.createdAt}
                  </td>

                  <td className="py-3.5 px-5">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onEditUser(user)}
                        className="px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#475569] hover:bg-[#F2F3FD] hover:text-[#4F46E5] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleUserActive(user.id)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                          user.active
                            ? 'bg-[#FEF2F2] text-[#C83737] hover:bg-[#FDE2E2]'
                            : 'bg-[#E6F9F5] text-[#0E6E68] hover:bg-[#CCF3EA]'
                        }`}
                      >
                        {user.active ? 'Désactiver' : 'Activer'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {paginatedUsers.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-sm text-[#8A8FA3]">
                    Aucun utilisateur ne correspond à votre recherche.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={safePage}
          totalItems={filteredUsers.length}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>
    </div>
  );
};
