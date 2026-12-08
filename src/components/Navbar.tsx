import React, { useEffect, useRef, useState } from 'react';
import {
  Menu,
  Search,
  Bell,
  BellOff,
  Plus,
  ChevronRight,
  AlertTriangle,
  Info,
  CheckCheck,
  Trash2,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { AppRoleMode, NavTab, NotificationItem, User } from '../types';
import { Avatar } from './Avatar';

interface NavbarProps {
  roleMode: AppRoleMode;
  activeTab: NavTab;
  currentUser: User;
  notifications: NotificationItem[];
  unreadNotificationsCount: number;
  sidebarCollapsed: boolean;
  onToggleSidebarCollapse: () => void;
  globalSearch: string;
  onGlobalSearchChange: (value: string) => void;
  onGlobalSearchSubmit: () => void;
  onOpenMobileMenu: () => void;
  onSwitchRoleMode: (mode: AppRoleMode) => void;
  onNavigate: (tab: NavTab) => void;
  onToggleNotificationRead: (id: string) => void;
  onMarkAllNotificationsRead: () => void;
  onDeleteNotification: (id: string) => void;
  onOpenNotification: (notification: NotificationItem) => void;
  onOpenPrimaryAction: () => void;
}

const TAB_TITLES: Record<NavTab, string> = {
  dashboard: 'Tableau de bord',
  users: 'Utilisateurs',
  profiles: 'Profils & Permissions',
  projects: 'Projets',
  tasks: 'Tâches',
  blocker_settings: 'Tâches concernées',
  planning: 'Mon Planning',
  notifications: 'Notifications',
  history: 'Historique',
  profile: 'Mon Profil',
};

export const Navbar: React.FC<NavbarProps> = ({
  roleMode,
  activeTab,
  currentUser,
  notifications,
  unreadNotificationsCount,
  sidebarCollapsed,
  onToggleSidebarCollapse,
  globalSearch,
  onGlobalSearchChange,
  onGlobalSearchSubmit,
  onOpenMobileMenu,
  onSwitchRoleMode,
  onNavigate,
  onToggleNotificationRead,
  onMarkAllNotificationsRead,
  onDeleteNotification,
  onOpenNotification,
  onOpenPrimaryAction,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!notifOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setNotifOpen(false);
    };
    document.addEventListener('pointerdown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [notifOpen]);

  const pageTitle =
    roleMode === 'user' && activeTab === 'projects'
      ? 'Mes Projets'
      : roleMode === 'user' && activeTab === 'tasks'
        ? 'Mes Tâches'
        : TAB_TITLES[activeTab];

  const recentNotifications = notifications.slice(0, 6);

  return (
    <header className="sticky top-0 z-30 h-[60px] bg-white/95 backdrop-blur-sm border-b border-[#ECEEF6] px-3 sm:px-7 flex items-center justify-between gap-2 sm:gap-4">
      {/* Left: Mobile Trigger + Desktop Sidebar Toggle + Breadcrumb */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 -ml-1 rounded-lg text-[#3F4354] hover:bg-[#F3F4FA] cursor-pointer"
          aria-label="Ouvrir le menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebarCollapse}
          title={sidebarCollapsed ? 'Déplier la barre latérale' : 'Plier la barre latérale'}
          aria-label={sidebarCollapsed ? 'Déplier la barre latérale' : 'Plier la barre latérale'}
          className="hidden lg:inline-flex p-1.5 -ml-1 rounded-lg text-[#54586A] hover:bg-[#F3F4FA] hover:text-[#14151F] transition-colors cursor-pointer shrink-0"
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="w-[18px] h-[18px]" />
          ) : (
            <PanelLeftClose className="w-[18px] h-[18px]" />
          )}
        </button>

        <nav aria-label="Fil d'Ariane" className="flex items-center gap-1.5 text-[13px] min-w-0">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="font-semibold text-[#6D6AF4] hover:text-[#4F46E5] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Klara
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-[#B4B9CC] shrink-0" />
          <span className="font-semibold text-[#14151F] truncate">{pageTitle}</span>
        </nav>
      </div>

      {/* Center: Quick Search */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onGlobalSearchSubmit();
        }}
        className="hidden md:flex items-center relative flex-1 max-w-sm"
      >
        <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 pointer-events-none" />
        <input
          type="text"
          value={globalSearch}
          onChange={(e) => onGlobalSearchChange(e.target.value)}
          placeholder="Rechercher un projet, une tâche..."
          className="w-full pl-9 pr-3.5 py-1.5 text-[13px] bg-[#F6F7FC] border border-[#E8EAF3] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white transition-colors"
        />
      </form>

      {/* Right: Role Switcher + Notifications Dropdown + Primary Action + Profile */}
      <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
        <div className="hidden sm:inline-flex items-center p-0.5 bg-[#F4F5FB] border border-[#E8EAF3] rounded-lg">
          <button
            type="button"
            onClick={() => onSwitchRoleMode('admin')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              roleMode === 'admin'
                ? 'bg-white text-[#5B58E6] shadow-xs'
                : 'text-[#6B7280] hover:text-[#14151F]'
            }`}
          >
            Administrateur
          </button>
          <button
            type="button"
            onClick={() => onSwitchRoleMode('user')}
            className={`px-2.5 py-1 rounded-md text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
              roleMode === 'user'
                ? 'bg-white text-[#5B58E6] shadow-xs'
                : 'text-[#6B7280] hover:text-[#14151F]'
            }`}
          >
            Utilisateur
          </button>
        </div>

        {/* Interactive Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Notifications"
            aria-expanded={notifOpen}
            className={`relative p-2 rounded-lg transition-colors cursor-pointer ${
              notifOpen || activeTab === 'notifications'
                ? 'bg-[#F2F3FD] text-[#5B58E6]'
                : 'text-[#54586A] hover:bg-[#F4F5FB] hover:text-[#14151F]'
            }`}
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#6D6AF4] text-white text-[9.5px] font-bold flex items-center justify-center tabular-nums">
                {unreadNotificationsCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="fixed left-3 right-3 top-[66px] sm:absolute sm:left-auto sm:right-0 sm:top-[46px] z-50 w-auto sm:w-[380px] max-h-[calc(100dvh-82px)] flex flex-col bg-white rounded-xl border border-[#E6E8F2] shadow-[0_18px_48px_-14px_rgba(20,21,31,0.24)] overflow-hidden">
              <div className="px-4 py-3 border-b border-[#F0F1F7] flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <h3 className="text-[13.5px] font-bold text-[#14151F] truncate">
                    Notifications
                  </h3>
                  {unreadNotificationsCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-full bg-[#ECEBFF] text-[#5B58E6] text-[10.5px] font-bold tabular-nums shrink-0">
                      {unreadNotificationsCount}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={unreadNotificationsCount === 0}
                    onClick={onMarkAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#6D6AF4] hover:text-[#4F46E5] disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Tout lire
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    aria-label="Fermer les notifications"
                    className="sm:hidden p-1 rounded-lg text-[#8A8FA3] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 max-h-[340px] overflow-y-auto divide-y divide-[#F3F4FA]">
                {recentNotifications.map((item) => (
                  <div
                    key={item.id}
                    className={`px-3.5 sm:px-4 py-3 flex items-start gap-2.5 sm:gap-3 transition-colors ${
                      item.read ? 'bg-white hover:bg-[#FAFBFD]' : 'bg-[#FAF9FF] hover:bg-[#F3F2FF]'
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                        item.type === 'blocker'
                          ? 'bg-[#FFE4E6] text-[#BE123C]'
                          : 'bg-[#EEF0FF] text-[#6D6AF4]'
                      }`}
                    >
                      {item.type === 'blocker' ? (
                        <AlertTriangle className="w-4 h-4" />
                      ) : (
                        <Info className="w-4 h-4" />
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onOpenNotification(item);
                        setNotifOpen(false);
                      }}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p
                        className={`text-[12.5px] leading-snug break-words ${
                          item.read ? 'text-[#54586A] font-medium' : 'text-[#14151F] font-bold'
                        }`}
                      >
                        {item.title}
                      </p>
                      <p className="text-[11.5px] text-[#6B7280] mt-0.5 line-clamp-2 break-words">
                        {item.message}
                      </p>
                      <p className="text-[10.5px] text-[#9CA3AF] mt-1 tabular-nums">
                        {item.createdAt}
                      </p>
                    </button>

                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => onToggleNotificationRead(item.id)}
                        title={item.read ? 'Marquer comme non lu' : 'Marquer comme lu'}
                        className="p-1.5 sm:p-1 rounded-md text-[#8A8FA3] hover:bg-[#ECEBFF] hover:text-[#5B58E6] cursor-pointer"
                      >
                        {item.read ? (
                          <BellOff className="w-3.5 h-3.5" />
                        ) : (
                          <Bell className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteNotification(item.id)}
                        title="Supprimer"
                        className="p-1.5 sm:p-1 rounded-md text-[#8A8FA3] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {recentNotifications.length === 0 && (
                  <div className="px-4 py-8 text-center text-xs text-[#8A8FA3]">
                    Aucune notification pour le moment.
                  </div>
                )}
              </div>

              <div className="px-4 py-2.5 border-t border-[#F0F1F7] bg-[#FAFBFD] flex justify-center shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    onNavigate('notifications');
                  }}
                  className="text-xs font-semibold text-[#5B58E6] hover:text-[#4F46E5] cursor-pointer"
                >
                  Voir toutes les notifications ({notifications.length})
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenPrimaryAction}
          className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.5)] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          {roleMode === 'admin' ? (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Nouveau projet</span>
            </>
          ) : (
            <>
              <AlertTriangle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Signaler un blocage</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onNavigate('profile')}
          title={`${currentUser.firstName} ${currentUser.lastName} — Mon Profil`}
          className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-lg hover:bg-[#F4F5FB] transition-colors cursor-pointer"
        >
          <Avatar user={currentUser} size="sm" />
        </button>
      </div>
    </header>
  );
};
