import React, { useState, useEffect } from 'react';
import { db } from '../services/db';
import { Link, CheckCircle, Database, Clock } from 'lucide-react';

const Explorer = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchTransactions = async () => {
        setLoading(true);
        const { data, error } = await db.getTransactions();
        if (data) {
            setTransactions(data);
        } else {
            setError(error);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchTransactions();
        
        // Simulating live blockchain feed with polling (every 10 seconds)
        const interval = setInterval(() => {
            fetchTransactions();
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    const formatHash = (hash) => {
        if (!hash) return '';
        return `${hash.substring(0, 10)}...${hash.substring(hash.length - 8)}`;
    };

    return (
        <div className="container" style={{ padding: '3rem 1.5rem', minHeight: '80vh' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <Database size={32} color="var(--color-primary)" />
                    <h1 style={{ fontSize: '2.5rem', margin: 0 }}>Blockchain Ledger</h1>
                </div>
                <p style={{ color: 'var(--color-text-muted)', maxWidth: '600px', margin: '0 auto' }}>
                    A transparent, immutable record of all donations made across the network. 
                    Even fiat transactions are securely logged via our hybrid-chain architecture.
                </p>
            </div>

            {error && (
                <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', marginBottom: '2rem' }}>
                    Failed to fetch ledger data: {error}
                </div>
            )}

            <div className="card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '1.5rem', background: '#f8fafc', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Clock size={18} /> Recent Blocks
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
                        <span style={{ 
                            display: 'inline-block', width: '8px', height: '8px', 
                            borderRadius: '50%', background: '#22c55e', 
                            boxShadow: '0 0 8px #22c55e',
                            animation: 'pulse 2s infinite'
                        }}></span>
                        Live Network Sync
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9', color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Txn Hash</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>From (Donor)</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>To (NGO)</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Amount</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Method</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && transactions.length === 0 ? (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                        Syncing blocks...
                                    </td>
                                </tr>
                            ) : transactions.length > 0 ? (
                                transactions.map((tx) => (
                                    <tr key={tx._id} style={{ borderBottom: '1px solid var(--color-border)', '&:hover': { background: '#f8fafc' } }}>
                                        <td style={{ padding: '1rem 1.5rem', fontFamily: 'monospace', color: 'var(--color-primary)' }}>
                                            {formatHash(tx.txHash)}
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{tx.donorName}</td>
                                        <td style={{ padding: '1rem 1.5rem' }}>{tx.ngoName}</td>
                                        <td style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>
                                            {tx.paymentMethod === 'Goods' 
                                                ? <span style={{ fontWeight: 'normal', color: 'var(--color-text-muted)' }}>{tx.description}</span>
                                                : `₹${tx.amount.toLocaleString('en-IN')}`
                                            }
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ 
                                                background: tx.paymentMethod === 'UPI' ? '#f0fdf4' : tx.paymentMethod === 'Goods' ? '#fdf4ff' : '#e0e7ff',
                                                color: tx.paymentMethod === 'UPI' ? '#166534' : tx.paymentMethod === 'Goods' ? '#86198f' : '#3730a3',
                                                padding: '0.25rem 0.5rem', borderRadius: '0.25rem', fontSize: '0.8rem', fontWeight: 500
                                            }}>
                                                {tx.paymentMethod}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#16a34a', fontSize: '0.85rem' }}>
                                                <CheckCircle size={14} /> Confirmed
                                            </span>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                        No transactions found on the ledger yet.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
            
            <style jsx>{`
                @keyframes pulse {
                    0% { opacity: 1; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.2); }
                    100% { opacity: 1; transform: scale(1); }
                }
            `}</style>
        </div>
    );
};

export default Explorer;
