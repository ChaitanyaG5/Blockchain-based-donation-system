import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, FileText, TrendingUp, Package, CreditCard, Smartphone, Coins, Truck, LogOut } from 'lucide-react';

const AdminDashboard = () => {
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await fetch('http://localhost:5000/api/admin/dashboard');
                const data = await response.json();

                if (response.ok) {
                    setDashboardData(data);
                } else {
                    setError(data.message || 'Failed to fetch dashboard data');
                }
            } catch (error) {
                setError('Network error. Please try again.');
            } finally {
                setLoading(false);
            }
        };

        // Check if admin is logged in
        const admin = localStorage.getItem('admin');
        if (!admin) {
            navigate('/admin/login');
            return;
        }

        fetchDashboardData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('admin');
        navigate('/');
    };

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div>Loading dashboard...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div style={{ color: 'red' }}>{error}</div>
            </div>
        );
    }

    const { totalUsers, donorCount, ngoCount, transactions, stats } = dashboardData;

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
            {/* Header */}
            <div style={{
                background: 'white',
                borderBottom: '1px solid var(--color-border)',
                padding: '1rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
            }}>
                <h1 style={{ color: 'var(--color-primary)' }}>Admin Dashboard</h1>
                <button
                    onClick={handleLogout}
                    className="btn"
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: 'var(--color-error)',
                        color: 'white'
                    }}
                >
                    <LogOut size={16} />
                    Logout
                </button>
            </div>

            <div style={{ padding: '2rem' }}>
                {/* Stats Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1rem',
                    marginBottom: '2rem'
                }}>
                    <div className="card" style={{ textAlign: 'center' }}>
                        <Users size={32} color="var(--color-primary)" style={{ margin: '0 auto 1rem' }} />
                        <h3>{totalUsers}</h3>
                        <p style={{ color: 'var(--color-text-muted)' }}>Total Users</p>
                        <small>Donors: {donorCount} | NGOs: {ngoCount}</small>
                    </div>

                    <div className="card" style={{ textAlign: 'center' }}>
                        <TrendingUp size={32} color="var(--color-secondary)" style={{ margin: '0 auto 1rem' }} />
                        <h3>₹{stats.totalAmount.toLocaleString()}</h3>
                        <p style={{ color: 'var(--color-text-muted)' }}>Total Donations</p>
                    </div>

                    <div className="card" style={{ textAlign: 'center' }}>
                        <FileText size={32} color="var(--color-accent)" style={{ margin: '0 auto 1rem' }} />
                        <h3>{transactions.length}</h3>
                        <p style={{ color: 'var(--color-text-muted)' }}>Total Transactions</p>
                    </div>
                </div>

                {/* Donation Methods Stats */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginBottom: '1rem' }}>Donation Methods</h2>
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                        gap: '1rem'
                    }}>
                        <div style={{ textAlign: 'center' }}>
                            <Coins size={24} color="var(--color-primary)" style={{ margin: '0 auto 0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.cryptoCount}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Crypto</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <Smartphone size={24} color="var(--color-secondary)" style={{ margin: '0 auto 0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.upiCount}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>UPI</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <CreditCard size={24} color="var(--color-accent)" style={{ margin: '0 auto 0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.bankCount}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Bank Transfer</div>
                        </div>
                        <div style={{ textAlign: 'center' }}>
                            <Truck size={24} color="var(--color-success)" style={{ margin: '0 auto 0.5rem' }} />
                            <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{stats.goodsCount}</div>
                            <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>Goods</div>
                        </div>
                    </div>
                </div>

                {/* Transaction Ledger */}
                <div className="card">
                    <h2 style={{ marginBottom: '1rem' }}>Transaction Ledger</h2>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ background: '#f1f5f9' }}>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Date</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Donor</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>NGO</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Amount</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Method</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>Description</th>
                                    <th style={{ padding: '0.75rem', textAlign: 'left', borderBottom: '1px solid var(--color-border)' }}>TX Hash</th>
                                </tr>
                            </thead>
                            <tbody>
                                {transactions.map((tx) => (
                                    <tr key={tx._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '0.75rem' }}>
                                            {new Date(tx.createdAt).toLocaleDateString()}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{tx.donorName}</td>
                                        <td style={{ padding: '0.75rem' }}>{tx.ngoName}</td>
                                        <td style={{ padding: '0.75rem' }}>
                                            {tx.amount > 0 ? `₹${tx.amount}` : 'N/A'}
                                        </td>
                                        <td style={{ padding: '0.75rem' }}>{tx.paymentMethod}</td>
                                        <td style={{ padding: '0.75rem' }}>{tx.description || '-'}</td>
                                        <td style={{ padding: '0.75rem', fontSize: '0.8rem', fontFamily: 'monospace' }}>
                                            {tx.txHash.substring(0, 10)}...
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;