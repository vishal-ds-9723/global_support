import { useState, useEffect } from 'react';

// Logged-in user (roles + permissions) localStorage me cache hota hai
export const getAuthUser = () => {
    try {
        return JSON.parse(localStorage.getItem('admin_user')) || null;
    } catch {
        return null;
    }
};

export const setAuthUser = (user) => {
    localStorage.setItem('admin_user', JSON.stringify(user));
    window.dispatchEvent(new Event('auth-user-updated'));
};

export const clearAuth = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
};

export const can = (permission, user = getAuthUser()) => {
    if (!user) return false;
    if (user.is_super_admin) return true;
    return (user.permissions || []).includes(permission);
};

// Server se user refresh hone par (AdminLayout) component dobara render ho
export const useAuthUser = () => {
    const [user, setUser] = useState(getAuthUser());
    useEffect(() => {
        const update = () => setUser(getAuthUser());
        window.addEventListener('auth-user-updated', update);
        return () => window.removeEventListener('auth-user-updated', update);
    }, []);
    return user;
};
// Client ke custom domain par us organization ki jaankari (server window.__TENANT__ me bhejta hai); main domain par null
export const getTenant = () => window.__TENANT__ || null;
