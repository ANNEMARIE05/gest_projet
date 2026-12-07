import React, { useEffect, useMemo, useState } from 'react';
import { Plus, ShieldCheck, Check, Trash2, Search, X, SlidersHorizontal } from 'lucide-react';
import { Permission, PermissionCategory, Profile, User } from '../types';
import { Pagination } from './Pagination';

interface ProfilesPermissionsViewProps {
  profiles: Profile[];
  permissions: Permission[];
  users: User[];
  onCreateProfile: (name: string, description: string) => void;
  onUpdateProfileDetails: (profileId: string, name: string, description: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onTogglePermission: (profileId: string, permissionId: string) => void;
}

const CATEGORIES: PermissionCategory[] = ['Utilisateurs', 'Profils', 'Projets', 'Tâches', 'Système'];

export const ProfilesPermissionsView: React.FC<ProfilesPermissionsViewProps> = ({
  profiles,
  permissions,
  users,
  onCreateProfile,
  onUpdateProfileDetails,
  onDeleteProfile,
  onTogglePermission,
}) => {
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const [permSearch, setPermSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<PermissionCategory | 'ALL'>('ALL');
  const [stateFilter, setStateFilter] = useState<'all' | 'enabled' | 'disabled'>('all');
  const [permPage, setPermPage] = useState(1);
  const [permPageSize, setPermPageSize] = useState(5);

  const selectedProfile = selectedProfileId
    ? profiles.find((p) => p.id === selectedProfileId) || null
    : null;

  useEffect(() => {
    if (!creating && !selectedProfile) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (creating) {
          setCreating(false);
        } else {
          setSelectedProfileId(null);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [creating, selectedProfile]);

  const filteredPermissions = useMemo(() => {
    const q = permSearch.trim().toLowerCase();
    return permissions.filter((perm) => {
      if (categoryFilter !== 'ALL' && perm.category !== categoryFilter) return false;
      if (selectedProfile) {
        const isEnabled = selectedProfile.permissionIds.includes(perm.id);
        if (stateFilter === 'enabled' && !isEnabled) return false;
        if (stateFilter === 'disabled' && isEnabled) return false;
      }
      if (!q) return true;
      return (
        perm.label.toLowerCase().includes(q) ||
        perm.description.toLowerCase().includes(q) ||
        perm.code.toLowerCase().includes(q)
      );
    });
  }, [permissions, permSearch, categoryFilter, stateFilter, selectedProfile]);

  const totalPermPages = Math.max(1, Math.ceil(filteredPermissions.length / permPageSize));
  const safePermPage = Math.min(permPage, totalPermPages);
  const paginatedPermissions = useMemo(() => {
    const start = (safePermPage - 1) * permPageSize;
    return filteredPermissions.slice(start, start + permPageSize);
  }, [filteredPermissions, safePermPage, permPageSize]);

  const handleOpenProfileModal = (profileId: string) => {
    setSelectedProfileId(profileId);
    setPermSearch('');
    setCategoryFilter('ALL');
    setStateFilter('all');
    setPermPage(1);
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateProfile(newName.trim(), newDesc.trim() || 'Profil personnalisé.');
    setNewName('');
    setNewDesc('');
    setCreating(false);
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">
            Profils & Permissions
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Définissez les profils métiers et associez précisément leurs droits d’accès.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewName('');
            setNewDesc('');
            setCreating(true);
          }}
          className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-2 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          Définir un profil
        </button>
      </div>

      {/* Table of Configured Profiles */}
      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold text-[#14151F]">
            Liste des profils ({profiles.length})
          </h2>
          <span className="text-xs text-[#8A8FA3]">
            Cliquez sur un profil pour configurer ses permissions
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                <th className="py-3 px-5">Profil</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Utilisateurs</th>
                <th className="py-3 px-4 text-right">Permissions actives</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
              {profiles.map((profile) => {
                const assignedUsersCount = users.filter((u) => u.profileId === profile.id).length;
                return (
                  <tr
                    key={profile.id}
                    onClick={() => handleOpenProfileModal(profile.id)}
                    className="cursor-pointer transition-colors hover:bg-[#FAFBFD]"
                  >
                    <td className="py-3.5 px-5 font-semibold text-[#14151F] whitespace-nowrap">
                      {profile.name}
                    </td>
                    <td className="py-3.5 px-4 text-[#6B7280] text-[13px]">
                      {profile.description}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-[#3F4354] font-medium">
                      {assignedUsersCount}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums font-semibold text-[#6D6AF4]">
                      {profile.permissionIds.length} / {permissions.length}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenProfileModal(profile.id);
                        }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold text-[#5B58E6] hover:bg-[#ECEBFF] cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Configurer
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal 1: Create New Profile */}
      {creating && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#14151F]/35 backdrop-blur-[2px]"
            onClick={() => setCreating(false)}
          />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-[#E6E8F2] shadow-[0_18px_48px_-16px_rgba(20,21,31,0.24)] overflow-hidden">
            <div className="px-6 pt-5 pb-4 border-b border-[#F0F1F7] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[17px] font-bold text-[#14151F]">Définir un nouveau profil</h2>
                <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                  Créez un profil métier puis ajustez précisément ses permissions.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreating(false)}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[#8A8FA3] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
                  Nom du profil
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Ex : Coordinateur Projet"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Périmètre d’action de ce profil..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setCreating(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap"
                >
                  Créer le profil
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Configure Profile Permissions (PROFIL_PERMISSION) */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#14151F]/35 backdrop-blur-[2px]"
            onClick={() => setSelectedProfileId(null)}
          />
          <div className="relative z-10 w-full max-w-3xl bg-white rounded-xl border border-[#E6E8F2] shadow-[0_20px_56px_-16px_rgba(20,21,31,0.28)] overflow-hidden flex flex-col max-h-[88vh]">
            {/* Modal Header */}
            <div className="px-6 pt-5 pb-4 border-b border-[#F0F1F7] flex items-start justify-between gap-4 shrink-0">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-[#6D6AF4] shrink-0" />
                  <input
                    type="text"
                    value={selectedProfile.name}
                    disabled={selectedProfile.isSystem}
                    onChange={(e) =>
                      onUpdateProfileDetails(
                        selectedProfile.id,
                        e.target.value,
                        selectedProfile.description
                      )
                    }
                    className="w-full text-[17px] font-bold text-[#14151F] bg-transparent border-b border-transparent focus:border-[#6D6AF4] focus:outline-none disabled:opacity-90"
                  />
                </div>
                <p className="text-[12.5px] text-[#6B7280] mt-1">{selectedProfile.description}</p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!selectedProfile.isSystem && (
                  <button
                    type="button"
                    onClick={() => {
                      onDeleteProfile(selectedProfile.id);
                      setSelectedProfileId(null);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-[#C83737] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Supprimer
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedProfileId(null)}
                  aria-label="Fermer"
                  className="p-1.5 rounded-lg text-[#8A8FA3] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Permissions Filter Bar */}
            <div className="px-6 py-3.5 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#FAFBFD]">
              <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[200px]">
                <div className="relative flex-1 min-w-[180px] max-w-xs">
                  <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={permSearch}
                    onChange={(e) => {
                      setPermSearch(e.target.value);
                      setPermPage(1);
                    }}
                    placeholder="Filtrer les permissions..."
                    className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-white border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4]"
                  />
                </div>

                <select
                  aria-label="Filtrer par catégorie"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value as PermissionCategory | 'ALL');
                    setPermPage(1);
                  }}
                  className="px-3 py-1.5 text-[13px] font-medium text-[#3F4354] bg-white border border-[#E6E8F2] rounded-lg cursor-pointer"
                >
                  <option value="ALL">Toutes catégories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="inline-flex items-center p-1 bg-[#EFF1F8] rounded-lg">
                {(
                  [
                    { id: 'all', label: 'Toutes' },
                    { id: 'enabled', label: 'Accordées' },
                    { id: 'disabled', label: 'Non accordées' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setStateFilter(tab.id);
                      setPermPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                      stateFilter === tab.id ? 'bg-white text-[#14151F] shadow-xs' : 'text-[#6B7280]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Scrollable Permissions Table */}
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 z-10">
                  <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                    <th className="py-3 px-6">Permission</th>
                    <th className="py-3 px-4">Catégorie</th>
                    <th className="py-3 px-4">Code</th>
                    <th className="py-3 px-6 text-right">Accès</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F4FA] text-[13px]">
                  {paginatedPermissions.map((perm) => {
                    const checked = selectedProfile.permissionIds.includes(perm.id);
                    return (
                      <tr key={perm.id} className="hover:bg-[#FAFBFD]">
                        <td className="py-3 px-6">
                          <p className="font-semibold text-[#181924]">{perm.label}</p>
                          <p className="text-[12px] text-[#8A8FA3] mt-0.5">{perm.description}</p>
                        </td>
                        <td className="py-3 px-4 text-[12.5px] font-medium text-[#54586A] whitespace-nowrap">
                          {perm.category}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11.5px] text-[#6B7280]">
                          {perm.code}
                        </td>
                        <td className="py-3 px-6 text-right">
                          <button
                            type="button"
                            role="switch"
                            aria-checked={checked}
                            disabled={selectedProfile.isSystem}
                            onClick={() => onTogglePermission(selectedProfile.id, perm.id)}
                            className={`inline-flex w-10 h-6 rounded-full p-0.5 transition-colors items-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                              checked ? 'bg-[#6D6AF4] justify-end' : 'bg-[#DFE3EE] justify-start'
                            }`}
                          >
                            <span className="w-5 h-5 rounded-full bg-white shadow-xs flex items-center justify-center">
                              {checked && <Check className="w-3 h-3 text-[#6D6AF4]" />}
                            </span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {paginatedPermissions.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-8 text-center text-sm text-[#8A8FA3]">
                        Aucune permission ne correspond aux filtres sélectionnés.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination + Footer */}
            <div className="border-t border-[#F0F1F7] shrink-0">
              <Pagination
                currentPage={safePermPage}
                totalItems={filteredPermissions.length}
                pageSize={permPageSize}
                onPageChange={setPermPage}
                onPageSizeChange={setPermPageSize}
              />
              <div className="px-6 py-3 border-t border-[#F0F1F7] bg-[#FAFBFD] flex items-center justify-between">
                <span className="text-xs text-[#6B7280] tabular-nums">
                  {selectedProfile.permissionIds.length} / {permissions.length} permissions actives
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProfileId(null)}
                  className="px-4 py-1.5 rounded-lg text-xs font-semibold text-[#54586A] hover:bg-[#ECEEF6] cursor-pointer"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
