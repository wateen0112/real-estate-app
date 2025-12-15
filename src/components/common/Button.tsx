import React, { type ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'outline';
    size?: 'sm' | 'md' | 'lg';
    fullWidth?: boolean;
}

const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    size = 'md',
    fullWidth = false,
    style,
    ...props
}) => {
    const baseStyle: React.CSSProperties = {
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: 'var(--radius-md)',
        fontWeight: '600',
        cursor: 'pointer',
        border: 'none',
        transition: 'all 0.2s',
        ...style
    };

    const variants = {
        primary: { backgroundColor: 'var(--primary-color)', color: '#fff' },
        secondary: { backgroundColor: 'var(--secondary-color)', color: '#fff' },
        danger: { backgroundColor: 'var(--danger-color)', color: '#fff' },
        outline: { backgroundColor: 'transparent', border: '1px solid var(--primary-color)', color: 'var(--primary-color)' }
    };

    const sizes = {
        sm: { padding: '0.25rem 0.5rem', fontSize: '0.875rem' },
        md: { padding: '0.5rem 1rem', fontSize: '1rem' },
        lg: { padding: '0.75rem 1.5rem', fontSize: '1.125rem' }
    };

    return (
        <button
            style={{
                ...baseStyle,
                ...variants[variant],
                ...sizes[size],
                width: fullWidth ? '100%' : 'auto',
                opacity: props.disabled ? 0.6 : 1,
                pointerEvents: props.disabled ? 'none' : 'auto'
            }}
            {...props}
        >
            {children}
        </button>
    );
};

export default Button;
