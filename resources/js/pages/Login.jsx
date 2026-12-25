import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { setAuthUser, getAuthUser, getTenant } from '../auth';
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';

const Login = ({ mode = 'client' }) => {
    const tenant = getTenant();
    const isAdminMode = mode === 'admin' || Boolean(tenant);

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setError(null);
        setPassword('');

        // Redirect already-authenticated users to their respective panel
        const token = localStorage.getItem('admin_token');
        const user = getAuthUser();
        if (token && user) {
            navigate(user.is_client ? '/client-documents' : '/dashboard', { replace: true });
        }
    }, [isAdminMode]);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const payload = {
                email: email.trim(),
                password,
            };
            if (!tenant) {
                payload.portal = isAdminMode ? 'admin' : 'client';
            }

            const response = await axios.post('/api/login', payload);

            if (response.data && response.data.token) {
                localStorage.setItem('admin_token', response.data.token);
                setAuthUser(response.data.user);
                axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
                navigate(response.data.user?.is_client ? '/client-documents' : '/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid email or password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#F5F8FA' }}>
            {!tenant && !isAdminMode && <UIHeader />}

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2.5rem 16px', background: isAdminMode && !tenant ? '#f1f5f9' : undefined }}>
                {tenant && (
                    <>
                        <div style={{ width: '100%', maxWidth: '420px', marginBottom: '0.85rem' }}>
                            <button
                                type="button"
                                onClick={() => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/'))}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    padding: '0.45rem 0.9rem',
                                    border: 'none',
                                    borderRadius: '8px',
                                    background: '#ffffff',
                                    color: '#07365f',
                                    fontSize: '0.875rem',
                                    fontWeight: 600,
                                    boxShadow: '0 4px 12px rgba(7, 54, 95, 0.08)',
                                    cursor: 'pointer'
                                }}
                            >
                                <ArrowLeft size={16} />
                                <span>Back</span>
                            </button>
                        </div>
                        <img
                            src={tenant.logo_url || '/assets/images/global-support-logo.png'}
                            alt={tenant.name}
                            style={{ maxHeight: '72px', maxWidth: '240px', objectFit: 'contain', marginBottom: '1.25rem' }}
                        />
                    </>
                )}
                {!tenant && isAdminMode && (
                    <div style={{ width: '100%', maxWidth: '430px', marginBottom: '0.85rem', display: 'flex', justifyContent: 'flex-start' }}>
                        <button
                            type="button"
                            onClick={() => navigate('/')}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '6px',
                                padding: '0.42rem 0.85rem',
                                border: '1px solid #cbd5e1',
                                borderRadius: '6px',
                                background: '#ffffff',
                                color: '#334155',
                                fontSize: '0.83rem',
                                fontWeight: 500,
                                cursor: 'pointer',
                            }}
                        >
                            <ArrowLeft size={15} />
                            <span>Back to Website</span>
                        </button>
                    </div>
                )}
                <div
                    className={`registration-form ${isAdminMode && !tenant ? 'admin-login-card' : ''}`}
                    style={{
                        width: '100%',
                        maxWidth: isAdminMode && !tenant ? '430px' : '420px',
                        borderRadius: '12px',
                        background: '#ffffff',
                        padding: isAdminMode && !tenant ? '0' : '2.25rem 1.75rem',
                        overflow: isAdminMode && !tenant ? 'hidden' : 'visible',
                        gap: isAdminMode && !tenant ? '0' : undefined,
                        border: isAdminMode && !tenant ? '1px solid #e2e8f0' : 'none',
                        boxShadow: isAdminMode && !tenant
                            ? '0 16px 40px rgba(15, 23, 42, 0.08)'
                            : '0 14px 36px rgba(7, 54, 95, 0.12)',
                    }}
                >
                    {isAdminMode && !tenant ? (
                        <div style={{ backgroundColor: '#003B70', padding: '1.5rem 2rem', textAlign: 'center', color: '#ffffff' }}>
                            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '0.75rem', marginBottom: '0.85rem', textAlign: 'left' }}>
                                <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '9px', backgroundColor: '#ffffff', padding: '4px', boxShadow: '0 3px 10px rgba(0, 0, 0, 0.15)', flexShrink: 0 }}>
                                    <img
                                        src="/assets/images/global-support-logo.png"
                                        alt="Global Support"
                                        style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                                    />
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
                                    <span style={{ fontSize: '1.15rem', fontWeight: 700, color: '#ffffff', letterSpacing: '0.01em' }}>
                                        Global Support<sup style={{ fontSize: '0.62em', marginLeft: '1px' }}>TM</sup>
                                    </span>
                                    <span style={{ fontSize: '0.76rem', fontWeight: 500, color: '#e2e8f0', marginTop: '2px' }}>
                                        We Think Globally...
                                    </span>
                                </div>
                            </div>
                            <div>
                                <h2 style={{ display: 'inline-block', backgroundColor: '#ffffff', color: '#003B70', margin: 0, padding: '5px 14px', borderRadius: '3px', fontSize: '1.1rem', fontWeight: 600 }}>
                                    Admin Login
                                </h2>
                            </div>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
                            <h2 style={{ color: tenant?.theme_color || '#0f172a', margin: 0, fontSize: '1.7rem', fontWeight: 600 }}>
                                {tenant ? `${tenant.name} Admin` : 'Client Login'}
                            </h2>
                            <p style={{ color: '#64748b', marginTop: '0.35rem', fontSize: '0.88rem' }}>
                                {tenant
                                    ? 'Sign in with your admin email and password'
                                    : 'Enter your credentials to access your document portal'}
                            </p>
                        </div>
                    )}

                    <div style={{ padding: isAdminMode && !tenant ? '1.75rem 2rem 2rem' : '0', backgroundColor: '#ffffff' }}>

                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: '1.25rem', padding: '0.75rem' }}>
                            <p style={{ fontSize: '0.9rem' }}>{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                className="form-control"
                                placeholder={tenant ? 'you@example.com' : isAdminMode ? 'admin12@gmail.com' : 'client@company.com'}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoFocus
                                required
                            />
                        </div>

                            <div className="form-group">
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <label style={{ marginBottom: 0 }}>Password</label>
                                    {!isAdminMode && !tenant && (
                                        <Link
                                            to="/forgot-password"
                                            style={{ fontSize: '0.82rem', fontWeight: 500, color: '#0c5798', textDecoration: 'none' }}
                                        >
                                            Forgot password?
                                        </Link>
                                    )}
                                </div>
                                <div style={{ position: 'relative' }}>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        className="form-control"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        style={{ paddingRight: '2.75rem' }}
                                        required
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((prev) => !prev)}
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                        title={showPassword ? 'Hide password' : 'Show password'}
                                        style={{
                                            position: 'absolute',
                                            top: '50%',
                                            right: '0.65rem',
                                            transform: 'translateY(-50%)',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            padding: '0.25rem',
                                            border: 'none',
                                            background: 'transparent',
                                            color: '#64748b',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="btn-submit"
                                disabled={loading}
                                style={{ width: '100%', marginTop: '0.25rem' }}
                            >
                                {loading ? 'Logging in...' : 'Login'}
                            </button>
                        </form>
                    </div>
                </div>
            </main>

            {!tenant && !isAdminMode && <UIFooter />}
        </div>
    );
};

export default Login;
