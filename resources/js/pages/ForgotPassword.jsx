import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Loader2, Mail } from 'lucide-react';
import { getAuthUser, getTenant } from '../auth';
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';

const ForgotPassword = () => {
    const navigate = useNavigate();
    const tenant = getTenant();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [sentMessage, setSentMessage] = useState('');

    useEffect(() => {
        if (tenant) {
            navigate('/login', { replace: true });
            return;
        }
        const token = localStorage.getItem('admin_token');
        const user = getAuthUser();
        if (token && user) {
            navigate(user.is_client ? '/client-documents' : '/dashboard', { replace: true });
        }
    }, [navigate, tenant]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await axios.post('/api/client/forgot-password', {
                email: email.trim(),
            });
            setSentMessage(
                res.data?.message || 'If a client account exists with this email, a password reset link has been sent.'
            );
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to process request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: '#F5F8FA' }}>
            <UIHeader />

            <main style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', padding: '2.5rem 16px' }}>
                <div
                    className="registration-form"
                    style={{
                        width: '100%',
                        maxWidth: '420px',
                        borderRadius: '12px',
                        background: '#ffffff',
                        padding: '2.25rem 1.75rem',
                        boxShadow: '0 14px 36px rgba(7, 54, 95, 0.12)',
                    }}
                >
                    <Link
                        to="/login"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '6px',
                            color: '#475569',
                            textDecoration: 'none',
                            fontSize: '0.84rem',
                            fontWeight: 500,
                            marginBottom: '1.25rem',
                        }}
                    >
                        <ArrowLeft size={15} />
                        <span>Back to Client Login</span>
                    </Link>

                    {sentMessage ? (
                        <div className="gs-dialog-pop" style={{ textAlign: 'center', padding: '0.5rem 0' }}>
                            <div
                                className="gs-tick-circle"
                                style={{
                                    width: '62px',
                                    height: '62px',
                                    borderRadius: '9999px',
                                    backgroundColor: '#dcfce7',
                                    border: '2px solid #86efac',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    marginBottom: '1rem',
                                }}
                            >
                                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                                    <path
                                        className="gs-tick-path"
                                        d="M5 13l4 4L19 7"
                                        stroke="#16a34a"
                                        strokeWidth="2.8"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    />
                                </svg>
                            </div>
                            <h2 style={{ color: '#0f172a', margin: '0 0 0.55rem', fontSize: '1.45rem', fontWeight: 600 }}>
                                Check Your Email
                            </h2>
                            <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.55, margin: '0 0 1.4rem' }}>
                                {sentMessage}
                            </p>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                                <Link
                                    to="/login"
                                    className="btn-submit"
                                    style={{ width: '100%', textAlign: 'center', textDecoration: 'none', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
                                >
                                    Return to Client Login
                                </Link>
                                <button
                                    type="button"
                                    onClick={() => { setSentMessage(''); setError(''); }}
                                    style={{
                                        border: 'none',
                                        background: 'transparent',
                                        color: '#0c5798',
                                        fontSize: '0.84rem',
                                        fontWeight: 500,
                                        cursor: 'pointer',
                                        padding: '0.35rem',
                                    }}
                                >
                                    Try another email address
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div style={{ textAlign: 'center', marginBottom: '1.65rem' }}>
                                <div
                                    style={{
                                        width: '48px',
                                        height: '48px',
                                        borderRadius: '10px',
                                        backgroundColor: '#eff6ff',
                                        border: '1px solid #bfdbfe',
                                        color: '#003B70',
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        marginBottom: '0.85rem',
                                    }}
                                >
                                    <Mail size={22} />
                                </div>
                                <h2 style={{ color: '#0f172a', margin: 0, fontSize: '1.55rem', fontWeight: 600 }}>
                                    Forgot Password
                                </h2>
                                <p style={{ color: '#64748b', marginTop: '0.4rem', fontSize: '0.87rem', lineHeight: 1.5 }}>
                                    Enter your registered client email and we will send you a link to reset your password.
                                </p>
                            </div>

                            {error && (
                                <div className="alert alert-error" style={{ marginBottom: '1.15rem', padding: '0.75rem' }}>
                                    <p style={{ fontSize: '0.88rem' }}>{error}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                                <div className="form-group">
                                    <label>Client Email Address</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        placeholder="client@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        autoFocus
                                        required
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="btn-submit"
                                    disabled={loading}
                                    style={{ width: '100%', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={16} className="gs-spin" />
                                            <span>Sending Reset Link...</span>
                                        </>
                                    ) : (
                                        <span>Send Reset Link</span>
                                    )}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </main>

            <UIFooter />
        </div>
    );
};

export default ForgotPassword;
