import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
    MapPin,
    ArrowRight,
    FileCheck2,
    Factory,
    Users,
    ReceiptText,
    FileText,
    ShieldCheck,
    Briefcase,
    HardHat,
    CalendarCheck,
    Wallet,
    Landmark,
    ShieldPlus,
    Award,
    Building2,
    ScrollText,
    ListChecks,
} from 'lucide-react';

const SERVICES = [
    {
        title: 'PF, ESIC & Payroll Support',
        description: 'PF challans, ECR, ESIC challans, contribution history, payroll records and employee compliance documents.',
        Icon: FileCheck2,
        accent: '#0c5798',
    },
    {
        title: 'Factory Licence & Department Liaison',
        description: 'Factory licence support, government coordination, labour department matters and documentation follow-up.',
        Icon: Factory,
        accent: '#08763f',
    },
    {
        title: 'HR Consultancy & Training',
        description: 'HR service support, employee records, contractor documentation, manpower supply and compliance guidance.',
        Icon: Users,
        accent: '#2563eb',
    },
    {
        title: 'GST, Accounting & IT Return Support',
        description: 'Business support for GST, billing, accounting, IT returns and related records.',
        Icon: ReceiptText,
        accent: '#0f766e',
    },
    {
        title: 'Documentation & Legal Drafting',
        description: 'Drafting, statutory documentation, computerized records and digital signature certificate support.',
        Icon: FileText,
        accent: '#4f46e5',
    },
    {
        title: 'Food and Drug Licence',
        description: 'Application support, renewal follow-up, department coordination and documentation for food and drug licence compliance.',
        Icon: ShieldCheck,
        accent: '#059669',
    },
    {
        title: '3rd Party Payroll Management',
        description: 'Third party payroll processing, salary records, payslips, attendance coordination and statutory deduction support.',
        Icon: Briefcase,
        accent: '#0369a1',
    },
    {
        title: 'BOCW Act Compliance',
        description: 'Support for Building and Other Construction Workers Act registration, records, returns and department compliance matters.',
        Icon: HardHat,
        accent: '#b45309',
    },
];
import UIHeader from '../components/UIHeader';
import UIFooter from '../components/UIFooter';
import { LAW_CODES, LawCodeIcon } from '../components/LawCodeBadge';

const MONTHLY_DOCUMENTS = [
    { tag: 'Attendance', title: 'Attendance register', Icon: CalendarCheck, accent: '#08763f' },
    { tag: 'Salary', title: 'Salary register and salary payslips', Icon: Wallet, accent: '#0c5798' },
    { tag: 'Bank', title: 'Bank transfer details', Icon: Landmark, accent: '#07365f' },
    { tag: 'PF', title: 'PF challan and ECR', Icon: FileCheck2, accent: '#0f766e' },
    { tag: 'ESIC', title: 'ESIC paid challan and contribution history', Icon: ShieldPlus, accent: '#2563eb' },
    { tag: 'Bonus', title: 'Bonus, annual and half-yearly returns', Icon: Award, accent: '#b45309' },
    { tag: 'Tax', title: 'Professional tax challan', Icon: ReceiptText, accent: '#4f46e5' },
    { tag: 'ER', title: 'Employment office returns', Icon: Building2, accent: '#059669' },
];

const LEGAL_UPDATES = [
    {
        title: 'Gazette Notifications',
        description: 'Government notifications can change compliance duties by date, location, department or employee coverage.',
        Icon: ScrollText,
        accent: '#0c5798',
    },
    {
        title: 'Applicability Review',
        description: 'Businesses need to confirm whether PF, ESIC, labour or factory requirements apply to their area and workforce.',
        Icon: MapPin,
        accent: '#08763f',
    },
    {
        title: 'Employer Action',
        description: 'Once a rule applies, records, registrations, challans, contribution history and returns must be updated on time.',
        Icon: ListChecks,
        accent: '#07365f',
    },
    {
        title: 'Verified Guidance',
        description: 'Before acting on a notification, the official source and exact wording should be checked carefully.',
        Icon: ShieldCheck,
        accent: '#0f766e',
    },
];

