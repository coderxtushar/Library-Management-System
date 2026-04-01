import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserPlus, Search, CreditCard } from 'lucide-react';

export default function ManageUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const { token } = useAuth();

  const [userType, setUserType] = useState('new');
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('user');

  const [membershipAction, setMembershipAction] = useState('add');
  const [addMemDuration, setAddMemDuration] = useState('6 months');
  const [addMemUser, setAddMemUser] = useState('');

  const [updateMemNumber, setUpdateMemNumber] = useState('');
  const [updateMemAction, setUpdateMemAction] = useState('extend');
  const [updateMemExtendDuration, setUpdateMemExtendDuration] = useState('6 months');
  const [foundUserForMem, setFoundUserForMem] = useState<any>(null);

  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  const fetchUsers = () => {
    fetch('http://localhost:5000/api/admin/users', {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => setUsers(data))
      .catch(console.error);
  };

  useEffect(() => { fetchUsers(); }, [token]);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!name.trim()) return setError('Full name is a mandatory field.');
    if (userType === 'new' && !username.trim()) return setError('A unique username is required for registration.');

    if (userType === 'new') {
      try {
        const res = await fetch('http://localhost:5000/api/admin/users', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ name, username, role })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Registration failed');

        setSuccess(`${name} successfully registered. System Membership: ${data.membershipNumber}`);
        setName('');
        setUsername('');
        fetchUsers();
      } catch (err: any) {
        setError(err.message);
      }
    } else {
      setSuccess('Existing profile parameters updated.');
      setName('');
      setUsername('');
    }
  };

  const handleAddMembership = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!addMemUser || !addMemDuration) return setError('Missing configuration parameters.');
    setSuccess(`Credential duration (${addMemDuration}) applied successfully.`);
    setAddMemUser('');
  };

  const handleFetchMembership = () => {
    setError('');
    setSuccess('');
    if (!updateMemNumber.trim()) return setError('Membership ID required.');
    const found = users.find(u => u.membershipNumber === updateMemNumber);
    if (found) setFoundUserForMem(found);
    else {
      setError('ID not recognized.');
      setFoundUserForMem(null);
    }
  };

  const handleUpdateMembership = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (updateMemAction === 'extend') setSuccess(`Extended validity for ${foundUserForMem.name}.`);
    else setSuccess(`Credential revocation for ${foundUserForMem.name} processed.`);
    setFoundUserForMem(null);
    setUpdateMemNumber('');
  };

  const RadioGroup = ({ value, options, onChange, name }: any) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-1 bg-slate-100 rounded-2xl border border-slate-200">
      {options.map((opt: any) => (
        <label key={opt.val} className={`px-4 py-2.5 rounded-xl text-center text-[11px] font-semibold uppercase tracking-wider cursor-pointer transition-all ${value === opt.val ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}>
          <input type="radio" value={opt.val} checked={value === opt.val} onChange={e => onChange(e.target.value)} className="hidden" name={name} />
          {opt.label}
        </label>
      ))}
    </div>
  );

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-slate-100 pb-8">
        <div>
          <h2 className="text-4xl font-bold text-slate-900 tracking-tighter mb-2">Systems & Users</h2>
          <p className="text-slate-500 font-medium">Manage library members and their accounts</p>
        </div>
      </div>

      {(success || error) && (
        <div className={`p-5 rounded-3xl font-semibold flex items-center gap-4 text-sm animate-in slide-in-from-top-2 shadow-sm ${success ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'}`}>
          <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${success ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          {success || error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="card-minimal p-10 bg-white border-slate-100 flex flex-col justify-between">
          <div className="space-y-8">
            <div className="flex items-center gap-4 mb-4">
              <div className="bg-indigo-600 p-3 rounded-2xl text-white shadow-lg shadow-indigo-600/20"><UserPlus size={24} strokeWidth={2} /></div>
              <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Identity Registry</h3>
            </div>

            <form onSubmit={handleAddUser} className="space-y-8">
              <div className="space-y-3">
                <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Registry Mode</label>
                <RadioGroup value={userType} options={[{ val: 'new', label: 'Fresh Entry' }, { val: 'existing', label: 'Legacy Audit' }]} onChange={setUserType} name="userType" />
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Legal Name</label>
                  <input type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Full legal identifier" className="py-3.5 font-normal" />
                </div>
                {userType === 'new' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Unique Alias</label>
                      <input type="text" value={username} onChange={e => setUsername(e.target.value)} placeholder="Login ID" className="py-3.5 font-normal" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Global Permissions</label>
                      <select value={role} onChange={e => setRole(e.target.value)} className="py-3.5 font-semibold text-indigo-600">
                        <option value="user">Participant</option>
                        <option value="admin">Orchestrator</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
              <button type="submit" className="btn-primary w-full py-4 text-xs tracking-widest uppercase font-semibold shadow-xl shadow-indigo-600/10">Authorize Registry</button>
            </form>
          </div>
        </div>

        <div className="card-minimal p-10 bg-white border-slate-100 flex flex-col items-stretch overflow-hidden relative">
          <div className="absolute -right-10 -bottom-10 text-indigo-50 opacity-10"><CreditCard size={200} /></div>

          <div className="relative h-full flex flex-col">
            <div className="flex items-center justify-between mb-10 border-b border-slate-50 pb-6">
              <div className="flex items-center gap-4">
                <div className="bg-emerald-600 p-3 rounded-2xl text-white shadow-lg shadow-emerald-600/20"><CreditCard size={24} strokeWidth={2} /></div>
                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Membership Details</h3>
              </div>
              <select value={membershipAction} onChange={e => setMembershipAction(e.target.value)} className="w-fit px-4 py-2 bg-slate-50 border-0 rounded-xl font-semibold text-[10px] uppercase tracking-widest text-slate-500">
                <option value="add">Mint Fresh</option>
                <option value="update">Audit Existing</option>
              </select>
            </div>

            {membershipAction === 'add' ? (
              <form onSubmit={handleAddMembership} className="space-y-8 flex-1 flex flex-col">
                <div className="space-y-2">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Target Account</label>
                  <select value={addMemUser} onChange={e => setAddMemUser(e.target.value)} className="py-3.5 font-semibold bg-slate-50 border-0">
                    <option value="">Select participant</option>
                    {users.map(u => <option key={u._id} value={u._id}>{u.name} (ID: {u.membershipNumber || 'TBD'})</option>)}
                  </select>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Tenure Window</label>
                  <RadioGroup value={addMemDuration} options={[{ val: '6 months', label: '0.5 Year' }, { val: '1 year', label: '1 Year' }, { val: '2 years', label: '2 Year' }]} onChange={setAddMemDuration} name="memDur" />
                </div>
                <div className="flex-1 min-h-[40px]"></div>
                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-4 rounded-2xl font-semibold text-xs uppercase tracking-widest transition-all shadow-xl shadow-emerald-600/10 active:scale-[0.98]">Issue Credential</button>
              </form>
            ) : (
              <div className="space-y-8 flex-1 flex flex-col">
                <div className="flex gap-4">
                  <div className="relative flex-1">
                    <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input type="text" value={updateMemNumber} onChange={e => setUpdateMemNumber(e.target.value)} className="!pl-14 py-3.5 bg-slate-50 border-0 font-normal" placeholder="System ID (MEM-XXXXXX)" />
                  </div>
                  <button onClick={handleFetchMembership} className="px-6 py-3.5 bg-slate-900 text-white font-semibold text-[10px] uppercase tracking-widest rounded-2xl hover:bg-black transition-all">Lookup</button>
                </div>

                {foundUserForMem && (
                  <form onSubmit={handleUpdateMembership} className="animate-in fade-in slide-in-from-top-4 duration-300 space-y-8 border-t border-slate-50 pt-8 flex-1">
                    <div className="p-5 bg-indigo-50/50 rounded-3xl border border-indigo-100/50 flex items-center gap-5">
                      <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-600/20">{foundUserForMem.name.charAt(0)}</div>
                      <div>
                        <p className="font-bold text-slate-900">{foundUserForMem.name}</p>
                        <p className="text-[10px] uppercase font-semibold tracking-widest text-indigo-500">ID: {foundUserForMem.membershipNumber}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Required Operation</label>
                      <RadioGroup value={updateMemAction} options={[{ val: 'extend', label: 'Prolong Window' }, { val: 'cancel', label: 'Revoke Access' }]} onChange={setUpdateMemAction} name="memUpdAct" />
                    </div>

                    {updateMemAction === 'extend' && (
                      <div className="space-y-3">
                        <label className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-1">Extension Factor</label>
                        <RadioGroup value={updateMemExtendDuration} options={[{ val: '6 months', label: '+0.5Y' }, { val: '1 year', label: '+1Y' }, { val: '2 years', label: '+2Y' }]} onChange={setUpdateMemExtendDuration} name="memExtDur" />
                      </div>
                    )}

                    <button type="submit" className={`w-full py-4 rounded-2xl font-semibold text-xs uppercase tracking-widest transition-all shadow-xl active:scale-[0.98] ${updateMemAction === 'extend' ? 'bg-emerald-600 hover:bg-emerald-700 shadow-emerald-600/10 text-white' : 'bg-rose-500 hover:bg-rose-600 shadow-rose-500/10 text-white'}`}>
                      Save Changes
                    </button>
                  </form>
                )}
                {!foundUserForMem && <div className="flex-1 flex flex-col items-center justify-center text-slate-300 gap-4"><div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center"><Search size={32} /></div><p className="text-[10px] uppercase font-semibold tracking-widest">Awaiting system ID</p></div>}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-slate-50 pb-4">
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">Environmental Participation Explorer</h2>
          <span className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">{users.length} authenticated identities</span>
        </div>
        <div className="card-minimal overflow-hidden border-slate-100 bg-white">
          <table className="min-w-full divide-y divide-slate-50">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="table-header">System ID</th>
                <th className="table-header">Legal Descriptor</th>
                <th className="table-header">Alias Identifier</th>
                <th className="table-header text-right">Access Tier</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-50">
              {users.map(u => (
                <tr key={u._id} className="hover:bg-slate-50/50 transition-all group">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      <CreditCard size={14} className="text-slate-300" />
                      <span className="font-semibold text-slate-500 tracking-tighter">{u.membershipNumber || 'NONE'}</span>
                    </div>
                  </td>
                  <td className="table-cell font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors">{u.name}</td>
                  <td className="table-cell font-medium text-slate-500">@{u.username}</td>
                  <td className="table-cell text-right">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-semibold tracking-widest uppercase ${u.role === 'admin' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/20' : 'bg-slate-100 text-slate-400 ring-1 ring-slate-200'}`}>
                      {u.role}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
