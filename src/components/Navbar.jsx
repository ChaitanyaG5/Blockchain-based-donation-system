import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Wallet, Menu, X, User, Database } from 'lucide-react';
import { connectWallet } from '../services/web3Service';
import { db } from '../services/db';

const Navbar = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [wallet, setWallet] = useState(null);
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Check if user (donor or NGO) is logged in
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const userData = JSON.parse(storedUser);
                setUser(userData);
            } catch (e) {
                setUser(null);
            }
        }

        // Listen for storage changes (logout from other tabs/windows)
        const handleStorageChange = () => {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch (e) {
                    setUser(null);
                }
            } else {
                setUser(null);
            }
        };

        window.addEventListener('storage', handleStorageChange);
        return () => window.removeEventListener('storage', handleStorageChange);
    }, []);

    const handleConnect = async () => {
        const result = await connectWallet();
        if (result.connected) {
            setWallet(result.address);
        }
    };

    return (
        <nav className="navbar" style={{
            padding: '1rem 2rem',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(10px)',
            position: 'sticky',
            top: 0,
            zIndex: 100,
            borderBottom: '1px solid var(--color-border)'
        }}>
            <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-primary)' }}>
                    <Heart fill="var(--color-primary)" /> Madad Saathi
                </Link>

                {/* Desktop Menu */}
                <div className="desktop-menu" style={{ display: 'flex', gap: '2rem', alignItems: 'center' }}>
                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            {user.role === 'donor' && (
                                <Link to="/donor/history" style={{ fontWeight: 500, color: 'var(--color-primary)' }}>Transaction History</Link>
                            )}
                            {user.role === 'ngo' && (
                                <Link to="/ngo/dashboard" style={{ fontWeight: 500, color: 'var(--color-primary)' }}>Dashboard</Link>
                            )}
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-primary-dark)', fontWeight: 600 }}>
                                <User size={18} /> {user.name}
                            </div>
                            <button
                                onClick={() => {
                                    localStorage.removeItem('user');
                                    setUser(null);
                                    window.location.href = '/'; // Redirect to home after logout
                                }}
                                className="btn"
                                style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', border: '1px solid currentColor' }}
                            >
                                Logout
                            </button>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                            <Link to="/explorer" style={{ fontWeight: 500, color: 'var(--color-primary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                <Database size={16} /> Ledger
                            </Link>
                            <span style={{ color: 'var(--color-border)' }}>|</span>
                            <Link to="/donor/login" style={{ fontWeight: 500 }}>Login</Link>
                            <Link to="/register" style={{ fontWeight: 500 }}>Register</Link>
                            <span style={{ color: 'var(--color-border)' }}>|</span>
                            <Link to="/ngo/login" style={{ fontWeight: 500 }}>NGO Login</Link>
                            <span style={{ color: 'var(--color-border)' }}>|</span>
                            <Link to="/admin/login" style={{ fontWeight: 500 }}>Admin</Link>
                        </div>
                    )}

                    <button
                        onClick={handleConnect}
                        className="btn btn-primary"
                        style={{ fontSize: '0.9rem', padding: '0.5rem 1.25rem' }}
                    >
                        {wallet ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Wallet size={16} /> {wallet.substring(0, 6)}...
                            </span>
                        ) : 'Connect Wallet'}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
