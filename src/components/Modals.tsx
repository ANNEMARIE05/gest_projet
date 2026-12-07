import React, { useEffect, useState } from 'react';
import { X, AlertTriangle, UserPlus, Trash2 } from 'lucide-react';
import {
  BlockerOption,
  Profile,
  Project,
  ProjectMember,
  Task,
  TaskPriority,
  TaskStatus,
  User,
} from '../types';
import { Avatar } from './Avatar';

interface ModalShellProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
}

const ModalShell: React.FC<ModalShellProps> = ({ title, subtitle, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div className="fixed inset-0 bg-[#14151F]/35 backdrop-blur-[2px]" onClick={onClose} />
    <div className="relative z-10 w-full max-w-lg bg-white rounded-lg border border-[#E6E8F2] shadow-[0_18px_48px_-16px_rgba(20,21,31,0.24)] overflow-hidden">
      <div className="px-6 pt-5 pb-4 border-b border-[#F0F1F7] flex items-start justify-between gap-4">
        <div>
          <h2 className="text-[17px] font-bold text-[#14151F]">{title}</h2>
          {subtitle && <p className="text-[12.5px] text-[#6B7280] mt-0.5">{subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="p-1.5 rounded-lg text-[#8A8FA3] hover:bg-[#F3F4FA] hover:text-[#14151F] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
      <div className="p-6 max-h-[80vh] overflow-y-auto">{children}</div>
    </div>
  </div>
);

/* 1. Create / Edit Project Modal */
export const ProjectModal: React.FC<{
  editingProject: Project | null;
  onClose: () => void;
  onSave: (data: {
    id?: string;
    name: string;
    description: string;
    deadline: string;
  }) => void;
}> = ({ editingProject, onClose, onSave }) => {
  const [name, setName] = useState(editingProject?.name || '');
  const [description, setDescription] = useState(editingProject?.description || '');
  const [deadline, setDeadline] = useState(editingProject?.deadline || '2026-12-20');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSave({
      id: editingProject?.id,
      name: name.trim(),
      description: description.trim() || 'Espace projet collaboratif.',
      deadline,
    });
    onClose();
  };

  return (
    <ModalShell
      title={editingProject ? 'Modifier le projet' : 'Créer un nouveau projet'}
      subtitle="Définissez les informations clés de cet espace de travail."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Nom du projet</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex : Refonte Espace Client"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Objectifs et livrables principaux..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white resize-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Échéance</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
          />
        </div>

        <div className="pt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            {editingProject ? 'Enregistrer' : 'Créer le projet'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* 2. Create / Edit User Modal */
export const UserModal: React.FC<{
  editingUser: User | null;
  profiles: Profile[];
  onClose: () => void;
  onSave: (data: {
    id?: string;
    firstName: string;
    lastName: string;
    email: string;
    jobTitle: string;
    department: string;
    profileId: string;
  }) => void;
}> = ({ editingUser, profiles, onClose, onSave }) => {
  const [firstName, setFirstName] = useState(editingUser?.firstName || '');
  const [lastName, setLastName] = useState(editingUser?.lastName || '');
  const [email, setEmail] = useState(editingUser?.email || '');
  const [jobTitle, setJobTitle] = useState(editingUser?.jobTitle || '');
  const [department, setDepartment] = useState(editingUser?.department || '');
  const [profileId, setProfileId] = useState(editingUser?.profileId || profiles[2]?.id || profiles[0]?.id || '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !email.trim()) return;
    onSave({
      id: editingUser?.id,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      jobTitle: jobTitle.trim() || 'Collaborateur',
      department: department.trim() || 'Équipe Projet',
      profileId,
    });
    onClose();
  };

  return (
    <ModalShell
      title={editingUser ? 'Modifier l’utilisateur' : 'Créer un utilisateur'}
      subtitle="Attribuez un profil d’accès dès la création du compte."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Prénom</label>
            <input
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Nom</label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Adresse e-mail</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="prenom.nom@klara.fr"
            className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
          />
        </div>

        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Poste</label>
            <input
              type="text"
              value={jobTitle}
              onChange={(e) => setJobTitle(e.target.value)}
              placeholder="Ex : Développeur"
              className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Service</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Ex : Ingénierie"
              className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Profil attribué</label>
          <select
            value={profileId}
            onChange={(e) => setProfileId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>

        <div className="pt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            {editingUser ? 'Enregistrer' : 'Créer le compte'}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* 3. Create Task Modal */
export const CreateTaskModal: React.FC<{
  projects: Project[];
  users: User[];
  defaultStatus?: TaskStatus;
  defaultProjectId?: string;
  defaultAssigneeId: string;
  onClose: () => void;
  onCreate: (task: Omit<Task, 'id'>) => void;
}> = ({ projects, users, defaultStatus = 'in_progress', defaultProjectId, defaultAssigneeId, onClose, onCreate }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(defaultProjectId || projects[0]?.id || '');
  const [assigneeId, setAssigneeId] = useState(defaultAssigneeId);
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [dueDate, setDueDate] = useState('2026-12-10');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onCreate({
      title: title.trim(),
      description: description.trim() || 'Tâche planifiée sur le projet.',
      projectId,
      assigneeId,
      status,
      priority,
      progress: status === 'done' ? 100 : status === 'in_progress' ? 25 : 0,
      dueDate,
    });
    onClose();
  };

  return (
    <ModalShell title="Ajouter une tâche" subtitle="Associez la tâche à un projet et un responsable." onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Intitulé</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Ex : Préparer la validation des accès"
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Description</label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Projet</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Responsable</label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl"
            >
              {users.filter((u) => u.active).map((u) => (
                <option key={u.id} value={u.id}>
                  {u.firstName} {u.lastName}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Statut</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full px-2.5 py-2 text-xs font-medium bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl"
            >
              <option value="in_progress">En cours</option>
              <option value="todo">À faire</option>
              <option value="upcoming">À venir</option>
              <option value="done">Terminé</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Priorité</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
              className="w-full px-2.5 py-2 text-xs font-medium bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl"
            >
              <option value="high">Haute</option>
              <option value="medium">Moyenne</option>
              <option value="low">Basse</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">Échéance</label>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full px-2.5 py-2 text-xs bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl"
            />
          </div>
        </div>
        <div className="pt-3 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="submit"
            className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            Créer la tâche
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* 4. Task Detail / Quick Update Modal (Status, Progression, Blocker) */
export const TaskDetailModal: React.FC<{
  task: Task;
  project?: Project;
  assignee?: User;
  onClose: () => void;
  onUpdateStatus: (taskId: string, status: TaskStatus) => void;
  onUpdateProgress: (taskId: string, progress: number) => void;
  onReportBlocker: (taskId: string, reason: string) => void;
  onClearBlocker: (taskId: string) => void;
}> = ({
  task,
  project,
  assignee,
  onClose,
  onUpdateStatus,
  onUpdateProgress,
  onReportBlocker,
  onClearBlocker,
}) => {
  const [progress, setProgress] = useState(task.progress);
  const [status, setStatus] = useState<TaskStatus>(task.status);
  const [blockerText, setBlockerText] = useState(task.blockerReason || '');
  const [showBlockerInput, setShowBlockerInput] = useState(false);

  useEffect(() => {
    setProgress(task.progress);
    setStatus(task.status);
  }, [task]);

  const handleSave = () => {
    if (status !== task.status) onUpdateStatus(task.id, status);
    if (progress !== task.progress) onUpdateProgress(task.id, progress);
    onClose();
  };

  return (
    <ModalShell
      title={task.title}
      subtitle={`${project?.name || 'Projet'} · Échéance ${task.dueDate}`}
      onClose={onClose}
    >
      <div className="space-y-5">
        <p className="text-[13.5px] text-[#54586A] leading-relaxed">{task.description}</p>

        {assignee && (
          <div className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F8F9FD]">
            <Avatar user={assignee} size="sm" />
            <div>
              <p className="text-xs font-semibold text-[#14151F]">
                {assignee.firstName} {assignee.lastName}
              </p>
              <p className="text-[11px] text-[#8A8FA3]">{assignee.jobTitle}</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
              Mettre à jour le statut
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as TaskStatus)}
              className="w-full px-3 py-2.5 text-sm font-medium bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
            >
              <option value="todo">À faire</option>
              <option value="in_progress">En cours</option>
              <option value="upcoming">À venir</option>
              <option value="blocked">Bloqué</option>
              <option value="done">Terminé</option>
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-[#54586A] mb-1.5">
              <span>Renseigner la progression</span>
              <span className="text-[#6D6AF4] tabular-nums">{progress}%</span>
            </div>
            <div className="pt-2">
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={progress}
                onChange={(e) => setProgress(Number(e.target.value))}
                className="w-full accent-[#6D6AF4] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Blocker section */}
        {task.status === 'blocked' && task.blockerReason ? (
          <div className="p-3.5 rounded-xl bg-[#FFF5F5] border border-[#FAD4D8] space-y-2">
            <div className="flex items-start gap-2 text-xs text-[#B91C1C]">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>
                <strong>Blocage actif :</strong> {task.blockerReason}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                onClearBlocker(task.id);
                onClose();
              }}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              Marquer le blocage comme résolu
            </button>
          </div>
        ) : showBlockerInput ? (
          <div className="p-3.5 rounded-xl bg-[#FFF7F7] border border-[#FAD4D8] space-y-2.5">
            <label className="block text-xs font-semibold text-[#BE123C]">
              Motif du blocage
            </label>
            <textarea
              rows={2}
              value={blockerText}
              onChange={(e) => setBlockerText(e.target.value)}
              placeholder="Décrivez précisément ce qui bloque l’avancement..."
              className="w-full px-3 py-2 text-xs bg-white border border-[#F5C2C7] rounded-lg focus:outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBlockerInput(false)}
                className="px-3 py-1.5 text-xs text-[#6B7280] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!blockerText.trim()) return;
                  onReportBlocker(task.id, blockerText.trim());
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
              >
                Confirmer le blocage
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowBlockerInput(true)}
            className="text-xs font-semibold text-[#BE123C] hover:underline inline-flex items-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Signaler un blocage sur cette tâche
          </button>
        )}

        <div className="pt-2 flex justify-end gap-2 border-t border-[#F0F1F7]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
          >
            Fermer
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            Enregistrer les changements
          </button>
        </div>
      </div>
    </ModalShell>
  );
};

const OTHER_BLOCKER_VALUE = '__other__';
const CUSTOM_OPTION_PREFIX = 'custom::';

/* 5. Standalone Report Blocker Modal */
export const ReportBlockerModal: React.FC<{
  tasks: Task[];
  customOptions?: BlockerOption[];
  excludedTaskIds?: string[];
  allowOtherOption?: boolean;
  initialTask?: Task | null;
  onClose: () => void;
  onSubmit: (taskId: string, reason: string) => void;
  onSubmitCustom?: (subjectLabel: string, reason: string) => void;
}> = ({
  tasks,
  customOptions = [],
  excludedTaskIds = [],
  allowOtherOption = true,
  initialTask,
  onClose,
  onSubmit,
  onSubmitCustom,
}) => {
  const selectableTasks = tasks.filter(
    (t) => t.status !== 'done' && (!excludedTaskIds.includes(t.id) || t.id === initialTask?.id)
  );
  const activeCustomOptions = customOptions.filter((o) => o.active);

  const defaultValue =
    initialTask?.id ||
    selectableTasks[0]?.id ||
    (activeCustomOptions[0] ? `${CUSTOM_OPTION_PREFIX}${activeCustomOptions[0].id}` : '') ||
    (allowOtherOption ? OTHER_BLOCKER_VALUE : '');

  const [selectedValue, setSelectedValue] = useState(defaultValue);
  const [otherSubject, setOtherSubject] = useState('');
  const [reason, setReason] = useState('');

  const isOtherSelected = selectedValue === OTHER_BLOCKER_VALUE;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedValue || !reason.trim()) return;

    if (isOtherSelected) {
      if (!otherSubject.trim()) return;
      onSubmitCustom?.(otherSubject.trim(), reason.trim());
      onClose();
      return;
    }

    if (selectedValue.startsWith(CUSTOM_OPTION_PREFIX)) {
      const optId = selectedValue.slice(CUSTOM_OPTION_PREFIX.length);
      const opt = activeCustomOptions.find((o) => o.id === optId);
      if (!opt) return;
      onSubmitCustom?.(opt.label, reason.trim());
      onClose();
      return;
    }

    onSubmit(selectedValue, reason.trim());
    onClose();
  };

  return (
    <ModalShell
      title="Signaler un blocage"
      subtitle="Sélectionnez la tâche concernée (ou « Autre ») afin d’alerter immédiatement l’équipe."
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
            Tâche concernée
          </label>
          <select
            value={selectedValue}
            onChange={(e) => setSelectedValue(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4]"
          >
            {selectableTasks.length > 0 && (
              <optgroup label="Tâches de projets">
                {selectableTasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </optgroup>
            )}
            {activeCustomOptions.length > 0 && (
              <optgroup label="Sujets paramétrés">
                {activeCustomOptions.map((opt) => (
                  <option key={opt.id} value={`${CUSTOM_OPTION_PREFIX}${opt.id}`}>
                    {opt.label}
                  </option>
                ))}
              </optgroup>
            )}
            {allowOtherOption && <option value={OTHER_BLOCKER_VALUE}>Autre</option>}
          </select>
        </div>

        {isOtherSelected && (
          <div>
            <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
              Précisez la tâche concernée
            </label>
            <input
              type="text"
              required
              autoFocus
              value={otherSubject}
              onChange={(e) => setOtherSubject(e.target.value)}
              placeholder="Ex : Accès environnement, dépendance externe..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] focus:bg-white"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-[#54586A] mb-1.5">
            Description du blocage
          </label>
          <textarea
            rows={3}
            required
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="Expliquez la dépendance ou l’obstacle rencontré..."
            className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FD] border border-[#E6E8F2] rounded-xl focus:outline-none focus:border-[#6D6AF4] resize-none"
          />
        </div>
        <div className="pt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={!selectedValue}
            className="bg-[#DC2626] hover:bg-[#B91C1C] disabled:opacity-50 text-white px-5 py-2.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            Signaler le blocage
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

/* 6. Manage Project Members Modal (PROJET_MEMBRE) */
export const ProjectMembersModal: React.FC<{
  project: Project;
  users: User[];
  onClose: () => void;
  onSaveMembers: (projectId: string, members: ProjectMember[]) => void;
}> = ({ project, users, onClose, onSaveMembers }) => {
  const [members, setMembers] = useState<ProjectMember[]>(project.members);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [roleInProject, setRoleInProject] = useState('Collaborateur');

  const availableUsers = users.filter(
    (u) => u.active && !members.some((m) => m.userId === u.id)
  );

  const handleAdd = () => {
    const targetId = selectedUserId || availableUsers[0]?.id;
    if (!targetId) return;
    setMembers((prev) => [
      ...prev,
      {
        userId: targetId,
        roleInProject: roleInProject.trim() || 'Collaborateur',
        assignedAt: '2026-12-07',
      },
    ]);
    setSelectedUserId('');
    setRoleInProject('Collaborateur');
  };

  const handleRemove = (userId: string) => {
    setMembers((prev) => prev.filter((m) => m.userId !== userId));
  };

  return (
    <ModalShell
      title={`Affecter les membres — ${project.name}`}
      subtitle="Gérez les utilisateurs autorisés à consulter et contribuer à ce projet."
      onClose={onClose}
    >
      <div className="space-y-5">
        {availableUsers.length > 0 && (
          <div className="p-3.5 rounded-2xl bg-[#F8F9FD] border border-[#ECEEF6] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={selectedUserId || availableUsers[0]?.id}
                onChange={(e) => setSelectedUserId(e.target.value)}
                className="px-3 py-2 text-xs font-medium bg-white border border-[#E5E7F2] rounded-xl"
              >
                {availableUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.firstName} {u.lastName}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={roleInProject}
                onChange={(e) => setRoleInProject(e.target.value)}
                placeholder="Rôle sur le projet"
                className="px-3 py-2 text-xs bg-white border border-[#E5E7F2] rounded-xl"
              />
            </div>
            <button
              type="button"
              onClick={handleAdd}
              className="w-full py-2 rounded-xl bg-[#EEF0FF] hover:bg-[#E2E4FD] text-[#5B58E6] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Ajouter au projet
            </button>
          </div>
        )}

        <div className="space-y-2">
          {members.map((m) => {
            const u = users.find((x) => x.id === m.userId);
            if (!u) return null;
            return (
              <div
                key={m.userId}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl border border-[#F0F1F7]"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar user={u} size="sm" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#14151F] truncate">
                      {u.firstName} {u.lastName}
                    </p>
                    <p className="text-[11px] text-[#8A8FA3] truncate">{m.roleInProject}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(m.userId)}
                  aria-label="Retirer ce membre"
                  className="p-1.5 rounded-lg text-[#8A8FA3] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="pt-2 flex justify-end gap-2 border-t border-[#F0F1F7]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-[#6B7280] hover:bg-[#F4F5FA] cursor-pointer"
          >
            Annuler
          </button>
          <button
            type="button"
            onClick={() => {
              onSaveMembers(project.id, members);
              onClose();
            }}
            className="klara-primary-gradient text-white px-5 py-2.5 rounded-full text-xs font-semibold cursor-pointer"
          >
            Enregistrer l’équipe
          </button>
        </div>
      </div>
    </ModalShell>
  );
};
