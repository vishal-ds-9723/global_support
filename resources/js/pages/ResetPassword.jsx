import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react';
import { getAuthUser, getTenant } from '../auth';
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';

const ResetPassword = ({ mode = 'reset' }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const tenant = getTenant();
    const [searchParams] = useSearchParams();
    const isSetupMode = mode === 'setup' || location.pathname === '/set-password' || searchParams.get('mode') === 'setup';
    const token = searchParams.get('token') || '';
    const initialEmail = searchParams.get('email') || '';

    const [email, setEmail] = useState(initialEmail);
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [resetDone, setResetDone] = useState(false);

    useEffect(() => {
        if (tenant) {
            navigate('/login', { replace: true });
            return;
        }
        const authToken = localStorage.getItem('admin_token');
        const user = getAuthUser();
        if (authToken && user) {
            navigate(user.is_client ? '/client-documents' : '/dashboard', { replace: true });
        }
    }, [navigate, tenant]);

    useEffect(() => {
        if (initialEmail) {
            setEmail(initialEmail);
        }
    }, [initialEmail]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (password.length < 8) {
            setError('Password must be at least 8 characters long.');
            return;
        }
        if (password !== passwordConfirmation) {
            setError('New password and confirmation do not match.');
            return;
        }

        setLoading(true);
        try {
            await axios.post('/api/client/reset-password', {
                email: email.trim(),
                token,
                password,
                password_confirmation: passwordConfirmation,
            });
            setResetDone(true);
        } catch (err) {
            const errs = err.response?.data?.errors;
            if (errs) {
                setError(Object.values(errs).flat().join(' '));
            } else {
                setError(err.response?.data?.message || 'This password reset link is invalid or has expired.');
            }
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

                    {!token ? (
                        <div style={{ textAlign: 'center', padding: '0.5rem 0' }}>
                            <div className="alert alert-error" style={{ marginBottom: '1.25rem', padding: '0.85rem' }}>
                                <p style={{ fontSize: '0.9rem' }}>
                                    {isSetupMode
                                        ? 'Invalid or incomplete account setup link. Please request a fresh password link.'
                                        : 'Invalid or incomplete password reset link. Please request a new reset email.'}
                                </p>
                            </div>
                            <Link
                                to="/forgot-password"
                                className="btn-submit"
                                style={{ width: '100%', textAlign: 'center', textDecoration: 'none', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
                            >
                                Request Password Link
                            </Link>
                        </div>
                    ) : resetDone ? (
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
                                {isSetupMode ? 'Password Created Successfully' : 'Password Reset Successfully'}
                            </h2>
                            <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.55, margin: '0 0 1.4rem' }}>
                                {isSetupMode
                                    ? 'Your Client Portal password has been set. You can now sign in to your account.'
                                    : 'Your Client Portal password has been updated. You can now sign in with your new password.'}
                            </p>
                            <Link
                                to="/login"
                                className="btn-submit"
                                style={{ width: '100%', textAlign: 'center', textDecoration: 'none', display: 'inline-flex', justifyContent: 'center', alignItems: 'center' }}
                            >
                                Sign In to Client Portal
                            </Link>
                        </div>
                    ) : (
                        <>
                            <div style={{ textAlign: 'center', marginBottom: '1.55rem' }}>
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
                                    <KeyRound size={22} />
                                </div>
                                <h2 style={{ color: '#0f172a', margin: 0, fontSize: '1.55rem', fontWeight: 600 }}>
                                    {isSetupMode ? 'Create Your Password' : 'Reset Password'}
                                </h2>
                                <p style={{ color: '#64748b', marginTop: '0.35rem', fontSize: '0.87rem' }}>
                                    {isSetupMode
                                        ? 'Set a password to activate your Client Portal account'
                                        : 'Create a new password for your Client Portal account'}
                                </p>
                            </div>

                            {error && (
                                <div className="alert alert-error" style={{ marginBottom: '1.15rem', padding: '0.75rem' }}>
                                    <p style={{ fontSize: '0.88rem' }}>{error}</p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.15rem' }}>
                                <div className="form-group">
                                    <label>Client Email Address</label>
                                    <input
                                        type="email"
                                        className="form-control"
                                        placeholder="client@company.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        readOnly={Boolean(initialEmail)}
                                        style={initialEmail ? { backgroundColor: '#f8fafc', color: '#475569' } : undefined}
                                        required
                                    />
                                </div>

                                <div className="form-group">
                                    <label>{isSetupMode ? 'Password (min 8 characters)' : 'New Password (min 8 characters)'}</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className="form-control"
                                            placeholder={isSetupMode ? 'Create password' : 'Enter new password'}
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            style={{ paddingRight: '2.75rem' }}
                                            minLength={8}
                                            autoFocus
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword((prev) => !prev)}
                                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            style={{
                                                position: 'absolute',
                                                top: '50%',
                                                right: '0.65rem',
                                                transform: 'translateY(-50%)',
                                                border: 'none',
                                                background: 'transparent',
                                                color: '#64748b',
                                                cursor: 'pointer',
                                                display: 'inline-flex',
                                                padding: '0.25rem',
                                            }}
                                        >
                                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <div className="form-group">
                                    <label>{isSetupMode ? 'Confirm Password' : 'Confirm New Password'}</label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showConfirm ? 'text' : 'password'}
                                            className="form-control"
                                            placeholder={isSetupMode ? 'Re-enter password' : 'Re-enter new password'}
                                            value={passwordConfirmation}
                                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                                            style={{ paddingRight: '2.75rem' }}
                                            minLength={8}
                                            required
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm((prev) => !prev)}
                                            aria-label={showConfirm ? 'Hide password' : 'Show password'}
                                            style={{
                                                position: 'absolute',
                                                top: '50%',
                                                right: '0.65rem',
                                                transform: 'translateY(-50%)',
                                                border: 'none',
                                                background: 'transparent',
                                                color: '#64748b',
                                                cursor: 'pointer',
                                                display: 'inline-flex',
                                                padding: '0.25rem',
                                            }}
                                        >
                                            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                                        </button>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn-submit"
                                    disabled={loading}
                                    style={{ width: '100%', marginTop: '0.25rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 size={16} className="gs-spin" />
                                            <span>{isSetupMode ? 'Creating Password...' : 'Resetting Password...'}</span>
                                        </>
                                    ) : (
                                        <span>{isSetupMode ? 'Create Password' : 'Reset Password'}</span>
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

export default ResetPassword;
