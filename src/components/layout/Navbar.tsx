import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const Navbar: React.FC = () => {
    const { user } = useAuth();

    return (
        <nav className="navbar fixed w-full top-0" style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: 'var(--spacing-md)',
            backgroundColor: 'var(--surface-color)',
            boxShadow: 'var(--shadow-sm)',
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            zIndex: 1000,
            height: '70px',
            boxSizing: 'border-box'
        }}>
            <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 'bold', fontSize: '1.25rem', color: 'var(--primary-color)' }}>
                <Home size={24} />
                <span>عقاراتي</span>
            </Link>

            <div style={{ display: 'flex', gap: '16px' }}>
                <Link to="/listings" style={{ fontWeight: '500' }}>المعروضات</Link>
                {user && <Link to="/dashboard" style={{ fontWeight: '500', color: 'var(--secondary-color)' }}>لوحة التحكم</Link>}
            </div>
        </nav>
    );
};

export default Navbar;
