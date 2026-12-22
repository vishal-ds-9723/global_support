/**
 * Organization form ka design (layout JSON) -> scoped CSS. Public form aur designer preview dono yahi use karte hain,
 * isliye jo preview me dikhe wahi live form par dikhe.
 *
 * "_m" wali keys mobile (<= 600px) ke liye hain; baaki sab desktop. Tablet (601-900px) par dono ka beech ka size.
 */

export const DEFAULT_LAYOUT = {
    logo_align: 'center',
    logo_height: 120,
    logo_height_m: 90,
    header_order: ['logo', 'banner'],
    page: {
        bg: '#ffffff',
        bg2: '#e8eef2',
        form_bg: '#ffffff',
        label_color: '#003b70',
        accent: '#8cc63f',
        input_radius: 4,
        card_radius: 12,
    },
    banner: {
        bg_type: 'solid', // solid | gradient | image
        bg: null, // null = theme color
        bg2: '#002b52',
        angle: 135,
        image: null,
        overlay: 40,
        text_color: '#ffffff',
        subtitle_color: '#8cc63f',
        badge_bg: '#8cc63f',
        badge_color: '#002b52',
        align: 'center',
        radius: 12,
        full_width: false,
        font: 'serif', // serif | sans
        pad: 56,
        pad_m: 24,
        title_size: 44,
        title_size_m: 22,
        subtitle_size: 15,
        subtitle_size_m: 10,
    },
    heading: {
        color: '#002b52',
        align: 'center',
        underline: true,
        size: 28,
        size_m: 21,
    },
    button: {
        align: 'left', // left | center | right | full
        align_m: 'full',
        bg: null, // null = theme color
        color: '#ffffff',
        radius: 4,
        width: 200,
        font_size: 16,
        pad: 14,
        uppercase: false,
    },
};

// Saved layout ko defaults ke saath milao (purane organizations ke paas kuch keys nahi hoti)
export const resolveLayout = (organization) => {
    const saved = organization?.layout || {};
    const layout = {
        ...DEFAULT_LAYOUT,
        ...saved,
        page: { ...DEFAULT_LAYOUT.page, ...(saved.page || {}) },
        banner: { ...DEFAULT_LAYOUT.banner, ...(saved.banner || {}) },
        heading: { ...DEFAULT_LAYOUT.heading, ...(saved.heading || {}) },
        button: { ...DEFAULT_LAYOUT.button, ...(saved.button || {}) },
    };
    if (!Array.isArray(layout.header_order) || layout.header_order.length !== 2) layout.header_order = DEFAULT_LAYOUT.header_order;
    return layout;
};

export const ALIGN_TO_FLEX = { left: 'flex-start', center: 'center', right: 'flex-end' };

const mid = (a, b) => Math.round((Number(a) + Number(b)) / 2);

const bannerBackground = (b, theme) => {
    const base = b.bg || theme;
    if (b.bg_type === 'gradient') return `linear-gradient(${b.angle}deg, ${base}, ${b.bg2})`;
    if (b.bg_type === 'image' && b.image) {
        const shade = `rgba(0, 0, 0, ${b.overlay / 100})`;
        return `linear-gradient(${shade}, ${shade}), url('/${b.image}') center / cover no-repeat, ${base}`;
    }
    return base;
};

const buttonWidth = (align, width) => (align === 'full' ? '100%' : `${width}px`);

/**
 * Layout se CSS string. scope = wrapper ki class (e.g. "of-12"). Saari values validated hoti hain (colors/numbers/enums).
 */
