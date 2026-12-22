import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import DynamicForm from '../components/DynamicForm';
import { resolveLayout, buildFormCss, scopeClass } from '../formTheme';

export const hasBanner = (organization) => !!(organization.banner_badge || organization.banner_title || organization.banner_subtitle);

export const OrganizationLogo = ({ organization }) => (
    <div className="logo-container">
        <img src={organization.logo_url || '/logo/logos.png'} alt={organization.name} className="sponsor-logo" />
    </div>
);

export const OrganizationBanner = ({ organization }) => (
    <div className="registration-banner">
        {organization.banner_badge && <div className="banner-badge">{organization.banner_badge}</div>}
        {organization.banner_title && (
            <h1 className="banner-title" style={{ whiteSpace: 'pre-line' }}>{organization.banner_title}</h1>
        )}
        {organization.banner_subtitle && (
            <div className="banner-subtitle-wrapper">
                <div className="banner-line"></div>
                <p className="banner-subtitle">{organization.banner_subtitle}</p>
                <div className="banner-line"></div>
            </div>
        )}
    </div>
);

// Form ka design (rang, size, alignment) scoped CSS ke roop me; wrapper par scopeClass(organization) honi chahiye
export const FormThemeStyle = ({ organization }) => (
    <style>{buildFormCss(resolveLayout(organization), scopeClass(organization), organization.theme_color)}</style>
);

const ViaBanner = () => (
    <div style={{ background: '#f8fafc', padding: '2rem 1.5rem', borderBottom: '1px solid #e2e8f0', fontFamily: 'sans-serif', textAlign: 'center' }}>
        {/* Top Header Logos - Using the image provided by user */}
        <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
            <img src="/assets/logo.png" alt="VIA Header" style={{ maxWidth: '1000px', width: '100%', height: 'auto', display: 'block', margin: '0 auto' }} />
        </div>

        {/* Invitation Text */}
        <div style={{ marginTop: '2.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <div style={{ fontFamily: '"Georgia", serif', fontStyle: 'italic', fontSize: '3rem', color: '#0f172a', margin: 0, fontWeight: 700, letterSpacing: '-0.02em', textAlign: 'center' }}>Invitation</div>
            <p style={{ color: '#1e3a8a', fontSize: '1.2rem', fontWeight: 600, margin: '0.5rem 0 2rem 0', textAlign: 'center' }}>You are cordially invited to a seminar on</p>
        </div>

        {/* The Blue Box */}
        <div style={{ maxWidth: '900px', margin: '0 auto', background: 'linear-gradient(to right, #0369a1, #1e3a8a)', borderRadius: '16px', padding: '4px', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)' }}>
            <div style={{ background: 'linear-gradient(to right, #0c4a6e, #172554)', borderRadius: '13px', padding: '2.5rem 2rem', position: 'relative', overflow: 'hidden' }}>
                
                {/* The New Badge */}
                <div style={{ position: 'absolute', top: '24px', left: '24px', background: '#bef264', color: '#064e3b', padding: '6px 20px', borderRadius: '8px', fontWeight: 800, fontSize: '1.3rem', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.2)' }}>
                    The New :
                </div>

                <div style={{ marginTop: '3.5rem', textAlign: 'center' }}>
                    <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', margin: '0 0 1.5rem 0', color: '#fff', fontWeight: 900, lineHeight: '1.1', textShadow: '2px 2px 4px rgba(0,0,0,0.5)', fontFamily: 'serif' }}>
                        The New <span style={{ color: '#fef08a' }}>Labour Codes</span>
                    </h2>
                    
                    <div style={{ fontSize: 'clamp(1rem, 2vw, 1.3rem)', color: '#fff', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <span>Key Provisions</span>
                        <span style={{ color: '#94a3b8' }}>|</span>
                        <span>Compliance Requirements</span>
                        <span style={{ color: '#94a3b8' }}>|</span>
                        <span>Practical Implementation</span>
                    </div>

                    <div style={{ marginTop: '1.5rem', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', color: '#cbd5e1', fontSize: '0.85rem', letterSpacing: '0.15em', fontWeight: 600 }}>
                        <span>A COMPLIANT WORKFORCE</span>
                        <span>|</span>
                        <span>A STRONGER TOMORROW</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
);

// Header (logo + banner) jo public form aur admin preview dono me same dikhta hai
export const OrganizationHeader = ({ organization }) => {
    if (organization.slug === 'via') {
        return <ViaBanner />;
    }

    const layout = resolveLayout(organization);
    return (
        <>
            {layout.header_order.map(block => (
                block === 'logo'
                    ? <OrganizationLogo key="logo" organization={organization} />
                    : (hasBanner(organization) && <OrganizationBanner key="banner" organization={organization} />)
            ))}
        </>
    );
};

const OrganizationPublicForm = ({ slug: slugProp }) => {
    const params = useParams();
    const navigate = useNavigate();
    const slug = slugProp || params.slug;
    const [organization, setOrganization] = useState(null);
    const [notFound, setNotFound] = useState(false);
    const [successMsg, setSuccessMsg] = useState(null);
    const [errorMsg, setErrorMsg] = useState(null);

    useEffect(() => {
        axios.get(`/api/forms/${slug}`)
            .then(res => setOrganization(res.data.data))
            .catch(() => setNotFound(true));
    }, [slug]);

    const handleSubmit = async (payload) => {
        setErrorMsg(null);
        setSuccessMsg(null);
        try {
            const res = await axios.post(`/api/forms/${slug}`, payload);
            setSuccessMsg(res.data.message);
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            // Navigate to Thank You page
            navigate('/thank-you', { 
                state: { 
                    name: payload.person_name || 'Participant', 
                    email: payload.email || '',
                    organizationName: organization.name
                } 
            });
            
            return true;
        } catch (err) {
            if (err.response?.status === 422) {
                setErrorMsg('Please correct the highlighted fields.');
                throw err;
            }
            setErrorMsg(err.response?.data?.message || 'Something went wrong. Please try again.');
            return false;
        }
    };

    if (notFound) {
        return (
            <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <p style={{ color: '#64748b', fontSize: '1.1rem' }}>This form is not available.</p>
            </div>
        );
    }

    if (!organization) {
        return <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>Loading...</div>;
    }

    if (!organization) {
        return <div className="registration-page" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#64748b' }}>Loading...</div>;
    }

    return (
        <div className={`registration-page ${scopeClass(organization)}`}>
            <FormThemeStyle organization={organization} />
            <OrganizationHeader organization={organization} />

            <div className="registration-content">
                {successMsg && <div className="alert alert-success"><p>{successMsg}</p></div>}
                {errorMsg && <div className="alert alert-error"><p>{errorMsg}</p></div>}

                <div className="section-title">
                    <h2>{organization.section_title}</h2>
                </div>

                <DynamicForm fields={organization.fields} submitLabel={organization.submit_label} onSubmit={handleSubmit} srNo={organization.next_serial_number} />
            </div>
        </div>
    );
};

export default OrganizationPublicForm;
