import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUserShield, FaPlus, FaTrash, FaKey, FaBolt, FaUser, FaTachometerAlt, FaSearch, FaCloudUploadAlt, FaFileAlt, FaChartBar, FaInfoCircle, FaBars, FaSun, FaMoon } from "react-icons/fa";
import "./UserManagementPage.css";
import "./SidebarCollapse.css";
import NotificationBell from "../components/NotificationBell";

export default function UserManagementPage({ theme, setTheme }) {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("voltguard_user") || "{}");
  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('voltguard_theme', newTheme);
  };

  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ username: '', password: '', role: 'Field Officer', name: '' });
  const [message, setMessage] = useState({ text: '', type: '' });

  // Load Users
  const fetchUsers = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/users");
      const data = await res.json();
      if (data.status === "success") setUsers(data.users);
    } catch (err) {
      console.error("Failed to load users", err);
    }
  };

  useEffect(() => {
    if (currentUser.role !== "Admin") {
      navigate("/dashboard");
      return;
    }
    fetchUsers();
  }, [currentUser, navigate]);

  // Handle Add User
  const handleAddUser = async (e) => {
    e.preventDefault();
    if (!form.username || !form.password || !form.name) return;
    
    try {
      const res = await fetch("http://localhost:5000/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      const data = await res.json();
      if (data.status === "success") {
        setMessage({ text: "User added successfully!", type: 'success' });
        setForm({ username: '', password: '', role: 'Field Officer', name: '' });
        fetchUsers();
      } else {
        setMessage({ text: data.error, type: 'error' });
      }
    } catch (err) {
      setMessage({ text: "Server error", type: 'error' });
    }
    setTimeout(() => setMessage({text:'', type:''}), 3000);
  };

  // Handle Delete User
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await fetch(`http://localhost:5000/api/users?id=${id}`, { method: "DELETE" });
      fetchUsers();
    } catch (err) {
      console.error(err);
    }
  };

  // Quick Password Change
  const handleChangePassword = async (id) => {
    const newPass = window.prompt("Enter new password for this user:");
    if (!newPass) return;
    try {
      await fetch("http://localhost:5000/api/users/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: id, new_password: newPass })
      });
      alert("Password updated");
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <>
      <div className="topbar">
          <div>
            <div className="page-title"><FaUserShield /> User Management</div>
            <div className="page-sub">Admin control panel for adding and managing access</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
            <button className="btn-primary" onClick={() => navigate('/dashboard')}>Back to Dashboard</button>
            <NotificationBell />
            <button className="theme-toggle-btn" onClick={toggleTheme} title="Toggle Theme">
              {theme === 'light' ? <FaMoon /> : <FaSun />}
            </button>
          </div>
        </div>

        <div className="content">
          {message.text && (
            <div className={`alert-msg ${message.type === 'success' ? 'alert-success' : 'alert-error'}`}>
              {message.text}
            </div>
          )}

          <div className="card">
            <div className="card-title"><FaPlus /> Add New Officer</div>
            <form onSubmit={handleAddUser} className="two-col-form">
              <div className="input-grp">
                <label>Full Name</label>
                <input type="text" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required/>
              </div>
              <div className="input-grp">
                <label>Username</label>
                <input type="text" value={form.username} onChange={e => setForm({...form, username: e.target.value})} required/>
              </div>
              <div className="input-grp">
                <label>Password</label>
                <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} required/>
              </div>
              <div className="input-grp">
                <label>Role</label>
                <select value={form.role} onChange={e => setForm({...form, role: e.target.value})}>
                  <option value="Field Officer">Field Officer</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
              <button type="submit" className="btn-primary" style={{ gridColumn: '1 / -1', maxWidth: '200px' }}>Create User</button>
            </form>
          </div>

          <div className="card">
            <div className="card-title">👥 Active Users</div>
            <table className="users-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Username</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>#{u.id}</td>
                    <td><strong>{u.name}</strong></td>
                    <td>{u.username}</td>
                    <td>
                      <span className={`role-tag ${u.role === 'Admin' ? 'admin' : 'officer'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      {u.id !== currentUser.id && (
                        <>
                          <button className="btn-warning" onClick={() => handleChangePassword(u.id)}><FaKey /> Password</button>
                          <button className="btn-danger" onClick={() => handleDeleteUser(u.id)}><FaTrash /> Delete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
    </>
  );
}
