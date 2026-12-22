import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LayoutDashboard, Users, FileText, Menu, LogOut, UserRound, UserCog, Building2, FolderKanban, FolderUp, Settings as SettingsIcon, X } from 'lucide-react';
import { getAuthUser, setAuthUser, clearAuth, can, getTenant } from '../auth';

const AdminLayout = ({ children }) => {
    const tenant = getTenant();
    const navigate = useNavigate();
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [lastCount, setLastCount] = useState(null);
    const [authUser, setAuthUserState] = useState(getAuthUser());

    // Roles/permissions server se refresh karo (admin ne change kiye ho to)
    useEffect(() => {
        axios.get('/api/user')
            .then(res => {
                setAuthUser(res.data);
                setAuthUserState(res.data);
            })
            .catch(err => {
                if (err.response?.status === 401) {
                    clearAuth();
                    navigate('/login');
                }
            });
    }, []);

    const handleLogout = async () => {
        try {
            await axios.post('/api/logout');
        } catch (error) {
            console.error("Logout error", error);
        } finally {
            clearAuth();
            navigate('/login');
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
                            <span className="sidebar-brand__name">{tenant ? tenant.name : 'Global Support'}</span>
                            <span className="sidebar-brand__sub">
                                {tenant ? 'Organization Admin' : (authUser?.is_client ? 'Client Portal' : 'Admin Console')}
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
                        <div className="admin-user-chip">
                            <span className="admin-user-chip__avatar" aria-hidden="true">
                                <UserRound size={16} />
                            </span>
                            <div className="admin-user-chip__meta">
                                <span className="admin-user-chip__name">{authUser?.name || 'Admin User'}</span>
                                {authUser?.roles?.[0] && (
                                    <span className="admin-user-chip__role">{authUser.roles[0]}</span>
                                )}
                            </div>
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
        </div>
    );
};

export default AdminLayout;
