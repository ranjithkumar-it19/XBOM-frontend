import { useEffect, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { api } from '../services/api';
import { Plus, X, CheckSquare } from 'lucide-react';

export default function Remediation() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    title: '',
    finding_type: 'vulnerability',
    priority: 'High',
    assignee: 'SecOps Team',
    due_date: '2026-12-31',
  });

  const load = () => {
    setLoading(true);
    api.remediation().then(setTasks).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleStatusChange = async (taskId: string, status: string) => {
    await api.updateRemediation(taskId, { status });
    setTasks((prev) => prev.map((t) => (t.task_id === taskId ? { ...t, status } : t)));
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await api.createRemediation(form);
    setModalOpen(false);
    setForm({ title: '', finding_type: 'vulnerability', priority: 'High', assignee: 'SecOps Team', due_date: '2026-12-31' });
    load();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-48">
        <div className="animate-spin rounded-full h-7 w-7 border-b-2 border-blue-600" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Compact Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <CheckSquare className="w-5 h-5 text-blue-600" />
            <h1 className="text-xl font-bold text-gray-900">Remediation Tasks</h1>
            <span className="text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-full">
              {tasks.length}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-0.5">
            Track and manage vulnerability patches, certificate renewals, and PQC migration activities.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg px-3.5 py-2 text-xs font-semibold shadow-sm transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> New Task
        </button>
      </div>

      {/* Aligned Compact Table */}
      <div className="xbom-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="bg-gray-50/90 border-b border-gray-200/80 text-left text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                <th className="px-3 py-2.5 whitespace-nowrap">Task</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Title</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Type</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Priority</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Assignee</th>
                <th className="px-3 py-2.5 whitespace-nowrap w-28">Status</th>
                <th className="px-3 py-2.5 whitespace-nowrap">Due</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {tasks.map((t: any) => (
                <tr key={t.task_id} className="hover:bg-blue-50/35 transition-colors">
                  <td className="px-3 py-2 font-mono text-[11px] font-medium text-blue-600 whitespace-nowrap">
                    {t.task_id}
                  </td>
                  <td className="px-3 py-2 font-semibold text-gray-900 whitespace-nowrap max-w-[340px] truncate" title={t.title}>
                    {t.title}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span className="bg-purple-50 text-purple-700 border border-purple-200/80 text-[11px] font-medium px-1.5 py-0.5 rounded">
                      {t.finding_type}
                    </span>
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        t.priority === 'Critical' || t.priority === 'High'
                          ? 'bg-red-50 text-red-700 border border-red-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {t.priority}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-gray-700 whitespace-nowrap max-w-[160px] truncate" title={t.assignee}>
                    {t.assignee}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap w-28">
                    <select
                      value={t.status}
                      onChange={(e) => handleStatusChange(t.task_id, e.target.value)}
                      className="w-26 border border-gray-200 rounded-md px-1.5 py-0.5 text-[11px] bg-white text-gray-800 focus:outline-none focus:ring-1 focus:ring-blue-500/30 focus:border-blue-500 truncate"
                    >
                      <option value="Open">Open</option>
                      <option value="In progress">In progress</option>
                      <option value="Planned">Planned</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </td>
                  <td className="px-3 py-2 text-gray-600 font-mono text-[11px] whitespace-nowrap">
                    {t.due_date}
                  </td>
                </tr>
              ))}
              {tasks.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-xs text-gray-400">
                    No remediation tasks found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && createPortal(
        <div className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 animate-modal-pop max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
              <h2 className="text-base font-bold text-gray-900">Create Remediation Task</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Task Title</label>
                <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Upgrade TLS cipher suite" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                  <select value={form.finding_type} onChange={(e) => setForm({ ...form, finding_type: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs">
                    <option value="vulnerability">vulnerability</option>
                    <option value="certificate">certificate</option>
                    <option value="crypto_migration">crypto_migration</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Priority</label>
                  <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs">
                    <option>Critical</option><option>High</option><option>Medium</option><option>Low</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Assignee</label>
                  <input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Due Date</label>
                  <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-xs" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border border-gray-200 rounded-lg text-xs font-medium hover:bg-gray-50">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700">Create Task</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