const INDUSTRIES_SERVED = [
    { num: '01', title: 'Factories', Icon: Factory, accent: '#0c5798' },
    { num: '02', title: 'Contractors', Icon: HardHat, accent: '#08763f' },
    { num: '03', title: 'SMEs and MSMEs', Icon: Briefcase, accent: '#07365f' },
    { num: '04', title: 'Manufacturing units', Icon: Building2, accent: '#0f766e' },
    { num: '05', title: 'Service companies', Icon: Users, accent: '#2563eb' },
    { num: '06', title: 'Employers with statutory filing needs', Icon: FileCheck2, accent: '#b45309' },
];

const Home = () => {
    const location = useLocation();
    const [currentSlide, setCurrentSlide] = useState(0);
    const [codeStats, setCodeStats] = useState(null);
    const whatsappRef = useRef(null);

    useEffect(() => {
        let alive = true;
        axios.get('/api/documents/stats')
            .then((res) => {
                if (alive && res.data?.data) {
                    setCodeStats(res.data.data);
                }
            })
            .catch(() => {});
        return () => { alive = false; };
    }, []);

    // Scroll to section when navigating from another page (e.g. /login -> /#services)
    useEffect(() => {
        if (!location.hash) return;
        const id = location.hash.slice(1);
        const timer = setTimeout(() => {
            document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
        return () => clearTimeout(timer);
    }, [location.hash]);

    // Auto-advance hero carousel (resets timer when user clicks 1 / 2 / 3)
    useEffect(() => {
        const timer = setTimeout(() => {
            setCurrentSlide((prev) => (prev + 1) % 3);
        }, 6000);
        return () => clearTimeout(timer);
    }, [currentSlide]);

    // Keep WhatsApp floating button docked above the footer when scrolled near bottom
    useEffect(() => {
        let rafId = null;

        const updateWhatsappPosition = () => {
            const btn = whatsappRef.current;
            const footer = document.querySelector('.site-footer');
            if (!btn) return;

            const baseBottom = window.innerWidth <= 768 ? 16 : 20;
            if (!footer) {
                btn.style.bottom = `${baseBottom}px`;
                return;
            }

            const footerTop = footer.getBoundingClientRect().top;
            const overlap = window.innerHeight - footerTop;
            btn.style.bottom = `${Math.max(baseBottom, overlap + 14)}px`;
        };

        const onScrollOrResize = () => {
            if (rafId) cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(updateWhatsappPosition);
        };

        updateWhatsappPosition();
        window.addEventListener('scroll', onScrollOrResize, { passive: true });
        window.addEventListener('resize', onScrollOrResize, { passive: true });

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', onScrollOrResize);
            window.removeEventListener('resize', onScrollOrResize);
        };
    }, []);

    return (
        <div className="home-page">
            <UIHeader />

            <main id="home">
                {/* Hero Section */}
                <section className="hero">
                    <div className="hero__inner">
                        <div className="hero__slider" aria-label="Global Support service highlights">
                            <div
                                className="hero__track"
                                style={{
                                    transform: `translateX(-${currentSlide * 33.3333}%)`,
                                    transition: 'transform 0.6s ease-in-out',
                                    display: 'flex',
                                    width: '300%'
                                }}
                            >
                                {/* Slide 1 */}
                                <article className="hero__slide" style={{ width: '33.3333%' }}>
                                    <div className="hero__content">
                                        <p className="eyebrow">Labour law, HR records, PF, ESIC, GST and factory support</p>
                                        <h1>Compliance Support for Employers, Factories & Businesses</h1>
                                        <p className="hero__lead">
                                            Global Support helps organizations manage labour law compliance, PF, ESIC, factory licence,
                                            payroll records, statutory returns, documentation and government department coordination.
                                        </p>
                                        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '1rem' }}>
                                            {/* <Link to="/qr" className="btn-primary" style={{ display: 'inline-block', backgroundColor: '#08763f', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '6px', fontWeight: '600', textDecoration: 'none' }}>
                                                Register for Seminar
                                            </Link> */}
                                            <a href="#services" style={{ display: 'inline-block', backgroundColor: 'transparent', color: '#07365f', border: '2px solid #07365f', padding: '0.75rem 1.5rem', borderRadius: '6px', fontWeight: '600', textDecoration: 'none' }}>
                                                Explore Services
                                            </a>
                                        </div>
                                    </div>
                                    <div className="hero__visual" aria-hidden="true">
                                        <svg viewBox="0 0 620 320" role="img">
                                            <rect x="86" y="34" width="280" height="224" fill="#ffffff" stroke="#c9d5df" strokeWidth="2"></rect>
                                            <rect x="86" y="34" width="280" height="42" fill="#0c5798"></rect>
                                            <rect x="118" y="108" width="126" height="11" fill="#07365f"></rect>
                                            <rect x="118" y="142" width="208" height="8" fill="#d9e0e7"></rect>
                                            <rect x="118" y="168" width="176" height="8" fill="#d9e0e7"></rect>
                                            <rect x="118" y="194" width="196" height="8" fill="#d9e0e7"></rect>
                                            <path d="M133 232l15 15 30-38" fill="none" stroke="#08763f" strokeWidth="9"></path>
                                            <rect x="382" y="98" width="140" height="128" fill="#eef6ee" stroke="#b7cabb" strokeWidth="2"></rect>
                                            <path d="M415 137h74M415 166h74M415 195h52" stroke="#08763f" strokeWidth="8"></path>
                                        </svg>
                                    </div>
                                </article>

                                {/* Slide 2 */}
                                <article className="hero__slide" style={{ width: '33.3333%' }}>
                                    <div className="hero__content">
                                        <p className="eyebrow">Attendance, salary, challans, ECR and returns</p>
                                        <h1>Monthly Records Kept Ready for Review</h1>
                                        <p className="hero__lead">
                                            From attendance registers and salary records to PF challans, ESIC contribution history
                                            and employment returns, the monthly compliance file stays organized.
                                        </p>
                                        <div style={{ marginTop: '1.5rem' }}>
                                            <a href="#monthly" style={{ display: 'inline-block', backgroundColor: '#07365f', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '6px', fontWeight: '600', textDecoration: 'none' }}>
                                                View Monthly Workflow
                                            </a>
                                        </div>
                                    </div>
                                    <div className="hero__visual" aria-hidden="true">
                                        <svg viewBox="0 0 620 320" role="img">
                                            <rect x="90" y="48" width="440" height="218" fill="#ffffff" stroke="#c9d5df" strokeWidth="2"></rect>
                                            <rect x="90" y="48" width="440" height="40" fill="#07365f"></rect>
                                            <path d="M130 122h360M130 164h360M130 206h360M214 90v176M338 90v176" stroke="#d9e0e7" strokeWidth="2"></path>
                                            <rect x="128" y="121" width="48" height="12" fill="#08763f"></rect>
                                            <rect x="250" y="162" width="62" height="12" fill="#0c5798"></rect>
                                            <rect x="374" y="204" width="74" height="12" fill="#08763f"></rect>
                                            <path d="M468 236l13 13 25-32" fill="none" stroke="#08763f" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"></path>
                                        </svg>
                                    </div>
                                </article>

                                {/* Slide 3 */}
                                <article className="hero__slide" style={{ width: '33.3333%' }}>
                                    <div className="hero__content">
                                        <p className="eyebrow">Gazette notifications and applicability changes</p>
                                        <h1>Legal Updates Turn Into Clear Employer Action</h1>
                                        <p className="hero__lead">
                                            When rules change by date, district or department, Global Support helps businesses understand
                                            what records, registrations, payments and filings need attention.
                                        </p>
                                        <div style={{ marginTop: '1.5rem' }}>
                                            <a href="#updates" style={{ display: 'inline-block', backgroundColor: '#07365f', color: '#fff', padding: '0.75rem 1.5rem', borderRadius: '6px', fontWeight: '600', textDecoration: 'none' }}>
                                                Read Legal Updates
                                            </a>
                                        </div>
                                    </div>
                                    <div className="hero__visual" aria-hidden="true">
                                        <svg viewBox="0 0 620 320" role="img">
                                            <rect x="112" y="38" width="250" height="238" fill="#ffffff" stroke="#c9d5df" strokeWidth="2"></rect>
                                            <rect x="144" y="78" width="118" height="12" fill="#07365f"></rect>
                                            <rect x="144" y="116" width="178" height="8" fill="#d9e0e7"></rect>
                                            <rect x="144" y="144" width="158" height="8" fill="#d9e0e7"></rect>
                                            <rect x="144" y="172" width="178" height="8" fill="#d9e0e7"></rect>
                                            <rect x="144" y="200" width="124" height="8" fill="#d9e0e7"></rect>
                                            <rect x="388" y="100" width="120" height="92" fill="#eef6ee" stroke="#b7cabb" strokeWidth="2"></rect>
                                            <path d="M420 132h56M420 160h56" stroke="#08763f" strokeWidth="8"></path>
                                            <path d="M342 234h144" stroke="#0c5798" strokeWidth="12" strokeLinecap="round"></path>
                                            <path d="M466 214l26 20-26 20" fill="none" stroke="#0c5798" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round"></path>
                                        </svg>
                                    </div>
                                </article>
                            </div>
                            <div className="hero__dots" aria-label="Choose hero slide">
                                <button className={currentSlide === 0 ? 'is-active' : ''} type="button" aria-label="Show compliance support slide" onClick={() => setCurrentSlide(0)}>1</button>
                                <button className={currentSlide === 1 ? 'is-active' : ''} type="button" aria-label="Show monthly records slide" onClick={() => setCurrentSlide(1)}>2</button>
                                <button className={currentSlide === 2 ? 'is-active' : ''} type="button" aria-label="Show legal updates slide" onClick={() => setCurrentSlide(2)}>3</button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Labour Codes Section */}
                <section className="code-strip" id="law-codes" aria-label="Law codes">
                    <div className="container code-strip__inner">
                        <div className="code-strip__heading">
                            <h2>Law Codes</h2>
                            <p>Compliance support aligned with current wage, social security, safety and industrial relations requirements.</p>
                        </div>
                        <div className="code-logos">
                            {LAW_CODES.map((code, index) => {
                                const docCount = codeStats?.[code.statKey] ?? 0;
                                return (
                                    <Link
                                        key={code.key}
                                        className={`code-logo-card code-logo-card--${code.key}`}
                                        to={code.to}
                                        style={{
                                            '--code-accent': code.accent,
                                            '--card-delay': `${index * 90}ms`,
                                        }}
                                    >
                                        <div className="code-logo-card__icon">
                                            <LawCodeIcon codeKey={code.key} size={76} />
                                        </div>
                                        <div className="code-logo-card__body">
                                            <span className="code-logo-card__eyebrow">Labour Code &middot; {code.year}</span>
                                            <h3 className="code-logo-card__title">{code.name}</h3>
                                            <p className="code-logo-card__desc">{code.description}</p>
                                        </div>
                                        <div className="code-logo-card__footer">
                                            <span className="code-logo-card__count">
                                                {docCount > 0
                                                    ? `${docCount} ${docCount === 1 ? 'Resource' : 'Resources'}`
                                                    : 'Read Overview'}
                                            </span>
                                            <span className="code-logo-card__arrow-btn" aria-hidden="true">
                                                <ArrowRight size={15} />
                                            </span>
                                        </div>
                                    </Link>
                                );
                            })}
                        </div>
                    </div>
                </section>

                {/* About Section */}
                <section className="section section--plain about-section" id="about">
                    <div className="container about-intro">
                        <div>
                            <h2>About Global Support</h2>
                        </div>
                        <div className="copy-block">
                            <p>
                                Practical compliance support for day-to-day employer responsibilities. Global Support works with
                                businesses that need regular statutory records, payroll documents, returns, challans, licence
                                support and liaison with government departments. The focus is simple: keep documentation accurate,
                                timely and ready when required.
                            </p>
                            <p>
                                The firm is represented by <strong>Dr. Nimesh B. Patel</strong>, B.Com, NCC(C), MSW, Ph.D, LLB, with office
                                presence in Vapi and branch details in Umbergaon.
                            </p>
                        </div>
                    </div>
                    <div className="container visual-band" aria-label="Global Support visual material">
                        <div className="visual-card">
                            <img
                                src="/assets/images/consultation-clear-next-steps.png"
                                alt="Compliance consultant reviewing checklist documents with a business owner"
                            />
                            <h3>Consultation with clear next steps</h3>
                            <p>Rules, records and filings are reviewed in practical language before action is taken.</p>
                        </div>
                        <div className="visual-card">
                            <img
                                src="/assets/images/department-liaison-documentation.png"
                                alt="Compliance consultant submitting organized documents to a department official"
                            />
                            <h3>Department liaison and documentation</h3>
                            <p>Factory, labour, PF, ESIC, GST and related paperwork are handled with proper records.</p>
                        </div>
                    </div>
                </section>

                {/* Services Section */}
                <section className="section section--plain" id="services">
                    <div className="container">
                        <div className="section-heading services-heading">
                            <h2>Services</h2>
                            <p>Labour Law & Statutory Compliance</p>
                        </div>
                        <div className="service-table" role="list">
                            {SERVICES.map(({ title, description, Icon, accent }, index) => (
                                <article
                                    key={title}
                                    className="service-row"
                                    role="listitem"
                                    style={{
                                        '--service-accent': accent,
                                        '--service-delay': `${index * 60}ms`,
                                    }}
                                >
                                    <span className="service-icon" aria-hidden="true">
                                        <Icon size={28} strokeWidth={1.9} />
                                    </span>
                                    <h3>{title}</h3>
                                    <p>{description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Monthly Compliance Section */}
                <section className="section section--plain" id="monthly">
                    <div className="container monthly-section">
                        <div className="monthly-intro">
                            <h2>Monthly Records & Returns</h2>
                            <p>
                                Every month, employers need records that match payroll, attendance, PF, ESIC and return filing
                                requirements. Global Support organizes this work into a practical monthly compliance pack.
                            </p>
                        </div>
                        <div className="monthly-showcase">
                            <figure className="monthly-image">
                                <img
                                    src="/assets/images/monthly-records-returns.png"
                                    alt="Consultant reviewing monthly compliance documents, registers and returns"
                                />
                                <figcaption>Monthly compliance files arranged for payroll, PF, ESIC and statutory review.</figcaption>
                            </figure>
                            <div className="monthly-documents" aria-label="Monthly compliance checklist">
                                <h3>Typical monthly documents handled</h3>
                                <ul className="document-grid">
                                    {MONTHLY_DOCUMENTS.map(({ tag, title, Icon, accent }, index) => (
                                        <li
                                            key={tag}
                                            style={{
                                                '--doc-accent': accent,
                                                '--doc-delay': `${index * 55}ms`,
                                            }}
                                        >
                                            <span className="doc-card__icon" aria-hidden="true">
                                                <Icon size={21} strokeWidth={1.9} />
                                            </span>
                                            <span className="doc-card__tag">{tag}</span>
                                            <p className="doc-card__title">{title}</p>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Legal Updates Section */}
                <section className="section section--plain" id="updates">
                    <div className="container legal-section">
                        <div className="legal-intro">
                            <h2>Legal Updates</h2>
                            <p>Government Notifications & Compliance Updates</p>
                        </div>
                        <div className="legal-cards">
                            {LEGAL_UPDATES.map(({ title, description, Icon, accent }, index) => (
                                <article
                                    key={title}
                                    className="legal-card"
                                    style={{
                                        '--legal-accent': accent,
                                        '--legal-delay': `${index * 65}ms`,
                                    }}
                                >
                                    <span className="legal-icon" aria-hidden="true">
                                        <Icon size={26} strokeWidth={1.9} />
                                    </span>
                                    <h3>{title}</h3>
                                    <p>{description}</p>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Industries Served */}
                <section className="section section--plain industries-section">
                    <div className="container industries-wrap">
                        <div className="industries-intro">
                            <h2>Industries Served</h2>
                            <p>For employers who cannot treat compliance casually.</p>
                        </div>
                        <figure className="industries-visual">
                            <img
                                src="/assets/images/industries-served.png"
                                alt="Factory, office and business professionals reviewing compliance documents"
                            />
                        </figure>
                        <div className="industry-list">
                            {INDUSTRIES_SERVED.map(({ num, title, Icon, accent }, index) => (
                                <article
                                    key={num}
                                    className="industry-card"
                                    style={{
                                        '--industry-accent': accent,
                                        '--industry-delay': `${index * 60}ms`,
                                    }}
                                >
                                    <span className="industry-card__icon" aria-hidden="true">
                                        <Icon size={24} strokeWidth={1.9} />
                                    </span>
                                    <span className="industry-card__num">{num}</span>
                                    <h3>{title}</h3>
                                </article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section className="contact" id="contact">
                    <div className="container contact-wrap">
                        <div className="contact-intro">
                            <h2>Contact Global Support</h2>
                            <p>
                                Share the compliance work you need handled: PF, ESIC, labour law records, factory licence,
                                monthly returns, GST support, manpower or documentation.
                            </p>
                        </div>
                        <div className="contact-office-grid">
                            <article className="main-office-card">
                                <span>Main Office</span>
                                <h3>Vapi</h3>
                                <p>Office No. 302, 3rd Floor, Girnar Khushboo Plaza, Above The Mehsana Urban Bank, Nr. Vishal Mega Mart, GIDC, Vapi, Gujarat - 396 195</p>
                                <div className="office-meta">
                                    <div className="office-meta__group">
                                        <h4>Office Number</h4>
                                        <div className="office-meta__links">
                                            <a href="tel:+919429101100">+91 94291 01100</a>
                                        </div>
                                    </div>
                                    <div className="office-meta__group">
                                        <h4>Contact Number</h4>
                                        <div className="office-meta__links">
                                            <a href="tel:+919227113222">+91 92271 13222</a>
                                        </div>
                                    </div>
                                    <div className="office-meta__group">
                                        <h4>Email</h4>
                                        <div className="office-meta__links">
                                            <a href="mailto:globalvapis@gmail.com">globalvapis@gmail.com</a>
                                        </div>
                                    </div>
                                </div>
                            </article>
                            <aside className="office-locations-card">
                                <h3>Office Locations</h3>
                                <p>Global Support provides compliance coordination and documentation support across these office locations.</p>
                                <div className="office-location-list" aria-label="Office locations">
                                    {['Vapi', 'Umbergaon', 'Surat', 'Vadodara'].map((city) => (
                                        <div key={city} className="office-location-chip">
                                            <MapPin size={17} className="office-location-chip__icon" aria-hidden="true" />
                                            <span>{city}</span>
                                        </div>
                                    ))}
                                </div>
                            </aside>
                        </div>

                    </div>
                </section>
            </main>

            {/* WhatsApp Floating Button - Right Side */}
            <a
                ref={whatsappRef}
                href="https://wa.me/919429101100"
                target="_blank"
                rel="noopener noreferrer"
                className="whatsapp-float"
                aria-label="Chat on WhatsApp"
            >
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51h-.573c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
            </a>



            <UIFooter />
        </div>
    );
};

export default Home;
