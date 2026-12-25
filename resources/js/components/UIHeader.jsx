import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, User, ArrowLeft } from 'lucide-react';

const UIHeader = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [isScrolled, setIsScrolled] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            const y = window.scrollY;
            setIsScrolled((prev) => (prev ? y > 8 : y > 36));
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        if (!menuOpen) return undefined;

        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') setMenuOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [menuOpen]);

    const handleNavClick = (hash) => {
        setMenuOpen(false);
        if (location.pathname === '/') {
            const el = document.getElementById(hash);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            navigate(`/#${hash}`);
        }
    };

    const isLoginPage = location.pathname === '/login';

    const handleBack = () => {
        setMenuOpen(false);
        if (window.history.state?.idx > 0) {
            navigate(-1);
        } else {
            navigate('/');
        }
    };

    return (
        <>
            <div className={`site-header-wrapper ${isScrolled ? 'is-scrolled' : ''}`}>
                <div className="topbar">
                    <div className="container topbar__inner">
                        <div className="topbar__spacer" aria-hidden="true" />
                        <div className="topbar__contact">
                            <a href="tel:+919227113222">+91 92271 13222</a>
                            <samp aria-hidden="true">|</samp>
                            <a href="mailto:globalvapis@gmail.com">globalvapis@gmail.com</a>
                        </div>
                        {isLoginPage ? (
                            <button
                                type="button"
                                className="topbar__back"
                                aria-label="Go back"
                                title="Go back"
                                onClick={handleBack}
                            >
                                <ArrowLeft size={14} />
                                <span>Back</span>
                            </button>
                        ) : (
                            <Link
                                to="/login"
                                className="topbar__login"
                                aria-label="User Login"
                                title="User Login"
                                onClick={() => setMenuOpen(false)}
                            >
                                <User size={14} />
                                <span>Login</span>
                            </Link>
                        )}
                    </div>
                </div>

                <header className="site-header">
                    <div className="container site-header__inner">
                        <Link className="brand" to="/" aria-label="Global Support home" onClick={() => setMenuOpen(false)}>
                            <img className="brand__logo" src="/assets/images/global-support-logo.png" alt="Global Support logo" width="52" height="52" />
                            <span>
                                <strong><span className="brand__name">Global Support<sup>TM</sup></span></strong>
                                <small>We Think Globally...</small>
                            </span>
                        </Link>
                        <nav className="nav" aria-label="Primary navigation">
                            <a href="/#law-codes" className="is-active" onClick={(e) => { e.preventDefault(); handleNavClick('law-codes'); }}>Law Codes</a>
                            <a href="/#about" onClick={(e) => { e.preventDefault(); handleNavClick('about'); }}>About</a>
                            <a href="/#services" onClick={(e) => { e.preventDefault(); handleNavClick('services'); }}>Services</a>
                            <a href="/#monthly" onClick={(e) => { e.preventDefault(); handleNavClick('monthly'); }}>Monthly Compliance</a>
                            <a href="/#contact" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}>Contact</a>
                        </nav>
                        <div className="site-header__actions">
                            <button
                                type="button"
                                className={`mobile-nav-toggle ${menuOpen ? 'is-open' : ''}`}
                                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                                aria-expanded={menuOpen}
                                onClick={() => setMenuOpen((prev) => !prev)}
                            >
                                <span className="mobile-nav-toggle__icon" aria-hidden="true">
                                    {menuOpen ? <X size={22} /> : <Menu size={22} />}
                                </span>
                            </button>
                        </div>
                    </div>
                </header>
            </div>

            <div className={`mobile-nav ${menuOpen ? 'is-open' : ''}`} aria-hidden={!menuOpen}>
                <div className="container mobile-nav__shell">
                    <div className="mobile-nav__header">
                        <Link className="mobile-nav__brand" to="/" onClick={() => setMenuOpen(false)}>
                            <img src="/assets/images/global-support-logo.png" alt="" width="40" height="40" />
                            <span>
                                <strong>Global Support</strong>
                                <small>We Think Globally...</small>
                            </span>
                        </Link>
                        <button
                            type="button"
                            className="mobile-nav__close"
                            aria-label="Close navigation menu"
                            onClick={() => setMenuOpen(false)}
                        >
                            <X size={24} />
                        </button>
                    </div>

                    <nav className="mobile-nav__inner" aria-label="Mobile navigation">
                        <a href="/#law-codes" className="is-active" onClick={(e) => { e.preventDefault(); handleNavClick('law-codes'); }}>Law Codes</a>
                        <a href="/#about" onClick={(e) => { e.preventDefault(); handleNavClick('about'); }}>About</a>
                        <a href="/#services" onClick={(e) => { e.preventDefault(); handleNavClick('services'); }}>Services</a>
                        <a href="/#monthly" onClick={(e) => { e.preventDefault(); handleNavClick('monthly'); }}>Monthly Compliance</a>
                        <a href="/#contact" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}>Contact</a>
                    </nav>

                    <div className="mobile-nav__footer">
                        <Link to="/login" className="mobile-nav__login" onClick={() => setMenuOpen(false)}>
                            <User size={18} />
                            <span>User Login</span>
                        </Link>
                        <a href="tel:+919227113222">+91 92271 13222</a>
                        <a href="mailto:globalvapis@gmail.com">globalvapis@gmail.com</a>
                    </div>
                </div>
            </div>
        </>
    );
};

export default UIHeader;
