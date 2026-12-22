import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { setAuthUser, getTenant } from '../auth';
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        try {
            const response = await axios.post('/api/login', {
                email,
                password
            });
            
            if (response.data && response.data.token) {
                localStorage.setItem('admin_token', response.data.token);
                setAuthUser(response.data.user);
                // Also configure axios default headers for future requests
                axios.defaults.headers.common['Authorization'] = `Bearer ${response.data.token}`;
                navigate(response.data.user?.is_client ? '/client-documents' : '/dashboard');
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid login credentials');
        } finally {
            setLoading(false);
        }
    };

    const tenant = getTenant();

    return (
        <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#F5F8FA' }}>
            {!tenant && <UIHeader />}

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2.5rem 16px' }}>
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
                        <img src={tenant.logo_url || '/logo/logos.png'} alt={tenant.name} style={{ maxHeight: '80px', maxWidth: '260px', objectFit: 'contain', marginBottom: '1.5rem' }} />
                    </>
                )}
                <div
                    className="registration-form"
                    style={{
                        width: '100%',
                        maxWidth: '420px',
                        borderRadius: '12px',
                        background: '#ffffff',
                        padding: '2.25rem 1.75rem',
                        border: 'none',
                        boxShadow: '0 14px 36px rgba(7, 54, 95, 0.12)'
                    }}
                >
                    <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                        <h2 style={{ color: tenant?.theme_color || '#003B70', margin: 0, fontSize: '1.8rem' }}>{tenant ? `${tenant.name} Admin` : 'Login'}</h2>
                        <p style={{ color: '#4A5568', marginTop: '0.5rem' }}>Enter your credentials to access the dashboard</p>
                    </div>

                    {error && (
                        <div className="alert alert-error" style={{ marginBottom: '1.5rem', padding: '0.75rem' }}>
                            <p style={{ fontSize: '0.9rem' }}>{error}</p>
                        </div>
                    )}

                    <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input 
                                type="email" 
                                className="form-control" 
                                placeholder={tenant ? "you@example.com" : "admin12@gmail.com"}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>
                        
                        <div className="form-group">
                            <label>Password</label>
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
                            style={{ width: '100%', marginTop: '0.5rem' }}
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </button>
                    </form>
                </div>
            </main>

            {!tenant && <UIFooter />}
        </div>
    );
};

export default Login;
