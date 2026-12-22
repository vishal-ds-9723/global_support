import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const UIFooter = () => {
    const location = useLocation();
    const navigate = useNavigate();

    const handleNavClick = (hash) => {
        if (location.pathname === '/') {
            const el = document.getElementById(hash);
            if (el) {
                el.scrollIntoView({ behavior: 'smooth' });
            }
        } else {
            navigate(`/#${hash}`);
        }
    };

    return (
        <footer className="site-footer">
            <div className="container footer-grid">
                <div className="footer-brand">
                    <div className="footer-brand__head">
                        <img
                            className="footer-brand__logo"
                            src="/assets/images/global-support-logo.png"
                            alt="Global Support logo"
                            width="48"
                            height="48"
                        />
                        <div className="footer-brand__title">
                            <h2><span className="footer-brand__name">Global Support<sup>TM</sup></span></h2>
                            <small className="footer-brand__tagline">We Think Globally...</small>
                        </div>
                    </div>
                    <p>Labour law, HR, PF, ESIC, GST, factory licence and statutory compliance support for employers, factories and businesses.</p>
                </div>
                <div className="footer-links footer-links--center">
                    <div className="footer-links__inner">
                        <h3>Quick Links</h3>
                        <div className="footer-links__list">
                            <a href="/#about" onClick={(e) => { e.preventDefault(); handleNavClick('about'); }}>About</a>
                            <a href="/#services" onClick={(e) => { e.preventDefault(); handleNavClick('services'); }}>Services</a>
                            <a href="/#monthly" onClick={(e) => { e.preventDefault(); handleNavClick('monthly'); }}>Monthly Compliance</a>
                            <a href="/#updates" onClick={(e) => { e.preventDefault(); handleNavClick('updates'); }}>Legal Updates</a>
                            {/* <a href="/#contact" onClick={(e) => { e.preventDefault(); handleNavClick('contact'); }}>Contact</a> */}
                            {/* <Link to="/qr">Seminar Registration</Link> */}
                            <Link to="/login">Login</Link>
                        </div>
                    </div>
                </div>
                <div className="footer-links footer-links--end">
                    <div className="footer-links__inner">
                        <h3>Labour Codes</h3>
                        <div className="footer-links__list">
                            <Link to="/code-on-wages-2019">Code on Wages 2019</Link>
                            <Link to="/code-on-social-security-2020">Code on Social Security 2020</Link>
                            <Link to="/occupational-safety-health-working-conditions-2020">OSH & Working Conditions 2020</Link>
                            <Link to="/industrial-relations-code-2020">Industrial Relations Code 2020</Link>
                        </div>
                    </div>
                </div>
            </div>
            <div className="container footer-bottom">
                <p>&copy; 2026 Global Support. All rights reserved.</p>
                <p>ISO 9001:2015 and ISO/IEC 27001:2013 Certified Org.</p>
            </div>
        </footer>
    );
};

export default UIFooter;
