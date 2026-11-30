import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useApp } from '../../contexts/AppContext';
import { Settings, ScrollText, Users, BookOpen, LogOut, Plus } from 'lucide-react';

export default function Admin() {
  const { user, logout } = useApp();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'logs' | 'users' | 'algos' | 'policies' | 'settings'>('logs');
  const [logs, setLogs] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [algos, setAlgos] = useState<any[]>([]);
  const [newUser, setNewUser] = useState({ email: '', full_name: '', password: '', role: 'analyst' });
  const [userMsg, setUserMsg] = useState('');

  useEffect(() => {
    api.auditLogs().then(setLogs).catch(console.error);
    api.users().then(setUsers).catch(console.error);
    api.cbomAlgorithms().then(setAlgos).catch(console.error);
  }, []);

  const handleAddUser = async (e: FormEvent) => {
    e.preventDefault();
    setUserMsg('');
    try {
      await api.createUser(newUser);
      setNewUser({ email: '', full_name: '', password: '', role: 'analyst' });
      const list = await api.users();
      setUsers(list);
      setUserMsg('User created successfully.');
    } catch (err: any) {
      setUserMsg(err?.message || 'Failed to create user');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Administration</h1>
        <p className="text-sm text-gray-500 mt-0.5">Platform configuration, user management, risk policies, and audit logs.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 mb-6">
        <button
          type="button"
          onClick={() => setTab('logs')}
          className={`bg-white rounded-xl border p-4 shadow-sm text-left hover:shadow-md ${tab === 'logs' ? 'border-blue-600 ring-2 ring-blue-500/20' : ''}`}
        >
          <ScrollText className="w-6 h-6 text-indigo-600 mb-2" />
          <div className="font-semibold text-sm">Audit Logs</div>
        </button>
        <button
          type="button"
          onClick={() => setTab('users')}
          className={`bg-white rounded-xl border p-4 shadow-sm text-left hover:shadow-md ${tab === 'users' ? 'border-blue-600 ring-2 ring-blue-500/20' : ''}`}
        >
          <Users className="w-6 h-6 text-blue-600 mb-2" />
          <div className="font-semibold text-sm">Users & Roles</div>
        </button>
        <button
          type="button"
          onClick={() => setTab('algos')}
          className={`bg-white rounded-xl border p-4 shadow-sm text-left hover:shadow-md ${tab === 'algos' ? 'border-blue-600 ring-2 ring-blue-500/20' : ''}`}
        >
          <BookOpen className="w-6 h-6 text-green-600 mb-2" />
          <div className="font-semibold text-sm">Algorithm Reference</div>
        </button>
        <button
          type="button"
          onClick={() => setTab('policies')}
          className={`bg-white rounded-xl border p-4 shadow-sm text-left hover:shadow-md ${tab === 'policies' ? 'border-blue-600 ring-2 ring-blue-500/20' : ''}`}
        >
          <ScrollText className="w-6 h-6 text-amber-600 mb-2" />
          <div className="font-semibold text-sm">Risk Policies</div>
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`bg-white rounded-xl border p-4 shadow-sm text-left hover:shadow-md ${tab === 'settings' ? 'border-blue-600 ring-2 ring-blue-500/20' : ''}`}
        >
          <Settings className="w-6 h-6 text-gray-600 mb-2" />
          <div className="font-semibold text-sm">Settings</div>
        </button>
      </div>

      {tab === 'logs' && (
        <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b"><h2 className="text-sm font-semibold">Recent Audit Logs</h2></div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <th className="px-4 py-3">Timestamp</th><th className="px-4 py-3">User</th><th className="px-4 py-3">Action</th><th className="px-4 py-3">Resource</th><th className="px-4 py-3">IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {logs.map((l: any) => (
                <tr key={l.id} className="hover:bg-blue-50/30">
                  <td className="px-4 py-3 text-xs text-gray-500">{l.timestamp}</td>
                  <td className="px-4 py-3 text-xs">{l.user_email}</td>
                  <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 text-[11px] px-2 py-0.5 rounded">{l.action}</span></td>
                  <td className="px-4 py-3 text-xs font-mono">{l.resource_type}/{l.resource_id}</td>
                  <td className="px-4 py-3 text-xs text-gray-500">{l.ip_address}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-xl border shadow-sm overflow-x-auto">
            <div className="px-4 py-3 border-b"><h2 className="text-sm font-semibold">Platform Users</h2></div>
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                  <th className="px-4 py-3">Name</th><th className="px-4 py-3">Email</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {users.map((u: any) => (
                  <tr key={u.id}>
                    <td className="px-4 py-3 font-medium">{u.full_name}</td>
                    <td className="px-4 py-3 text-xs text-gray-600">{u.email}</td>
                    <td className="px-4 py-3"><span className="bg-blue-100 text-blue-700 text-[11px] px-2 py-0.5 rounded uppercase">{u.role}</span></td>
                    <td className="px-4 py-3 text-xs text-green-600">{u.is_active ? 'Active' : 'Disabled'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-white rounded-xl border p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5"><Plus className="w-4 h-4" /> Add User</h3>
            {userMsg && <div className="mb-3 text-xs bg-blue-50 text-blue-700 p-2 rounded">{userMsg}</div>}
            <form onSubmit={handleAddUser} className="space-y-3">
              <input required placeholder="Full Name" value={newUser.full_name} onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input required type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
              <input required type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" />
              <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm">
                <option value="admin">admin</option>
                <option value="analyst">analyst</option>
                <option value="viewer">viewer</option>
              </select>
              <button type="submit" className="w-full bg-blue-600 text-white py-2 rounded-lg text-sm font-medium hover:bg-blue-700">Create User</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'algos' && (
        <div className="bg-white rounded-xl border shadow-sm overflow-x-auto">
          <div className="px-4 py-3 border-b"><h2 className="text-sm font-semibold">Cryptographic Algorithm & PQC Reference</h2></div>
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">
                <th className="px-4 py-3">Algorithm</th><th className="px-4 py-3">Type</th><th className="px-4 py-3">QV?</th><th className="px-4 py-3">Threat</th><th className="px-4 py-3">Transition</th><th className="px-4 py-3">Replacement</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {algos.map((a: any) => (
                <tr key={a.id}>
                  <td className="px-4 py-3 font-semibold">{a.algorithm}</td>
                  <td className="px-4 py-3 text-xs">{a.algorithm_type}</td>
                  <td className="px-4 py-3 text-xs">{a.quantum_vulnerable}</td>
                  <td className="px-4 py-3 text-xs text-gray-600">{a.main_threat}</td>
                  <td className="px-4 py-3 text-xs">{a.transition_status}</td>
                  <td className="px-4 py-3 text-xs text-blue-600">{a.recommended_replacement}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'policies' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl border p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3">SBOM Vulnerability Risk Policy</h3>
            <ul className="text-sm space-y-2 text-gray-700">
              <li className="flex justify-between"><span>CVSS Severity Weight</span><strong>40%</strong></li>
              <li className="flex justify-between"><span>Known Exploitation (KEV)</span><strong>25%</strong></li>
              <li className="flex justify-between"><span>Reachability</span><strong>15%</strong></li>
              <li className="flex justify-between"><span>Business Criticality</span><strong>10%</strong></li>
              <li className="flex justify-between"><span>Exposure</span><strong>10%</strong></li>
            </ul>
          </div>
          <div className="bg-white rounded-xl border p-5 shadow-sm">
            <h3 className="text-sm font-semibold mb-3">CBOM PQC Priority Policy</h3>
            <ul className="text-sm space-y-2 text-gray-700">
              <li className="flex justify-between"><span>Data Sensitivity</span><strong>25%</strong></li>
              <li className="flex justify-between"><span>Data Protection Lifetime</span><strong>25%</strong></li>
              <li className="flex justify-between"><span>Exposure</span><strong>20%</strong></li>
              <li className="flex justify-between"><span>System Criticality</span><strong>20%</strong></li>
              <li className="flex justify-between"><span>Upgrade Path Complexity</span><strong>10%</strong></li>
            </ul>
          </div>
        </div>
      )}

      {tab === 'settings' && (
        <div className="bg-white rounded-xl border p-6 shadow-sm max-w-lg space-y-4">
          <h3 className="text-base font-semibold text-gray-900">Session & Platform Settings</h3>
          <div className="text-sm text-gray-600 space-y-1">
            <div>Signed in as: <strong>{user?.full_name}</strong> ({user?.email})</div>
            <div>Role: <span className="uppercase font-semibold">{user?.role}</span></div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-red-700"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      )}
    </div>
  );
}
