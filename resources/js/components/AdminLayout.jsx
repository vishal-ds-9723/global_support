import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LayoutDashboard, Users, FileText, Menu, LogOut, UserRound, UserCog, Building2, FolderKanban, FolderUp, Settings as SettingsIcon, KeyRound, ChevronDown, Mail, Shield, X } from 'lucide-react';
import { getAuthUser, setAuthUser, clearAuth, can, getTenant } from '../auth';
import { labelStyle, inputStyle, primaryBtn, secondaryBtn, errorMessage, Modal } from './ui';

const AdminLayout = ({ children }) => {
    const tenant = getTenant();
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [lastCount, setLastCount] = useState(null);
    const [authUser, setAuthUserState] = useState(getAuthUser());
    const [profileMenuOpen, setProfileMenuOpen] = useState(false);
    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [pwModalOpen, setPwModalOpen] = useState(false);
    const [pwForm, setPwForm] = useState({ current_password: '', password: '', password_confirmation: '' });
    const [pwSaving, setPwSaving] = useState(false);
    const [pwError, setPwError] = useState(null);
    const [pwSuccess, setPwSuccess] = useState('');
    const profileMenuRef = useRef(null);

    useEffect(() => {
        if (!profileMenuOpen) return undefined;
        const onClickOutside = (e) => {
            if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
                setProfileMenuOpen(false);
            }
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setProfileMenuOpen(false);
        };
        document.addEventListener('mousedown', onClickOutside);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onClickOutside);
            window.removeEventListener('keydown', onKey);
        };
    }, [profileMenuOpen]);

    const handleChangePassword = async (e) => {
        e.preventDefault();
        setPwSaving(true);
        setPwError(null);
        setPwSuccess('');
        try {
            await axios.post('/api/change-password', pwForm);
            setPwSuccess('Password changed successfully.');
            setPwForm({ current_password: '', password: '', password_confirmation: '' });
            setTimeout(() => {
                setPwModalOpen(false);
                setPwSuccess('');
            }, 1200);
        } catch (err) {
            setPwError(errorMessage(err, 'Failed to change password.'));
        } finally {
            setPwSaving(false);
        }
    };

    // Roles/permissions server se refresh karo (admin ne change kiye ho to)
    useEffect(() => {
        axios.get('/api/user')
            .then(res => {
                setAuthUser(res.data);
                setAuthUserState(res.data);
            })
            .catch(err => {
                if (err.response?.status === 401) {
                    const wasClient = Boolean(getAuthUser()?.is_client);
                    clearAuth();
                    navigate(tenant || wasClient ? '/login' : '/admin/login');
                }
            });
    }, []);

    const handleLogout = async () => {
        const wasClient = Boolean(authUser?.is_client);
        try {
            await axios.post('/api/logout');
        } catch (error) {
            console.error("Logout error", error);
        } finally {
            clearAuth();
            navigate(tenant || wasClient ? '/login' : '/admin/login');
        }
    };

    const removeNotification = (id) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    // Polling logic for notifications
    useEffect(() => {
        // Main registration notifications sirf unke liye jinke paas dashboard ka access hai
        if (!can('dashboard.view', getAuthUser())) return;

        // Initial fetch to get current count without triggering notification
        const initFetch = async () => {
            try {
                const res = await axios.get('/api/dashboard/statistics');
                setLastCount(res.data.data.total_participants);
            } catch (err) {
                // Ignore err on init
            }
        };
        initFetch();

        // Set up interval for polling
        const interval = setInterval(async () => {
            try {
                const res = await axios.get('/api/dashboard/statistics');
                const newCount = res.data.data.total_participants;

                setLastCount(prevCount => {
                    if (prevCount !== null && newCount > prevCount) {
                        // Fetch the newest participant's name (assuming ordered by newest)
                        axios.get('/api/dashboard/recent').then(recentRes => {
                            const newParticipant = recentRes.data.data[0];
                            if (newParticipant) {
                                const newNotification = {
                                    id: Date.now(),
                                    title: "New Registration!",
                                    message: `${newParticipant.full_name} just registered.`
                                };
                                setNotifications(prev => [...prev, newNotification]);

                                // Auto remove after 5 seconds
                                setTimeout(() => {
                                    removeNotification(newNotification.id);
                                }, 5000);
                            }
                        });
                    }
                    return newCount;
                });
            } catch (err) {
                console.error("Polling error", err);
            }
        }, 15000); // Poll every 15 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="admin-layout">
            {/* Sidebar */}
            <aside className={`admin-sidebar ${isSidebarOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="sidebar-brand">
                        <div className="sidebar-brand__logo">
                            <img
                                src={tenant?.logo_url || '/assets/images/global-support-logo.png'}
                                alt={tenant ? tenant.name : 'Global Support'}
                            />
                        </div>
                        <div className="sidebar-brand__text">
                            <span className="sidebar-brand__name">
                                {tenant ? tenant.name : <>Global Support<sup style={{ fontSize: '0.62em', marginLeft: '1px' }}>TM</sup></>}
                            </span>
                            <span className="sidebar-brand__sub">
                                {tenant ? 'Organization Admin' : 'We Think Globally...'}
                            </span>
                        </div>
                    </div>
                    <button
                        type="button"
                        className="sidebar-close-btn"
                        onClick={() => setSidebarOpen(false)}
                        aria-label="Close Sidebar"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="sidebar-section-label">Menu</div>
                <nav className="sidebar-nav">
                    {can('sidebar.dashboard', authUser) && (
                        <NavLink to="/dashboard" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <LayoutDashboard size={18} className="sidebar-link__icon" />
                            <span>Dashboard</span>
                        </NavLink>
                    )}
                    {can('sidebar.participants', authUser) && (
                        <NavLink to="/participants" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <Users size={18} className="sidebar-link__icon" />
                            <span>Participants</span>
                        </NavLink>
                    )}
                    {can('sidebar.documents', authUser) && (
                        <NavLink to="/documents" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <FileText size={18} className="sidebar-link__icon" />
                            <span>Law Codes</span>
                        </NavLink>
                    )}
                    {can('sidebar.clients', authUser) && !tenant && (
                        <NavLink to="/clients" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <FolderKanban size={18} className="sidebar-link__icon" />
                            <span>Clients</span>
                        </NavLink>
                    )}
                    {!authUser?.is_super_admin && can('sidebar.client_documents', authUser) && (
                        <NavLink to="/client-documents" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <FolderUp size={18} className="sidebar-link__icon" />
                            <span>My Documents</span>
                        </NavLink>
                    )}
                    {can('sidebar.organizations', authUser) && !tenant && (
                        <NavLink to="/organizations" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <Building2 size={18} className="sidebar-link__icon" />
                            <span>Organizations</span>
                        </NavLink>
                    )}
                    {can('sidebar.users', authUser) && !tenant && (
                        <NavLink to="/users" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <UserCog size={18} className="sidebar-link__icon" />
                            <span>Users</span>
                        </NavLink>
                    )}
                    {can('settings.edit', authUser) && !tenant && (
                        <NavLink to="/settings" className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`} onClick={() => setSidebarOpen(false)}>
                            <SettingsIcon size={18} className="sidebar-link__icon" />
                            <span>Settings</span>
                        </NavLink>
                    )}
                </nav>

                {/* User profile footer inside drawer */}
                <div className="sidebar-footer">
                    <div className="sidebar-user">
                        <div className="sidebar-user__avatar" aria-hidden="true">
                            <UserRound size={17} />
                        </div>
                        <div className="sidebar-user__info">
                            <div className="sidebar-user__name">{authUser?.name || 'Admin User'}</div>
                            <div className="sidebar-user__role">{authUser?.roles?.[0] || 'Administrator'}</div>
                        </div>
                    </div>
                </div>
            </aside>

            {/* Overlay for mobile */}
            {isSidebarOpen && <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)}></div>}

            {/* Main Content Area */}
            <div className="admin-content">
                {/* Navbar */}
                <header className="admin-navbar">
                    <div className="admin-navbar__left">
                        <button
                            className="mobile-menu-btn"
                            onClick={() => setSidebarOpen(!isSidebarOpen)}
                            aria-label="Toggle Navigation Menu"
                        >
                            <Menu size={20} />
                        </button>
                        <span className="admin-navbar__title">
                            {tenant ? tenant.name : 'Global Support Admin'}
                        </span>
                    </div>

                    <div className="admin-navbar__right">
                        <div ref={profileMenuRef} style={{ position: 'relative' }}>
                            <button
                                type="button"
                                onClick={() => setProfileMenuOpen((prev) => !prev)}
                                className="admin-user-chip"
                                aria-expanded={profileMenuOpen}
                                aria-haspopup="menu"
                                title="Profile"
                                style={{ cursor: 'pointer', border: '1px solid #e2e8f0', background: '#f8fafc', textAlign: 'left' }}
                            >
                                <span className="admin-user-chip__avatar" aria-hidden="true">
                                    <UserRound size={16} />
                                </span>
                                <div className="admin-user-chip__meta">
                                    <span className="admin-user-chip__name">{authUser?.name || 'Admin User'}</span>
                                    {authUser?.roles?.[0] && (
                                        <span className="admin-user-chip__role">{authUser.roles[0]}</span>
                                    )}
                                </div>
                                <ChevronDown size={14} style={{ color: '#64748b', marginLeft: '2px' }} />
                            </button>

                            {profileMenuOpen && (
                                <div
                                    role="menu"
                                    style={{
                                        position: 'absolute',
                                        right: 0,
                                        top: 'calc(100% + 8px)',
                                        width: '230px',
                                        backgroundColor: '#ffffff',
                                        border: '1px solid #e2e8f0',
                                        borderRadius: '10px',
                                        boxShadow: '0 14px 32px rgba(15, 23, 42, 0.14)',
                                        padding: '0.45rem',
                                        zIndex: 1200,
                                    }}
                                >
                                    <div style={{ padding: '0.5rem 0.65rem 0.6rem', borderBottom: '1px solid #f1f5f9', marginBottom: '0.35rem' }}>
                                        <div style={{ fontSize: '0.84rem', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                            {authUser?.name || 'Admin User'}
                                        </div>
                                        <div style={{ fontSize: '0.75rem', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginTop: '1px' }}>
                                            {authUser?.email || ''}
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setProfileMenuOpen(false);
                                            setProfileModalOpen(true);
                                        }}
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.55rem',
                                            padding: '0.5rem 0.65rem',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: 'transparent',
                                            color: '#334155',
                                            fontSize: '0.82rem',
                                            fontWeight: 500,
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                    >
                                        <UserRound size={14} style={{ color: '#475569' }} />
                                        <span>My Profile</span>
                                    </button>

                                    <button
                                        type="button"
                                        role="menuitem"
                                        onClick={() => {
                                            setProfileMenuOpen(false);
                                            setPwError(null);
                                            setPwSuccess('');
                                            setPwForm({ current_password: '', password: '', password_confirmation: '' });
                                            setPwModalOpen(true);
                                        }}
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.55rem',
                                            padding: '0.5rem 0.65rem',
                                            borderRadius: '6px',
                                            border: 'none',
                                            backgroundColor: 'transparent',
                                            color: '#334155',
                                            fontSize: '0.82rem',
                                            fontWeight: 500,
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                        }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                    >
                                        <KeyRound size={14} style={{ color: '#475569' }} />
                                        <span>Change Password</span>
                                    </button>
                                </div>
                            )}
                        </div>
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="admin-logout-btn"
                        >
                            <LogOut size={15} />
                            <span className="hidden sm:inline">Logout</span>
                        </button>
                    </div>
                </header>

                {/* Page Content */}
                <main className="admin-main">
                    {children}
                </main>
            </div>

            {/* Toasts */}
            <div className="toast-container">
                {notifications.map(toast => (
                    <div key={toast.id} className="toast">
                        <div className="toast-content">
                            <h4>{toast.title}</h4>
                            <p>{toast.message}</p>
                        </div>
                        <button className="toast-close" onClick={() => removeNotification(toast.id)}>
                            &times;
                        </button>
                    </div>
                ))}
            </div>

            {profileModalOpen && (
                <Modal title="My Profile" onClose={() => setProfileModalOpen(false)} width="440px">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', paddingBottom: '0.9rem', borderBottom: '1px solid #f1f5f9' }}>
                            <div style={{ width: '48px', height: '48px', borderRadius: '10px', backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', color: '#1d4ed8', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <UserRound size={22} />
                            </div>
                            <div>
                                <div style={{ fontSize: '1.05rem', fontWeight: 600, color: '#0f172a' }}>{authUser?.name || 'User'}</div>
                                <div style={{ fontSize: '0.82rem', color: '#64748b' }}>{authUser?.roles?.[0] || 'Administrator'}</div>
                            </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.7rem', fontSize: '0.86rem', color: '#334155' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <Mail size={15} style={{ color: '#94a3b8' }} />
                                <span><strong>Email:</strong> {authUser?.email || '-'}</span>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                <Shield size={15} style={{ color: '#94a3b8' }} />
                                <span><strong>Role:</strong> {authUser?.roles?.join(', ') || '-'}</span>
                            </div>
                            {authUser?.client?.name && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                                    <Building2 size={15} style={{ color: '#94a3b8' }} />
                                    <span><strong>Company:</strong> {authUser.client.name}</span>
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.65rem', borderTop: '1px solid #f1f5f9' }}>
                            <button
                                type="button"
                                style={secondaryBtn}
                                onClick={() => setProfileModalOpen(false)}
                            >
                                Close
                            </button>
                            <button
                                type="button"
                                style={primaryBtn}
                                onClick={() => {
                                    setProfileModalOpen(false);
                                    setPwError(null);
                                    setPwSuccess('');
                                    setPwForm({ current_password: '', password: '', password_confirmation: '' });
                                    setPwModalOpen(true);
                                }}
                            >
                                <KeyRound size={14} />
                                <span>Change Password</span>
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {pwModalOpen && (
                <Modal title="Change Password" onClose={() => !pwSaving && setPwModalOpen(false)} width="440px">
                    <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
                        {pwError && (
                            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#b91c1c', fontSize: '0.83rem' }}>
                                {pwError}
                            </div>
                        )}
                        {pwSuccess && (
                            <div style={{ padding: '0.65rem 0.85rem', borderRadius: '8px', backgroundColor: '#ecfdf5', border: '1px solid #a7f3d0', color: '#065f46', fontSize: '0.83rem', fontWeight: 500 }}>
                                {pwSuccess}
                            </div>
                        )}
                        <div>
                            <label style={labelStyle}>Current Password *</label>
                            <input
                                type="password"
                                style={inputStyle}
                                required
                                disabled={pwSaving}
                                value={pwForm.current_password}
                                onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>New Password (min 8 chars) *</label>
                            <input
                                type="password"
                                style={inputStyle}
                                minLength={8}
                                required
                                disabled={pwSaving}
                                value={pwForm.password}
                                onChange={(e) => setPwForm({ ...pwForm, password: e.target.value })}
                            />
                        </div>
                        <div>
                            <label style={labelStyle}>Confirm New Password *</label>
                            <input
                                type="password"
                                style={inputStyle}
                                minLength={8}
                                required
                                disabled={pwSaving}
                                value={pwForm.password_confirmation}
                                onChange={(e) => setPwForm({ ...pwForm, password_confirmation: e.target.value })}
                            />
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '0.35rem' }}>
                            <button type="button" style={secondaryBtn} disabled={pwSaving} onClick={() => setPwModalOpen(false)}>
                                Cancel
                            </button>
                            <button type="submit" style={primaryBtn} disabled={pwSaving}>
                                {pwSaving ? 'Updating...' : 'Update Password'}
                            </button>
                        </div>
                    </form>
                </Modal>
            )}
        </div>
    );
};

export default AdminLayout;
