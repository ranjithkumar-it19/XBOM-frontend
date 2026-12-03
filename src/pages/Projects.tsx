import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useApp, type ProjectItem } from '../contexts/AppContext';
import { FolderKanban, Plus, Trash2, X } from 'lucide-react';

export default function Projects() {
  const { selectedProjectId, setSelectedProjectId, removeProject, refreshProjects } = useApp();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const [projectToDelete, setProjectToDelete] = useState<ProjectItem | null>(null);
  const [deletingProjectId, setDeletingProjectId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState('');
  const cancelDeleteButtonRef = useRef<HTMLButtonElement>(null);
  const deleteDialogRef = useRef<HTMLDivElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement | null>(null);
  const deleteDialogWasOpenRef = useRef(false);
  const newProjectButtonRef = useRef<HTMLButtonElement>(null);
  const [form, setForm] = useState({
    id: '',
    name: '',
    description: '',
    business_owner: '',
    technical_owner: '',
    organization: 'Enterprise',
  });

  const load = () => {
    setLoading(true);
    api.projects().then(setProjects).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    if (projectToDelete) {
      deleteDialogWasOpenRef.current = true;
      cancelDeleteButtonRef.current?.focus();
    } else if (deleteDialogWasOpenRef.current) {
      const focusTarget = deleteTriggerRef.current?.isConnected
        ? deleteTriggerRef.current
        : newProjectButtonRef.current;
      focusTarget?.focus();
      deleteDialogWasOpenRef.current = false;
    }
  }, [projectToDelete]);

  useEffect(() => {
    if (projectToDelete && deletingProjectId === projectToDelete.id) {
      deleteDialogRef.current?.focus();
    }
  }, [deletingProjectId, projectToDelete]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      await api.createProject(form);
      setModalOpen(false);
      setForm({ id: '', name: '', description: '', business_owner: '', technical_owner: '', organization: 'Enterprise' });
      await refreshProjects();
      load();
    } catch (err: any) {
      setError(err?.message || 'Failed to create project');
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    const deletedProject = projectToDelete;
    setDeleteError('');
    setDeletingProjectId(deletedProject.id);
    try {
      await api.deleteProject(deletedProject.id);
      const remainingProjects = projects.filter((project) => project.id !== deletedProject.id);
      setProjects(remainingProjects);
      removeProject(deletedProject.id);
      if (selectedProjectId === deletedProject.id) {
        setSelectedProjectId(remainingProjects[0]?.id ?? '');
      }
      setProjectToDelete(null);
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setDeletingProjectId(null);
    }
  };

  const handleDeleteDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape' && deletingProjectId !== projectToDelete?.id) {
      setProjectToDelete(null);
      return;
    }
    if (event.key !== 'Tab') return;
    if (deletingProjectId === projectToDelete?.id) {
      event.preventDefault();
      return;
    }

    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')
    );
    const firstButton = buttons[0];
    const lastButton = buttons[buttons.length - 1];
    if (event.shiftKey && document.activeElement === firstButton) {
      event.preventDefault();
      lastButton?.focus();
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault();
      firstButton?.focus();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage organizational security projects and their BOM boundaries.</p>
        </div>
        <button
          ref={newProjectButtonRef}
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-1.5 bg-blue-600 text-white rounded-lg px-4 py-2 text-sm font-medium hover:bg-blue-700"
        >
          <Plus className="w-4 h-4" /> New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div role="status" className="xbom-card p-8 text-center">
          <FolderKanban className="w-8 h-8 text-gray-400 mx-auto" />
          <h2 className="mt-3 text-sm font-semibold text-gray-900">No projects yet</h2>
          <p className="mt-1 text-sm text-gray-500">Create a project to start organizing BOM discovery.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div
              key={p.id}
              onClick={() => {
                setSelectedProjectId(p.id);
                navigate('/');
              }}
              className="xbom-card xbom-card-hover p-5 cursor-pointer relative"
            >
              <button
                type="button"
                aria-label={`Delete ${p.name}`}
                title={`Delete ${p.name}`}
                onClick={(event) => {
                  event.stopPropagation();
                  setDeleteError('');
                  deleteTriggerRef.current = event.currentTarget;
                  setProjectToDelete(p);
                }}
                className="absolute right-3 top-3 p-2 rounded-lg text-gray-400 hover:text-red-600 hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <FolderKanban className="w-5 h-5 text-blue-600" />
                </div>
                <div className="min-w-0 pr-8">
                  <div className="font-semibold text-gray-900">{p.name}</div>
                  <div className="text-xs text-gray-500">{p.id}</div>
                </div>
              </div>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{p.description}</p>
              <div className="flex gap-4 text-xs text-gray-500">
                <span>Owner: {p.business_owner || 'Unassigned'}</span>
                <span>Org: {p.organization}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && createPortal(
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
          <div className="animate-modal-pop bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h2 className="text-lg font-bold text-gray-900">Create New Project</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            {error && <div className="mb-3 text-xs bg-red-50 text-red-700 p-2.5 rounded-lg">{error}</div>}
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Project ID</label>
                <input required value={form.id} onChange={(e) => setForm({ ...form, id: e.target.value })} placeholder="PRJ-003" className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Project Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Core Banking API" className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="w-full border rounded-lg px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Business Owner</label>
                  <input value={form.business_owner} onChange={(e) => setForm({ ...form, business_owner: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Organization</label>
                  <input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded-lg text-sm">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700">Create Project</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
      {projectToDelete && createPortal(
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
          <div
            ref={deleteDialogRef}
            tabIndex={-1}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            aria-describedby="delete-project-description"
            onKeyDown={handleDeleteDialogKeyDown}
            className="bg-white rounded-xl shadow-xl border border-slate-200 max-w-md w-full p-6"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 shrink-0 rounded-lg bg-red-50 flex items-center justify-center">
                <Trash2 className="w-5 h-5 text-red-600" aria-hidden="true" />
              </div>
              <div>
                <h2 id="delete-project-title" className="text-lg font-semibold text-gray-900">
                  Delete {projectToDelete.name}?
                </h2>
                <p id="delete-project-description" className="mt-2 text-sm text-gray-600">
                  This permanently deletes the project and its linked assets, BOMs, scan history,
                  findings, and related records. This action cannot be undone.
                </p>
                <p className="mt-2 text-xs text-gray-500">
                  Global reference data and audit history are retained. Legacy review records with
                  component IDs shared by multiple projects are preserved because ownership is ambiguous.
                </p>
              </div>
            </div>
            {deleteError && (
              <div role="alert" className="mt-4 text-sm bg-red-50 text-red-700 p-3 rounded-lg">
                {deleteError}
              </div>
            )}
            <div className="flex justify-end gap-2 mt-6">
              <button
                ref={cancelDeleteButtonRef}
                type="button"
                disabled={deletingProjectId === projectToDelete.id}
                onClick={() => setProjectToDelete(null)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deletingProjectId === projectToDelete.id}
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-60"
              >
                {deletingProjectId === projectToDelete.id ? 'Deleting…' : 'Delete project'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
