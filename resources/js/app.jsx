import React, { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import '../css/ui-styles.css';

// Marketing & UI Pages
import Home from './pages/Home';
import CodeOnWages from './pages/CodeOnWages';
import CodeOnSocialSecurity from './pages/CodeOnSocialSecurity';
import IndustrialRelationsCode from './pages/IndustrialRelationsCode';
import OccupationalSafetyHealth from './pages/OccupationalSafetyHealth';

// App Pages
import ParticipantRegistration from './pages/ParticipantRegistration';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import CompaniesPage from './pages/Companies';
import IndividualsPage from './pages/Individuals';
import ReportsPage from './pages/Reports';
import ThankYou from './pages/ThankYou';
import ParticipantsHub from './pages/ParticipantsHub';
import Users from './pages/Users';
import Organizations from './pages/Organizations';
import OrganizationDetail from './pages/OrganizationDetail';
import OrganizationData from './pages/OrganizationData';
import OrganizationPublicForm from './pages/OrganizationPublicForm';
import Documents from './pages/Documents';
import AddDocument from './pages/AddDocument';
import Clients from './pages/Clients';
import ClientFolder from './pages/ClientFolder';
import ClientDocuments from './pages/ClientDocuments';
import Settings from './pages/Settings';
import ManageCategories from './pages/ManageCategories';

import AdminLayout from './components/AdminLayout';
import { getTenant, getAuthUser, can } from './auth';

const ProtectedRoute = ({ children, requiredPermission, loginPath = '/admin/login' }) => {
    const token = localStorage.getItem('admin_token');
    
    if (!token) {
        return <Navigate to={loginPath} replace />;
    }
    
    if (requiredPermission && !can(requiredPermission)) {
        if (getAuthUser()?.is_client) {
            return <Navigate to="/client-documents" replace />;
        }
        return (
            <AdminLayout>
                <div style={{ padding: '4rem 2rem', textAlign: 'center', color: '#64748b' }}>
                    <h2 style={{ color: '#0f172a', marginBottom: '1rem' }}>403 - Access Denied</h2>
                    <p>You do not have permission to view this page.</p>
                </div>
            </AdminLayout>
        );
    }
    
    // Set token for any subsequent requests if it exists
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    return <AdminLayout>{children}</AdminLayout>;
};

const ScrollToTop = () => {
    const { pathname, hash } = useLocation();

    useEffect(() => {
        if (!hash) {
            window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
        }
    }, [pathname, hash]);

    return null;
};

// Client ka custom domain: sirf us organization ka form ("/") aur uska admin panel (Dashboard + Participants)
const TenantApp = ({ tenant }) => (
    <Router>
        <ScrollToTop />
        <Routes>
            <Route path="/" element={<OrganizationPublicForm slug={tenant.slug} />} />
            <Route path="/login" element={<Login />} />
            <Route path="/dashboard" element={<ProtectedRoute requiredPermission="dashboard.view"><Dashboard /></ProtectedRoute>} />
            <Route path="/participants" element={<ProtectedRoute requiredPermission="participants.view"><ParticipantsHub /></ProtectedRoute>} />
            <Route path="/documents" element={<ProtectedRoute requiredPermission="documents.view"><Documents /></ProtectedRoute>} />
            <Route path="/documents/create" element={<ProtectedRoute requiredPermission="documents.create"><AddDocument /></ProtectedRoute>} />
            <Route path="/admin" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    </Router>
);

const App = () => {
    const tenant = getTenant();
    if (tenant) return <TenantApp tenant={tenant} />;

    return (
        <Router>
            <ScrollToTop />
            <Routes>
                {/* Marketing Website Routes */}
                <Route path="/" element={<Home />} />
                <Route path="/code-on-wages-2019" element={<CodeOnWages />} />
                <Route path="/code-on-social-security-2020" element={<CodeOnSocialSecurity />} />
                <Route path="/industrial-relations-code-2020" element={<IndustrialRelationsCode />} />
                <Route path="/occupational-safety-health-working-conditions-2020" element={<OccupationalSafetyHealth />} />

                {/* Event & Registration Routes */}
                <Route path="/qr" element={<ParticipantRegistration />} />
                <Route path="/register" element={<ParticipantRegistration />} />
                <Route path="/thank-you" element={<ThankYou />} />
                <Route path="/login" element={<Login mode="client" />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/set-password" element={<ResetPassword mode="setup" />} />
                <Route path="/reset-password" element={<ResetPassword mode="reset" />} />
                <Route path="/admin" element={<Navigate to="/admin/login" replace />} />
                <Route path="/admin/login" element={<Login mode="admin" />} />
                
                {/* Protected Routes */}
                <Route path="/dashboard" element={
                    <ProtectedRoute requiredPermission="dashboard.view">
                        <Dashboard />
                    </ProtectedRoute>
                } />
                <Route path="/participants" element={
                    <ProtectedRoute requiredPermission="participants.view">
                        <ParticipantsHub />
                    </ProtectedRoute>
                } />
                <Route path="/documents" element={
                    <ProtectedRoute requiredPermission="documents.view"><Documents /></ProtectedRoute>
                } />
                <Route path="/documents/create" element={
                    <ProtectedRoute requiredPermission="documents.create"><AddDocument /></ProtectedRoute>
                } />
                <Route path="/clients" element={
                    <ProtectedRoute requiredPermission="clients.view"><Clients /></ProtectedRoute>
                } />
                <Route path="/clients/:id" element={
                    <ProtectedRoute requiredPermission="clients.view"><ClientFolder /></ProtectedRoute>
                } />
                <Route path="/client-documents" element={
                    <ProtectedRoute requiredPermission="client_documents.view" loginPath="/login"><ClientDocuments /></ProtectedRoute>
                } />
                <Route path="/form-data/companies" element={<ProtectedRoute requiredPermission="companies.view"><CompaniesPage /></ProtectedRoute>} />
                <Route path="/form-data/individuals" element={<ProtectedRoute requiredPermission="participants.view"><IndividualsPage /></ProtectedRoute>} />
                <Route path="/reports" element={<ProtectedRoute requiredPermission="dashboard.view"><ReportsPage /></ProtectedRoute>} />
                <Route path="/users" element={<ProtectedRoute requiredPermission="users.view"><Users /></ProtectedRoute>} />
                <Route path="/settings" element={<ProtectedRoute requiredPermission="settings.edit"><Settings /></ProtectedRoute>} />
                <Route path="/settings/categories" element={<ProtectedRoute requiredPermission="settings.edit"><ManageCategories /></ProtectedRoute>} />
                <Route path="/organizations" element={<ProtectedRoute requiredPermission="organizations.view"><Organizations /></ProtectedRoute>} />
                <Route path="/organizations/:id" element={<ProtectedRoute requiredPermission="organizations.view"><OrganizationDetail /></ProtectedRoute>} />
                <Route path="/organizations/:id/data" element={<ProtectedRoute requiredPermission="organizations.view"><OrganizationData /></ProtectedRoute>} />
                <Route path="/form/:slug" element={<OrganizationPublicForm />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
};

const rootContainer = document.getElementById('app');
if (rootContainer) {
    if (!rootContainer._reactRoot) {
        rootContainer._reactRoot = createRoot(rootContainer);
    }
    rootContainer._reactRoot.render(<App />);
}
