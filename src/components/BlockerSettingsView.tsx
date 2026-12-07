import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  Check,
  AlertTriangle,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { BlockerOption, Project, Task } from '../types';
import { Pagination } from './Pagination';

interface BlockerSettingsViewProps {
  customOptions: BlockerOption[];
  tasks: Task[];
  projects: Project[];
  excludedTaskIds: string[];
  allowOtherOption: boolean;
  onSaveOption: (data: { id?: string; label: string; description: string }) => void;
  onToggleOptionActive: (optionId: string) => void;
  onDeleteOption: (optionId: string) => void;
  onToggleTaskEligible: (taskId: string) => void;
  onToggleAllowOther: () => void;
  onOpenTestBlockerModal: () => void;
}

export const BlockerSettingsView: React.FC<BlockerSettingsViewProps> = ({
  customOptions,
  tasks,
  projects,
  excludedTaskIds,
  allowOtherOption,
  onSaveOption,
  onToggleOptionActive,
  onDeleteOption,
  onToggleTaskEligible,
  onToggleAllowOther,
  onOpenTestBlockerModal,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'custom' | 'tasks'>('custom');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [projectFilter, setProjectFilter] = useState<string>('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [modalState, setModalState] = useState<{
    open: boolean;
    editing: BlockerOption | null;
  }>({ open: false, editing: null });
  const [formLabel, setFormLabel] = useState('');
  const [formDescription, setFormDescription] = useState('');

  useEffect(() => {
    if (!modalState.open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalState({ open: false, editing: null });
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [modalState.open]);

  const activeTasks = useMemo(() => tasks.filter((t) => t.status !== 'done'), [tasks]);

  const activeCustomCount = customOptions.filter((o) => o.active).length;
  const eligibleTasksCount = activeTasks.filter((t) => !excludedTaskIds.includes(t.id)).length;

  const filteredCustomOptions = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customOptions.filter((opt) => {
      if (statusFilter === 'active' && !opt.active) return false;
      if (statusFilter === 'inactive' && opt.active) return false;
      if (!q) return true;
      return (
        opt.label.toLowerCase().includes(q) || opt.description.toLowerCase().includes(q)
      );
    });
  }, [customOptions, search, statusFilter]);

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeTasks.filter((t) => {
      const isEligible = !excludedTaskIds.includes(t.id);
      if (statusFilter === 'active' && !isEligible) return false;
      if (statusFilter === 'inactive' && isEligible) return false;
      if (projectFilter !== 'all' && t.projectId !== projectFilter) return false;
      if (!q) return true;
      return t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q);
    });
  }, [activeTasks, excludedTaskIds, search, statusFilter, projectFilter]);

  const currentItemsLength =
    activeSubTab === 'custom' ? filteredCustomOptions.length : filteredTasks.length;
  const totalPages = Math.max(1, Math.ceil(currentItemsLength / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedCustomOptions = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredCustomOptions.slice(start, start + pageSize);
  }, [filteredCustomOptions, safePage, pageSize]);

  const paginatedTasks = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredTasks.slice(start, start + pageSize);
  }, [filteredTasks, safePage, pageSize]);

  const openCreateModal = () => {
    setFormLabel('');
    setFormDescription('');
    setModalState({ open: true, editing: null });
  };

  const openEditModal = (opt: BlockerOption) => {
    setFormLabel(opt.label);
    setFormDescription(opt.description);
    setModalState({ open: true, editing: opt });
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formLabel.trim()) return;
    onSaveOption({
      id: modalState.editing?.id,
      label: formLabel.trim(),
      description: formDescription.trim() || 'Sujet de blocage paramétré.',
    });
    setModalState({ open: false, editing: null });
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-5 py-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="text-[22px] font-bold tracking-[-0.02em] text-[#14151F]">
            Tâches concernées
          </h1>
          <p className="text-[13px] text-[#6B7280] mt-0.5">
            Paramétrez la liste des tâches et sujets proposés dans le formulaire « Signaler un
            blocage ».
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTestBlockerModal}
            className="px-3.5 py-2 rounded-lg bg-white border border-[#E5E7F2] hover:bg-[#F7F8FC] text-[#3F4354] text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <AlertTriangle className="w-3.5 h-3.5 text-[#DC2626]" />
            Tester le signalement
          </button>
          <button
            type="button"
            onClick={openCreateModal}
            className="klara-primary-gradient hover:opacity-95 text-white px-3.5 py-2 rounded-lg text-[12.5px] font-semibold inline-flex items-center gap-1.5 shadow-[0_4px_12px_-4px_rgba(109,106,244,0.45)] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Ajouter un élément
          </button>
        </div>
      </div>

      {/* Option "Autre" Card */}
      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] p-4 mb-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#F2F3FD] text-[#6D6AF4] flex items-center justify-center shrink-0 mt-0.5">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-[14px] font-bold text-[#14151F]">
              Option « Autre » (saisie libre)
            </h2>
            <p className="text-[12.5px] text-[#6B7280] mt-0.5">
              Permet aux utilisateurs de sélectionner « Autre » et de saisir manuellement la tâche
              concernée si elle ne figure pas dans la liste ({eligibleTasksCount + activeCustomCount}{' '}
              choix actuellement actifs).
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={allowOtherOption}
          aria-label="Autoriser l'option Autre"
          onClick={onToggleAllowOther}
          className={`inline-flex w-11 h-6 rounded-full p-0.5 transition-colors items-center cursor-pointer shrink-0 ${
            allowOtherOption ? 'bg-[#6D6AF4] justify-end' : 'bg-[#DFE3EE] justify-start'
          }`}
        >
          <span className="w-5 h-5 rounded-full bg-white shadow-xs flex items-center justify-center">
            {allowOtherOption && <Check className="w-3 h-3 text-[#6D6AF4]" />}
          </span>
        </button>
      </section>

      {/* Main Configuration Table Card */}
      <section className="bg-white rounded-lg border border-[#E9ECF4] shadow-[0_1px_4px_rgba(20,21,31,0.03)] overflow-hidden">
        {/* Sub-tabs Header */}
        <div className="px-4 sm:px-5 pt-4 pb-3 border-b border-[#F0F1F7] flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center p-1 bg-[#F5F6FB] rounded-lg">
            <button
              type="button"
              onClick={() => {
                setActiveSubTab('custom');
                setSearch('');
                setStatusFilter('all');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeSubTab === 'custom'
                  ? 'bg-white text-[#5B58E6] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#14151F]'
              }`}
            >
              Sujets personnalisés ({activeCustomCount}/{customOptions.length})
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveSubTab('tasks');
                setSearch('');
                setStatusFilter('all');
                setProjectFilter('all');
                setPage(1);
              }}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                activeSubTab === 'tasks'
                  ? 'bg-white text-[#5B58E6] shadow-xs'
                  : 'text-[#6B7280] hover:text-[#14151F]'
              }`}
            >
              Tâches de projets ({eligibleTasksCount}/{activeTasks.length})
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-1 justify-end min-w-[220px]">
            <div className="relative flex-1 min-w-[180px] max-w-xs">
              <Search className="w-4 h-4 text-[#9CA3AF] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder={
                  activeSubTab === 'custom'
                    ? 'Rechercher un sujet...'
                    : 'Rechercher une tâche...'
                }
                className="w-full pl-9 pr-3 py-1.5 text-[13px] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
              />
            </div>

            {activeSubTab === 'tasks' && (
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
            )}

            <select
              aria-label="Filtrer par état"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as 'all' | 'active' | 'inactive');
                setPage(1);
              }}
              className="px-3 py-1.5 text-[13px] font-medium text-[#3F4354] bg-[#F8F9FD] border border-[#E6E8F2] rounded-lg cursor-pointer"
            >
              <option value="all">Tous les états</option>
              <option value="active">Affichés dans la liste</option>
              <option value="inactive">Masqués</option>
            </select>
          </div>
        </div>

        {/* Custom Options Table */}
        {activeSubTab === 'custom' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Intitulé</th>
                  <th className="py-3 px-4">Description</th>
                  <th className="py-3 px-4">Créé le</th>
                  <th className="py-3 px-4 text-right">Afficher</th>
                  <th className="py-3 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
                {paginatedCustomOptions.map((opt) => (
                  <tr key={opt.id} className="hover:bg-[#FAFBFD]">
                    <td className="py-3.5 px-5 font-semibold text-[#14151F] whitespace-nowrap">
                      {opt.label}
                    </td>
                    <td className="py-3.5 px-4 text-[13px] text-[#6B7280]">{opt.description}</td>
                    <td className="py-3.5 px-4 text-[12px] text-[#8A8FA3] tabular-nums whitespace-nowrap">
                      {opt.createdAt}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={opt.active}
                        onClick={() => onToggleOptionActive(opt.id)}
                        className={`inline-flex w-10 h-6 rounded-full p-0.5 transition-colors items-center cursor-pointer ${
                          opt.active ? 'bg-[#6D6AF4] justify-end' : 'bg-[#DFE3EE] justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 rounded-full bg-white shadow-xs flex items-center justify-center">
                          {opt.active && <Check className="w-3 h-3 text-[#6D6AF4]" />}
                        </span>
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(opt)}
                          title="Modifier"
                          className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteOption(opt.id)}
                          title="Supprimer"
                          className="p-1.5 rounded-md text-[#6B7280] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {paginatedCustomOptions.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-sm text-[#8A8FA3]">
                      Aucun sujet personnalisé configuré.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Eligible Project Tasks Table */
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#F0F1F7] bg-[#FAFBFD] text-[11.5px] font-semibold text-[#8A8FA3]">
                  <th className="py-3 px-5">Tâche</th>
                  <th className="py-3 px-4">Projet</th>
                  <th className="py-3 px-4">Échéance</th>
                  <th className="py-3 px-5 text-right">Proposer dans les blocages</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F4FA] text-[13.5px]">
                {paginatedTasks.map((task) => {
                  const proj = projects.find((p) => p.id === task.projectId);
                  const isEligible = !excludedTaskIds.includes(task.id);
                  return (
                    <tr key={task.id} className="hover:bg-[#FAFBFD]">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#14151F]">{task.title}</p>
                        <p className="text-[12px] text-[#8A8FA3] truncate max-w-md">
                          {task.description}
                        </p>
                      </td>
                      <td className="py-3.5 px-4 text-[13px] font-medium text-[#54586A] whitespace-nowrap">
                        {proj?.name || 'Projet'}
                      </td>
                      <td className="py-3.5 px-4 text-[12px] text-[#8A8FA3] tabular-nums whitespace-nowrap">
                        {task.dueDate}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isEligible}
                          onClick={() => onToggleTaskEligible(task.id)}
                          className={`inline-flex w-10 h-6 rounded-full p-0.5 transition-colors items-center cursor-pointer ${
                            isEligible ? 'bg-[#6D6AF4] justify-end' : 'bg-[#DFE3EE] justify-start'
                          }`}
                        >
                          <span className="w-5 h-5 rounded-full bg-white shadow-xs flex items-center justify-center">
                            {isEligible && <Check className="w-3 h-3 text-[#6D6AF4]" />}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {paginatedTasks.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-10 text-center text-sm text-[#8A8FA3]">
                      Aucune tâche ne correspond à ces filtres.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        <Pagination
          currentPage={safePage}
          totalItems={currentItemsLength}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={setPageSize}
        />
      </section>

      {/* Add / Edit Custom Blocker Option Modal */}
      {modalState.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#14151F]/35 backdrop-blur-[2px]"
            onClick={() => setModalState({ open: false, editing: null })}
          />
          <div className="relative z-10 w-full max-w-lg bg-white rounded-xl border border-[#E6E8F2] shadow-[0_18px_48px_-16px_rgba(20,21,31,0.24)] overflow-hidden">
            <div className="px-6 pt-5 pb-4 border-b border-[#F0F1F7] flex items-start justify-between gap-4">
              <div>
                <h2 className="text-[17px] font-bold text-[#14151F]">
                  {modalState.editing
                    ? 'Modifier l’élément concerné'
                    : 'Ajouter une tâche concernée'}
                </h2>
                <p className="text-[12.5px] text-[#6B7280] mt-0.5">
                  Cet élément apparaîtra dans la liste « Tâche concernée » du formulaire de
                  blocage.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalState({ open: false, editing: null })}
                aria-label="Fermer"
                className="p-1.5 rounded-lg text-[#8A8FA3] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
                  Intitulé
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={formLabel}
                  onChange={(e) => setFormLabel(e.target.value)}
                  placeholder="Ex : Accès serveur de recette"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Précisez le contexte de ce type de blocage..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalState({ open: false, editing: null })}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
                >
                  {modalState.editing ? 'Enregistrer' : 'Ajouter'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
