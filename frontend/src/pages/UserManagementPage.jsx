import { useEffect, useState } from "react";
import PageHeader from "../components/common/PageHeader";
import { apiGet, apiPost, apiDelete } from "../api/client";
import { useAuth } from "../context/AuthContext";

function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedTerm, setDebouncedTerm] = useState("");
  const { user: currentUser, logout } = useAuth();

  // Debouncing logic
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedTerm(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchUsers(debouncedTerm);
  }, [debouncedTerm]);

  const fetchUsers = async (query = "") => {
    try {
      setLoading(true);
      const data = await apiGet('/users', { query });
      setUsers(data);
    } catch (err) {
      setError("Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    try {
      await apiPost(`/users/${selectedUser.USER_ID}/password`, { newPassword });
      alert("Password updated successfully!");
      if (currentUser && currentUser.username === selectedUser.USERNAME) {
        logout();
        window.location.href = "/login";
        return;
      }
      setSelectedUser(null);
      setNewPassword("");
    } catch (err) {
      alert("Failed to update password");
    }
  };

  const handleDeleteUser = async (user) => {
    const confirmMessage = `Are you absolutely sure you want to delete account "${user.USERNAME}"?\n\nWARNING: This will permanently delete the user, their author profile, all affiliations, and ALL PUBLICATIONS associated with this account. This action cannot be undone.`;
    
    if (window.confirm(confirmMessage)) {
      try {
        await apiDelete(`/users/${user.USER_ID}`);
        alert("Account and all associated data deleted successfully.");
        if (selectedUser && selectedUser.USER_ID === user.USER_ID) {
          setSelectedUser(null);
        }
        if (currentUser && currentUser.username === user.USERNAME) {
          logout();
          window.location.href = "/login";
          return;
        }
        fetchUsers(debouncedTerm);
      } catch (err) {
        alert("Failed to delete user: " + err.message);
      }
    }
  };

  return (
    <div className="page-stack">
      <PageHeader 
        title="Admin User Management" 
        description="View all registered accounts, manage security credentials, or remove accounts with cascading data cleanup." 
      />

      <div className="panel" style={{ marginBottom: '1.5rem', background: 'rgba(255, 255, 255, 0.5)', padding: '1rem' }}>
        <div style={{ position: 'relative', maxWidth: '400px' }}>
          <svg 
            style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', width: '18px', height: '18px', color: '#94a3b8' }}
            xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input 
            type="text"
            placeholder="Search users by username..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ 
              paddingLeft: '40px', 
              borderRadius: '12px', 
              border: '1.5px solid #e2e8f0', 
              width: '100%',
              fontSize: '0.95rem'
            }}
          />
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}
      
      {selectedUser && (
        <div className="panel animate-in" style={{ marginBottom: '2rem', borderLeft: '4px solid var(--primary)', background: 'rgba(255, 255, 255, 0.8)' }}>
          <h3 style={{ marginBottom: '1.2rem', color: 'var(--primary-hover)' }}>Security: Reset Password for {selectedUser.USERNAME}</h3>
          <form onSubmit={handlePasswordChange} style={{ display: 'flex', gap: '1rem', alignItems: 'end' }}>
            <div style={{ flex: 1 }}>
              <label className="detail-label" style={{ display: 'block', marginBottom: '0.4rem' }}>New Secure Password</label>
              <input 
                required 
                type="password" 
                value={newPassword} 
                onChange={(e)=>setNewPassword(e.target.value)} 
                placeholder="Enter new complex password..."
                style={{ background: '#fff' }}
              />
            </div>
            <button type="submit" className="button primary">
              Update Password
            </button>
            <button type="button" onClick={() => setSelectedUser(null)} className="button secondary">
              Cancel
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center p-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      ) : (
        <div className="overflow-hidden bg-white/40 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Username</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Role</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Author Link</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Joined On</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Management</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100/50">
              {users.map((u) => (
                <tr key={u.USER_ID} className="hover:bg-white/60 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap font-semibold text-gray-800">{u.USERNAME}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-bold rounded-full ${u.ROLE === 'ADMIN' ? 'bg-purple-100 text-purple-700 border border-purple-200' : 'bg-emerald-100 text-emerald-700 border border-emerald-200'}`}>
                      {u.ROLE}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {u.AUTHOR_ID ? (
                      <span className="text-indigo-600 font-medium">ID: {u.AUTHOR_ID}</span>
                    ) : (
                      <span className="text-gray-400 italic text-xs">No Profile</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(u.CREATED_AT).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'flex-start' }}>
                      <button 
                        onClick={() => setSelectedUser(u)} 
                        className="btn-action reset"
                        title="Reset Account Password"
                      >
                        Reset Password
                      </button>
                      {u.ROLE !== 'ADMIN' && (
                        <button 
                          onClick={() => handleDeleteUser(u)} 
                          className="btn-action delete"
                          title="Permanently Delete Account"
                        >
                          <svg viewBox="0 0 24 24">
                            <path d="M5 7h14m-2 0v11a2 2 0 01-2 2H9a2 2 0 01-2-2V7m3 0V5a1 1 0 011-1h2a1 1 0 011 1v2" />
                          </svg>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="p-12 text-center text-gray-500 italic">No users found in the system.</div>
          )}
        </div>
      )}
    </div>
  );
}

export default UserManagementPage;
