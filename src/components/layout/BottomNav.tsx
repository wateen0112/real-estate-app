import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Search, LayoutDashboard } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const BottomNav: React.FC = () => {
    const { user } = useAuth();

    return (
        <div className="bottom-nav">
            <nav style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: 'var(--surface-color)',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'center',
                padding: '10px 0',
                zIndex: 100,
                boxShadow: '0 -2px 10px rgba(0,0,0,0.05)'
            }}>
                <NavLink
                    to="/"
                    className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: 'none' }}
                >
                    {({ isActive }) => (
                        <>
                            <Home size={24} color={isActive ? 'var(--primary-color)' : 'currentColor'} />
                            <span style={{ color: isActive ? 'var(--primary-color)' : 'inherit' }}>الرئيسية</span>
                        </>
                    )}
                </NavLink>

                <NavLink
                    to="/listings"
                    className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
                    style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: 'none' }}
                >
                    {({ isActive }) => (
                        <>
                            <Search size={24} color={isActive ? 'var(--primary-color)' : 'currentColor'} />
                            <span style={{ color: isActive ? 'var(--primary-color)' : 'inherit' }}>بحث</span>
                        </>
                    )}
                </NavLink>

                {user && (
                    <NavLink
                        to="/dashboard"
                        className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
                        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', fontSize: '0.8rem', color: 'var(--text-secondary)', textDecoration: 'none' }}
                    >
                        {({ isActive }) => (
                            <>
                                <LayoutDashboard size={24} color={isActive ? 'var(--primary-color)' : 'currentColor'} />
                                <span style={{ color: isActive ? 'var(--primary-color)' : 'inherit' }}>إدارتي</span>
                            </>
                        )}
                    </NavLink>
                )}
            </nav>
            {/* Spacer to prevent content from being hidden behind bar */}
            <div style={{ height: '70px' }}></div>
        </div>
    );
};

export default BottomNav;
