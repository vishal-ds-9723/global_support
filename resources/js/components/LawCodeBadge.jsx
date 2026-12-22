import React from 'react';

export const LAW_CODES = [
    {
        key: 'wages',
        statKey: 'code_on_wages',
        title: 'Code on Wages 2019',
        name: 'Code on Wages',
        description: 'Minimum wages, bonus, salary registers and payment records.',
        year: '2019',
        accent: '#ea580c',
        to: '/code-on-wages-2019',
        icon: '/assets/images/codes/icons/wages.png',
    },
    {
        key: 'social-security',
        statKey: 'social_security',
        title: 'Code on Social Security 2020',
        name: 'Code on Social Security',
        description: 'PF, ESIC contributions, gratuity and employee coverage.',
        year: '2020',
        accent: '#7e22ce',
        to: '/code-on-social-security-2020',
        icon: '/assets/images/codes/icons/social-security.png',
    },
    {
        key: 'osh',
        statKey: 'osh_code',
        title: 'Occupational Safety, Health and Working Conditions Code 2020',
        name: 'Occupational Safety, Health & Working Conditions',
        description: 'Workplace safety, working hours and contractor compliance.',
        year: '2020',
        accent: '#15803d',
        to: '/occupational-safety-health-working-conditions-2020',
        icon: '/assets/images/codes/icons/osh.png',
    },
    {
        key: 'industrial-relations',
        statKey: 'ir_code',
        title: 'Industrial Relations Code 2020',
        name: 'Industrial Relations Code',
        description: 'Standing orders, employment terms and dispute records.',
        year: '2020',
        accent: '#dc2626',
        to: '/industrial-relations-code-2020',
        icon: '/assets/images/codes/icons/industrial-relations.png',
    },
];

const ICON_MAP = Object.fromEntries(LAW_CODES.map((c) => [c.key, c.icon]));

export const LawCodeIcon = ({ codeKey, size = 76, className = '', alt = '' }) => {
    const src = ICON_MAP[codeKey];
    if (!src) return null;

    return (
        <img
            src={src}
            alt={alt}
            width={size}
            height={size}
            className={className}
            style={{
                width: `${size}px`,
                height: `${size}px`,
                objectFit: 'contain',
                display: 'block',
                flexShrink: 0,
            }}
        />
    );
};

export default LawCodeIcon;