export const buildFormCss = (layout, scope, themeColor = '#003B70') => {
    const s = `.${scope}`;
    const { page: p, banner: b, heading: h, button: btn } = layout;
    const btnBg = btn.bg || themeColor;
    const bannerFont = b.font === 'sans' ? "'Instrument Sans', sans-serif" : "'Times New Roman', Times, serif";

    return `
${s} { background: linear-gradient(180deg, ${p.bg} 0%, ${p.bg2} 100%); --navy-blue: ${themeColor}; }
${s} .logo-container { justify-content: ${ALIGN_TO_FLEX[layout.logo_align]}; }
${s} .sponsor-logo { height: ${layout.logo_height}px; max-height: none; width: auto; max-width: 100%; }

${s} .registration-banner {
  background: ${bannerBackground(b, themeColor)};
  color: ${b.text_color};
  padding: ${b.pad}px 2rem;
  border-radius: ${b.full_width ? 0 : b.radius}px;
  align-items: ${ALIGN_TO_FLEX[b.align]};
  text-align: ${b.align};
  width: ${b.full_width ? '100%' : '90%'};
  max-width: ${b.full_width ? 'none' : '1000px'};
  box-sizing: border-box;
}
${s} .banner-badge { background-color: ${b.badge_bg}; color: ${b.badge_color}; }
${s} .banner-title { font-size: ${b.title_size}px; color: ${b.text_color}; font-family: ${bannerFont}; }
${s} .banner-subtitle { color: ${b.subtitle_color}; font-size: ${b.subtitle_size}px; }
${s} .banner-line { background-color: ${b.subtitle_color}; }
${s} .banner-subtitle-wrapper { justify-content: ${ALIGN_TO_FLEX[b.align]}; }

${s} .section-title { text-align: ${h.align}; }
${s} .section-title h2 { color: ${h.color}; font-size: ${h.size}px; }
${s} .section-title h2::after { background-color: ${p.accent}; display: ${h.underline ? 'block' : 'none'}; width: 60%; left: ${{ left: '0', center: '20%', right: '40%' }[h.align]}; }

${s} .registration-form { background: ${p.form_bg}; border-top-color: ${p.accent}; border-radius: ${p.card_radius}px; }
${s} .form-group label { color: ${p.label_color}; }
${s} .form-control { border-radius: ${p.input_radius}px; }

${s} .form-actions { display: flex; justify-content: ${ALIGN_TO_FLEX[btn.align] || 'stretch'}; }
${s} .btn-submit {
  background-color: ${btnBg}; color: ${btn.color}; border-radius: ${btn.radius}px;
  width: ${buttonWidth(btn.align, btn.width)}; max-width: 100%; min-width: 0;
  font-size: ${btn.font_size}px; padding: ${btn.pad}px 1.25rem;
  text-transform: ${btn.uppercase ? 'uppercase' : 'none'}; letter-spacing: ${btn.uppercase ? '1px' : 'normal'};
}
${s} .btn-submit:hover:not(:disabled) { background-color: ${btnBg}; filter: brightness(0.9); }

/* Tablet */
@media (min-width: 601px) and (max-width: 900px) {
  ${s} .sponsor-logo { height: ${mid(layout.logo_height, layout.logo_height_m)}px; }
  ${s} .registration-banner { padding: ${mid(b.pad, b.pad_m)}px 1.5rem; }
  ${s} .banner-title { font-size: ${mid(b.title_size, b.title_size_m)}px; }
  ${s} .banner-subtitle { font-size: ${mid(b.subtitle_size, b.subtitle_size_m)}px; }
  ${s} .section-title h2 { font-size: ${mid(h.size, h.size_m)}px; }
}

/* Mobile */
@media (max-width: 600px) {
  ${s} .sponsor-logo { height: ${layout.logo_height_m}px; width: auto; }
  ${s} .registration-banner { padding: ${b.pad_m}px 1rem; width: ${b.full_width ? '100%' : '94%'}; border-radius: ${b.full_width ? 0 : Math.min(b.radius, 12)}px; }
  ${s} .banner-title { font-size: ${b.title_size_m}px; }
  ${s} .banner-subtitle { font-size: ${b.subtitle_size_m}px; }
  ${s} .section-title h2 { font-size: ${h.size_m}px; }
  ${s} .registration-form { border-radius: 0; }
  ${s} .form-actions { justify-content: ${ALIGN_TO_FLEX[btn.align_m] || 'stretch'}; }
  ${s} .btn-submit { width: ${buttonWidth(btn.align_m, btn.width)}; }
}
`;
};

export const scopeClass = (organization) => `of-${organization?.id ?? organization?.slug ?? 'preview'}`;

// Preview ke devices (mobile pehle, kyunki form zyada tar phone par khulega)
export const DEVICES = [
    { id: 'iphone-se', label: 'iPhone SE', width: 375, height: 667, kind: 'mobile' },
    { id: 'iphone-14', label: 'iPhone 14 / 15', width: 390, height: 844, kind: 'mobile' },
    { id: 'iphone-pro-max', label: 'iPhone Pro Max', width: 430, height: 932, kind: 'mobile' },
    { id: 'pixel-7', label: 'Google Pixel 7', width: 412, height: 915, kind: 'mobile' },
    { id: 'galaxy-s', label: 'Samsung Galaxy S', width: 360, height: 800, kind: 'mobile' },
    { id: 'small-android', label: 'Small Android', width: 320, height: 640, kind: 'mobile' },
    { id: 'ipad-mini', label: 'iPad Mini', width: 768, height: 1024, kind: 'tablet' },
    { id: 'laptop', label: 'Laptop', width: 1280, height: 800, kind: 'desktop' },
    { id: 'desktop', label: 'Desktop', width: 1440, height: 900, kind: 'desktop' },
];

export const isMobileWidth = (width) => width <= 600;
