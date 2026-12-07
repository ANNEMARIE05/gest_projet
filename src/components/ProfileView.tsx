import React, { useState, useEffect, useMemo } from 'react';
import { ShieldCheck, Check, Save, Search } from 'lucide-react';
import { Permission, PermissionCategory, Profile, User } from '../types';
import { Avatar } from './Avatar';
import { Pagination } from './Pagination';

interface ProfileViewProps {
  user: User;
  profile?: Profile;
  permissions: Permission[];
  onSaveProfileInfo: (
    userId: string,
    updates: Pick<User, 'firstName' | 'lastName' | 'jobTitle' | 'department'>
  ) => void;
}

const CATEGORIES: PermissionCategory[] = ['Utilisateurs', 'Profils', 'Projets', 'Tâches', 'Système'];

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  profile,
  permissions,
  onSaveProfileInfo,
}) => {
  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [jobTitle, setJobTitle] = useState(user.jobTitle);
  const [department, setDepartment] = useState(user.department);
  const [savedNotice, setSavedNotice] = useState(false);

  const [permSearch, setPermSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<PermissionCategory | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  useEffect(() => {
    setFirstName(user.firstName);
    setLastName(user.lastName);
    setJobTitle(user.jobTitle);
    setDepartment(user.department);
  }, [user]);

  const userPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    return permissions.filter((p) => {
      if (!profile?.permissionIds.includes(p.id)) return false;
      if (categoryFilter !== 'ALL' && p.category !== categoryFilter) return false;
      if (!q) return true;
      return p.label.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
    });
  }, [permissions, profile, permSearch, categoryFilter]);

  const totalPages = Math.max(1, Math.ceil(userPermissions.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedPerms = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return userPermissions.slice(start, start + pageSize);
  }, [userPermissions, safePage, pageSize]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfileInfo(user.id, {
      firstName: firstName.trim() || user.firstName,
      lastName: lastName.trim() || user.lastName,
      jobTitle: jobTitle.trim() || user.jobTitle,
      department: department.trim() || user.department,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      <div className="mb-4">
        <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">Mon Profil</h1>
        <p className="text-[13px] text-[#6B7280] mt-0.5">
          Consultez vos informations personnelles et les permissions associées à votre profil.
        </p>
      </div>

      <div className="space-y-4">
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg border border-[#E9ECF4] p-5 space-y-4"
        >
          <div className="flex items-center gap-4 pb-5 border-b border-[#F0F1F7]">
            <Avatar user={user} size="lg" />
            <div>
              <h2 className="text-[18px] font-bold text-[#14151F]">
                {user.firstName} {user.lastName}
              </h2>
              <p className="text-[13px] text-[#6B7280]">{user.email}</p>
              <p className="text-[12px] font-semibold text-[#6D6AF4] mt-1">
                Profil attribué : {profile?.name}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Prénom</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Nom</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Poste</label>
              <input
                type="text"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Service</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs font-medium text-[#0E6E68]">
              {savedNotice ? 'Modifications enregistrées.' : ''}
            </span>
            <button
              type="submit"
              className="klara-primary-gradient text-white px-5 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 shadow-[0_6px_16px_-4px_rgba(109,106,244,0.45)] cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Enregistrer
            </button>
          </div>
        </form>

        {/* Active Permissions Paginated Table */}
        <section className="bg-white rounded-lg border border-[#E9ECF4] overflow-hidden">
          <div className="p-5 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-[15px] font-bold text-[#14151F] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#6D6AF4]" />
                Mes permissions actives ({userPermissions.length})
              </h3>
              <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                Droits octroyés par votre profil {profile?.name}.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative min-w-[180px]">
                <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={permSearch}
                  onChange={(e) => {
                    setPermSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Filtrer mes droits..."
                  className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4]"
                />
              </div>

              <select
                aria-label="Filtrer par catégorie"
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value as PermissionCategory | 'ALL');
                  setPage(1);
                }}
                className="px-3 py-1.5 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg cursor-pointer"
              >
                <option value="ALL">Toutes catégories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Permission</th>
                  <th className="py-3 px-4">Catégorie</th>
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-5 text-right">État</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13px]">
                {paginatedPerms.map((perm) => (
                  <tr key={perm.id} className="hover:bg-[#FAFBFD]">
                    <td className="py-3 px-5">
                      <p className="font-semibold text-[#181924]">{perm.label}</p>
                      <p className="text-[12px] text-[#8A8FA3]">{perm.description}</p>
                    </td>
                    <td className="py-3 px-4 text-[#54586A] font-medium whitespace-nowrap">
                      {perm.category}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11.5px] text-[#6B7280]">
                      {perm.code}
                    </td>
                    <td className="py-3 px-5 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0E6E68]">
                        <Check className="w-3.5 h-3.5 text-[#2EC4B6]" />
                        Actif
                      </span>
                    </td>
                  </tr>
                ))}
                {paginatedPerms.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-sm text-[#8A8FA3]">
                      Aucune permission correspondante.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            currentPage={safePage}
            totalItems={userPermissions.length}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </section>
      </div>
    </div>
  );
};
