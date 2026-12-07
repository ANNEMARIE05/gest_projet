import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  Users,
  ShieldCheck,
  FolderKanban,
  CheckSquare,
  Calendar,
  Bell,
  History,
  UserCircle2,
  ChevronDown,
  Plus,
  Check,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AppRoleMode, NavTab, Profile, Project, User } from '../types';
import { Avatar } from './Avatar';
import { ProjectDot } from './ProjectIcon';

interface SidebarProps {
  roleMode: AppRoleMode;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  currentUser: User;
  users: User[];
  profiles: Profile[];
  visibleProjects: Project[];
  unreadNotificationsCount: number;
  selectedProjectId: string | null;
  onSelectProject: (projectId: string) => void;
  onSwitchUser: (userId: string) => void;
  onSwitchRoleMode: (mode: AppRoleMode) => void;
  onOpenCreateProject: () => void;
  onLogout: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  roleMode,
  activeTab,
  onSelectTab,
  currentUser,
  users,
  profiles,
  visibleProjects,
  unreadNotificationsCount,
  selectedProjectId,
  onSelectProject,
  onSwitchUser,
  onSwitchRoleMode,
  onOpenCreateProject,
  onLogout,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const currentProfile = profiles.find((p) => p.id === currentUser.profileId);

  const adminNav: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: <Home className="w-[17px] h-[17px]" /> },
    { id: 'users', label: 'Utilisateurs', icon: <Users className="w-[17px] h-[17px]" /> },
    { id: 'profiles', label: 'Profils & Permissions', icon: <ShieldCheck className="w-[17px] h-[17px]" /> },
    { id: 'projects', label: 'Projets', icon: <FolderKanban className="w-[17px] h-[17px]" /> },
    { id: 'tasks', label: 'Tâches', icon: <CheckSquare className="w-[17px] h-[17px]" /> },
    {
      id: 'blocker_settings',
      label: 'Tâches concernées',
      icon: <SlidersHorizontal className="w-[17px] h-[17px]" />,
    },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-[17px] h-[17px]" />,
      badge: unreadNotificationsCount,
    },
    { id: 'history', label: 'Historique', icon: <History className="w-[17px] h-[17px]" /> },
  ];

  const userNav: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: <Home className="w-[17px] h-[17px]" /> },
    { id: 'projects', label: 'Mes Projets', icon: <FolderKanban className="w-[17px] h-[17px]" /> },
    { id: 'tasks', label: 'Mes Tâches', icon: <CheckSquare className="w-[17px] h-[17px]" /> },
    { id: 'planning', label: 'Mon Planning', icon: <Calendar className="w-[17px] h-[17px]" /> },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-[17px] h-[17px]" />,
      badge: unreadNotificationsCount,
    },
    { id: 'profile', label: 'Mon Profil', icon: <UserCircle2 className="w-[17px] h-[17px]" /> },
  ];

  const navItems = roleMode === 'admin' ? adminNav : userNav;
  const activeSidebarProjects = visibleProjects.filter((p) => p.status === 'active').slice(0, 4);

  const handleNavClick = (tab: NavTab) => {
    onSelectTab(tab);
    onCloseMobile();
  };

  const renderSidebarContent = (isCompact: boolean) => (
    <aside
      className={`${
        isCompact ? 'w-[72px]' : 'w-[248px]'
      } bg-white border-r border-[#ECEEF6] flex flex-col h-full select-none transition-[width] duration-200`}
    >
      {/* Top User Switcher + Collapse Trigger */}
      <div
        className={`${
          isCompact ? 'px-2.5 pt-4 pb-3.5' : 'px-4 pt-5 pb-4'
        } border-b border-[#F2F3F8] relative`}
        ref={!isCompact || !mobileOpen ? dropdownRef : undefined}
      >
        <div className={`flex items-center ${isCompact ? 'flex-col gap-2' : 'justify-between gap-2'}`}>
          <button
            type="button"
            onClick={() => setAccountMenuOpen((o) => !o)}
            title={
              isCompact
                ? `${currentUser.firstName} ${currentUser.lastName} — ${
                    currentProfile?.name || (roleMode === 'admin' ? 'Administrateur' : 'Utilisateur')
                  }`
                : undefined
            }
            className={`${
              isCompact
                ? 'p-1 rounded-xl hover:bg-[#F6F7FC]'
                : 'flex-1 flex items-center gap-3 p-1.5 -m-1.5 rounded-xl hover:bg-[#F6F7FC] text-left min-w-0'
            } transition-colors cursor-pointer`}
          >
            <Avatar user={currentUser} size="md" />
            {!isCompact && (
              <>
                <div className="min-w-0 flex-1">
                  <p className="text-[13.5px] font-semibold text-[#14151F] truncate leading-tight">
                    {currentUser.firstName} {currentUser.lastName}
                  </p>
                  <p className="text-[11.5px] text-[#8A8FA3] truncate mt-0.5">
                    {currentProfile?.name || (roleMode === 'admin' ? 'Administrateur' : 'Utilisateur')}
                  </p>
                </div>
                <ChevronDown
                  className={`w-4 h-4 text-[#8A8FA3] shrink-0 transition-transform duration-150 ${
                    accountMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </>
            )}
          </button>

          {/* Desktop Collapse / Expand Toggle */}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={isCompact ? 'Déplier la barre latérale' : 'Plier la barre latérale'}
            aria-label={isCompact ? 'Déplier la barre latérale' : 'Plier la barre latérale'}
            className="hidden lg:inline-flex p-1.5 rounded-lg text-[#7C8196] hover:bg-[#F3F4FA] hover:text-[#14151F] transition-colors cursor-pointer shrink-0"
          >
            {isCompact ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>

          {/* Mobile Close Button */}
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#6B7280] hover:bg-[#F3F4FA]"
            aria-label="Fermer le menu"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Account & Role Switcher Dropdown */}
        {accountMenuOpen && (
          <div
            className={`absolute z-40 bg-white rounded-xl border border-[#E6E8F2] shadow-[0_14px_36px_-10px_rgba(20,21,31,0.16)] p-2 ${
              isCompact ? 'left-[76px] top-3 w-[228px]' : 'left-3 right-3 top-[68px]'
            }`}
          >
            <div className="px-2.5 py-1.5 text-[11px] font-medium text-[#8A8FA3]">
              Changer d’espace
            </div>
            <div className="grid grid-cols-2 gap-1 p-1 bg-[#F5F6FB] rounded-lg mb-2">
              <button
                type="button"
                onClick={() => {
                  onSwitchRoleMode('admin');
                  setAccountMenuOpen(false);
                }}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                  roleMode === 'admin'
                    ? 'bg-white text-[#5B58E6] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#14151F]'
                }`}
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  onSwitchRoleMode('user');
                  setAccountMenuOpen(false);
                }}
                className={`py-1.5 px-2 text-xs font-medium rounded-lg transition-all cursor-pointer ${
                  roleMode === 'user'
                    ? 'bg-white text-[#5B58E6] shadow-xs'
                    : 'text-[#6B7280] hover:text-[#14151F]'
                }`}
              >
                Utilisateur
              </button>
            </div>

            <div className="px-2.5 py-1 text-[11px] font-medium text-[#8A8FA3]">
              Comptes actifs
            </div>
            <div className="max-h-48 overflow-y-auto space-y-0.5">
              {users
                .filter((u) => u.active)
                .map((u) => {
                  const prof = profiles.find((p) => p.id === u.profileId);
                  const isCurrent = u.id === currentUser.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        onSwitchUser(u.id);
                        setAccountMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        isCurrent ? 'bg-[#F3F3FE]' : 'hover:bg-[#F7F8FC]'
                      }`}
                    >
                      <Avatar user={u} size="xs" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-[#14151F] truncate">
                          {u.firstName} {u.lastName}
                        </p>
                        <p className="text-[10.5px] text-[#8A8FA3] truncate">{prof?.name}</p>
                      </div>
                      {isCurrent && <Check className="w-3.5 h-3.5 text-[#6D6AF4] shrink-0" />}
                    </button>
                  );
                })}
            </div>

            <div className="mt-2 pt-2 border-t border-[#F0F1F7]">
              <button
                type="button"
                onClick={() => {
                  setAccountMenuOpen(false);
                  onCloseMobile();
                  onLogout();
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs font-semibold text-[#DC2626] hover:bg-[#FEF2F2] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Se déconnecter</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Primary Navigation */}
      <nav
        className={`${isCompact ? 'px-2.5' : 'px-3'} pt-4 space-y-1`}
        aria-label="Navigation principale"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              title={isCompact ? item.label : undefined}
              onClick={() => handleNavClick(item.id)}
              className={`relative w-full flex items-center ${
                isCompact ? 'justify-center px-0 py-2.5' : 'justify-between gap-2.5 px-3 py-2.5'
              } rounded-lg text-[13.5px] transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#F2F3FD] text-[#1A1B2E] font-semibold'
                  : 'text-[#54586A] font-medium hover:bg-[#F8F9FD] hover:text-[#14151F]'
              }`}
            >
              <span className={`flex items-center ${isCompact ? '' : 'gap-3 min-w-0'}`}>
                <span className={isActive ? 'text-[#6D6AF4]' : 'text-[#7C8196]'}>{item.icon}</span>
                {!isCompact && <span className="truncate">{item.label}</span>}
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                isCompact ? (
                  <span className="absolute top-1.5 right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#6D6AF4] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                    {item.badge}
                  </span>
                ) : (
                  <span className="text-[11px] font-semibold tabular-nums text-[#6D6AF4] bg-[#ECEBFF] px-1.5 py-0.5 rounded-md">
                    {item.badge}
                  </span>
                )
              )}
            </button>
          );
        })}
      </nav>

      {/* Projects Quick List */}
      <div
        className={`mt-5 ${
          isCompact ? 'mx-2.5 pt-4' : 'mx-4 pt-5'
        } border-t border-[#F0F1F7] flex-1 min-h-0 overflow-y-auto`}
      >
        {!isCompact ? (
          <div className="flex items-center justify-between mb-3 px-0.5">
            <span className="text-[12.5px] font-semibold text-[#54586A]">
              {roleMode === 'admin' ? 'Projets actifs' : 'Mes Projets'}
            </span>
            {roleMode === 'admin' && (
              <button
                type="button"
                onClick={() => {
                  onOpenCreateProject();
                  onCloseMobile();
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F1F1FE] hover:bg-[#E5E4FD] text-[#6D6AF4] text-[11.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-3 h-3" />
                Ajouter
              </button>
            )}
          </div>
        ) : (
          roleMode === 'admin' && (
            <div className="flex justify-center mb-2.5">
              <button
                type="button"
                title="Créer un projet"
                onClick={() => {
                  onOpenCreateProject();
                  onCloseMobile();
                }}
                className="w-9 h-9 rounded-lg bg-[#F1F1FE] hover:bg-[#E5E4FD] text-[#6D6AF4] flex items-center justify-center transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )
        )}

        <div className="space-y-1">
          {activeSidebarProjects.map((project) => {
            const isSelected = activeTab === 'projects' && selectedProjectId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                title={project.name}
                onClick={() => {
                  onSelectProject(project.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center ${
                  isCompact ? 'justify-center px-0 py-2.5' : 'gap-3 px-2.5 py-2 text-left'
                } rounded-lg text-[13px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#F2F3FD] text-[#14151F] font-semibold'
                    : 'text-[#3F4354] hover:bg-[#F8F9FD] font-medium'
                }`}
              >
                <ProjectDot color={project.color} />
                {!isCompact && <span className="truncate">{project.name}</span>}
              </button>
            );
          })}
          {!isCompact && activeSidebarProjects.length === 0 && (
            <p className="text-xs text-[#8A8FA3] px-2 py-1">Aucun projet actif</p>
          )}
        </div>
      </div>

      {/* Bottom Profile & Logout Links */}
      <div
        className={`${
          isCompact ? 'px-2.5' : 'px-4'
        } pt-3 pb-4 border-t border-[#F0F1F7] space-y-1`}
      >
        {roleMode === 'admin' && (
          <button
            type="button"
            title={isCompact ? 'Mon Profil' : undefined}
            onClick={() => handleNavClick('profile')}
            className={`w-full flex items-center ${
              isCompact ? 'justify-center px-0 py-2.5' : 'gap-3 px-2.5 py-2'
            } rounded-xl text-[13.5px] transition-colors cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-[#F2F3FD] text-[#14151F] font-semibold'
                : 'text-[#54586A] hover:bg-[#F8F9FD] font-medium'
            }`}
          >
            <UserCircle2 className="w-[17px] h-[17px] text-[#7C8196]" />
            {!isCompact && <span>Mon Profil</span>}
          </button>
        )}

        <button
          type="button"
          title={isCompact ? 'Déconnexion' : undefined}
          onClick={() => {
            onCloseMobile();
            onLogout();
          }}
          className={`w-full flex items-center ${
            isCompact ? 'justify-center px-0 py-2.5' : 'gap-3 px-2.5 py-2'
          } rounded-xl text-[13.5px] text-[#54586A] hover:bg-[#FEF2F2] hover:text-[#DC2626] font-medium transition-colors cursor-pointer`}
        >
          <LogOut className="w-[17px] h-[17px]" />
          {!isCompact && <span>Déconnexion</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <div className="hidden lg:block shrink-0 h-screen sticky top-0">
        {renderSidebarContent(collapsed)}
      </div>

      {/* Mobile Drawer (always expanded) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#14151F]/30 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <div className="relative z-10 h-full">{renderSidebarContent(false)}</div>
        </div>
      )}
    </>
  );
};
