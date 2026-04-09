import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { db } from '../services/db';
import { Clock, Database, ArrowLeft } from 'lucide-react';

const DonorHistory = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [user, setUser] = useState(null);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) {
            setError('Please log in to see your donation history.');
            setLoading(false);
            return;
        }

        const currentUser = JSON.parse(storedUser);
        setUser(currentUser);

        const fetchHistory = async () => {
            const { data, error } = await db.getTransactions();
            if (data) {
                setTransactions(data);
            } else {
                setError(error || 'Unable to fetch transaction history.');
            }
            setLoading(false);
        };

        fetchHistory();
    }, []);

    return (
        <div className="container" style={{ padding: '3rem 1.5rem', minHeight: '80vh' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '2rem' }}>
                <Link to="/ngos" style={{ textDecoration: 'none', color: 'var(--color-primary)', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                    <ArrowLeft size={18} /> Back to NGOs
                </Link>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <Database size={32} color="var(--color-primary)" />
                    <h1 style={{ fontSize: '2.5rem', margin: 0 }}>Transaction History</h1>
                </div>
                <p style={{ color: 'var(--color-text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                    Review all transactions you have made through the platform. This includes UPI, bank transfer, and goods donations.
                </p>
            </div>

            {loading && (
                <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--color-text-muted)' }}>
                    Loading your donation history...
                </div>
            )}

            {error && !loading && (
                <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', marginBottom: '2rem', textAlign: 'center' }}>
                    {error}
                </div>
            )}

            {!loading && !error && (
                <div className="card" style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9', color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Date</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>NGO</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Method</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Amount / Goods</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Status</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Hash</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.length > 0 ? (
                                transactions.map((tx) => (
                                    <tr key={tx._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                        <td style={{ padding: '1rem 1.5rem' }}>{new Date(tx.createdAt).toLocaleString()}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{tx.ngoName}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{tx.paymentMethod}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            {tx.paymentMethod === 'Goods' ? tx.description : `₹${tx.amount.toLocaleString('en-IN')}`}
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem', color: '#16a34a' }}>Confirmed</td>
                                        <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace' }}>{tx.txHash.substring(0, 12)}...</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                        No donations found yet. Start by donating to an NGO.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default DonorHistory;