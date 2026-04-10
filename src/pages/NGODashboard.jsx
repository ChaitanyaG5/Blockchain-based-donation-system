import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { BarChart3, TrendingUp, Upload, LogOut, DollarSign, FileCheck, AlertCircle } from 'lucide-react';
import { db } from '../services/db';

const NGODashboard = () => {
    const [ngoData, setNgoData] = useState(null);
    const [transactions, setTransactions] = useState([]);
    const [spendingReports, setSpendingReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showUploadModal, setShowUploadModal] = useState(false);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [uploadSuccess, setUploadSuccess] = useState(null);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        amount: '',
        category: '',
        date: '',
        file: null
    });
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                // Get logged-in NGO from localStorage
                const storedNGO = localStorage.getItem('user');
                if (!storedNGO) {
                    navigate('/ngo/login');
                    return;
                }

                const ngo = JSON.parse(storedNGO);
                setNgoData(ngo);

                // Fetch all transactions and filter by NGO
                const { data: allTransactions, error: txError } = await db.getTransactions();
                if (allTransactions) {
                    const ngoTransactions = allTransactions.filter(tx => tx.ngoId === ngo._id || tx.ngoName === ngo.name);
                    setTransactions(ngoTransactions);
                } else {
                    setError(txError || 'Unable to fetch donations');
                }

                // Fetch spending reports for this NGO
                try {
                    const response = await fetch(`http://localhost:5000/api/ngo/spending-reports/${ngo._id}`);
                    if (response.ok) {
                        const data = await response.json();
                        setSpendingReports(data);
                    }
                } catch (err) {
                    console.error('Error fetching spending reports:', err);
                }

                setLoading(false);
            } catch (err) {
                setError('Failed to load dashboard data');
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('user');
        navigate('/');
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({
                ...prev,
                file: file
            }));
        }
    };

    const handleUploadSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title || !formData.category || !formData.amount) {
            alert('Please fill in all required fields');
            return;
        }

        setUploadLoading(true);
        try {
            const uploadFormData = new FormData();
            uploadFormData.append('ngoId', ngoData._id);
            uploadFormData.append('ngoName', ngoData.name);
            uploadFormData.append('title', formData.title);
            uploadFormData.append('description', formData.description);
            uploadFormData.append('amount', parseFloat(formData.amount));
            uploadFormData.append('category', formData.category);
            uploadFormData.append('date', formData.date || new Date().toISOString().split('T')[0]);
            if (formData.file) {
                uploadFormData.append('document', formData.file);
            }

            const response = await fetch('http://localhost:5000/api/ngo/spending-report', {
                method: 'POST',
                body: uploadFormData
            });

            if (response.ok) {
                const newReport = await response.json();
                setSpendingReports(prev => [newReport, ...prev]);
                setUploadSuccess('Spending report uploaded successfully!');
                setShowUploadModal(false);
                setFormData({
                    title: '',
                    description: '',
                    amount: '',
                    category: '',
                    date: '',
                    file: null
                });

                setTimeout(() => setUploadSuccess(null), 3000);
            } else {
                const errorData = await response.json();
                setError(errorData.message || 'Failed to upload report');
            }
        } catch (err) {
            setError('Error uploading report: ' + err.message);
        } finally {
            setUploadLoading(false);
        }
    };

    if (loading) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }}>
                <div>Loading NGO Dashboard...</div>
            </div>
        );
    }

    const totalDonated = transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0);
    const totalSpent = spendingReports.reduce((sum, report) => sum + (report.amount || 0), 0);
    const remainingBalance = totalDonated - totalSpent;

    return (
        <div style={{ minHeight: '100vh', background: '#f8fafc' }}>
            {/* Header */}
            <div style={{
                background: 'white',
                borderBottom: '1px solid var(--color-border)',
                padding: '1.5rem 2rem',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <div>
                    <h1 style={{ color: 'var(--color-primary)', margin: 0, marginBottom: '0.25rem' }}>
                        {ngoData?.name}
                    </h1>
                    <p style={{ color: 'var(--color-text-muted)', margin: 0, fontSize: '0.9rem' }}>
                        NGO Dashboard
                    </p>
                </div>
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
                {error && (
                    <div style={{
                        background: '#fee2e2',
                        color: '#b91c1c',
                        padding: '1rem',
                        borderRadius: '0.5rem',
                        marginBottom: '2rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}>
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {uploadSuccess && (
                    <div style={{
                        background: '#dcfce7',
                        color: '#166534',
                        padding: '1rem',
                        borderRadius: '0.5rem',
                        marginBottom: '2rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.75rem'
                    }}>
                        <FileCheck size={20} />
                        <span>{uploadSuccess}</span>
                    </div>
                )}

                {/* Summary Cards */}
                <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
                    gap: '1rem',
                    marginBottom: '2rem'
                }}>
                    <div className="card" style={{ borderLeft: '4px solid var(--color-primary)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <p style={{ color: 'var(--color-text-muted)', fontWeight: 500, margin: 0 }}>Total Donations Received</p>
                            <TrendingUp size={24} color="var(--color-primary)" />
                        </div>
                        <h2 style={{ margin: 0, color: 'var(--color-primary)' }}>₹{totalDonated.toLocaleString('en-IN')}</h2>
                        <small style={{ color: 'var(--color-text-muted)' }}>{transactions.length} transactions</small>
                    </div>

                    <div className="card" style={{ borderLeft: '4px solid #f59e0b' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <p style={{ color: 'var(--color-text-muted)', fontWeight: 500, margin: 0 }}>Total Spending Reported</p>
                            <DollarSign size={24} color="#f59e0b" />
                        </div>
                        <h2 style={{ margin: 0, color: '#f59e0b' }}>₹{totalSpent.toLocaleString('en-IN')}</h2>
                        <small style={{ color: 'var(--color-text-muted)' }}>{spendingReports.length} reports</small>
                    </div>

                    <div className="card" style={{ borderLeft: '4px solid #10b981' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                            <p style={{ color: 'var(--color-text-muted)', fontWeight: 500, margin: 0 }}>Available Balance</p>
                            <BarChart3 size={24} color="#10b981" />
                        </div>
                        <h2 style={{ margin: 0, color: '#10b981' }}>₹{remainingBalance.toLocaleString('en-IN')}</h2>
                        <small style={{ color: 'var(--color-text-muted)' }}>Unaccounted funds</small>
                    </div>
                </div>

                {/* Upload Button */}
                <div style={{ marginBottom: '2rem' }}>
                    <button
                        onClick={() => setShowUploadModal(true)}
                        className="btn"
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.5rem',
                            background: 'var(--color-primary)',
                            color: 'white',
                            fontSize: '1rem',
                            padding: '0.75rem 1.5rem'
                        }}
                    >
                        <Upload size={18} />
                        Upload Spending Report
                    </button>
                </div>

                {/* Donations Section */}
                <div className="card" style={{ marginBottom: '2rem' }}>
                    <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <TrendingUp size={24} color="var(--color-primary)" />
                        Received Donations
                    </h2>
                    {transactions.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f1f5f9', color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Date</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Donor</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Method</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Amount</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {transactions.map((tx) => (
                                        <tr key={tx._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '1rem 1.5rem' }}>{new Date(tx.createdAt).toLocaleDateString()}</td>
                                            <td style={{ padding: '1rem 1.5rem' }}>{tx.donorName}</td>
                                            <td style={{ padding: '1rem 1.5rem' }}>{tx.paymentMethod}</td>
                                            <td style={{ padding: '1rem 1.5rem', fontWeight: 500 }}>
                                                {tx.paymentMethod === 'Goods' ? tx.description : `₹${tx.amount.toLocaleString('en-IN')}`}
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem', color: '#16a34a' }}>
                                                <span style={{
                                                    background: '#dcfce7',
                                                    color: '#166534',
                                                    padding: '0.25rem 0.75rem',
                                                    borderRadius: '9999px',
                                                    fontSize: '0.85rem',
                                                    fontWeight: 500
                                                }}>
                                                    {tx.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                            No donations received yet.
                        </div>
                    )}
                </div>

                {/* Spending Reports Section */}
                <div className="card">
                    <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <FileCheck size={24} color="#f59e0b" />
                        Spending Reports
                    </h2>
                    {spendingReports.length > 0 ? (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                <thead>
                                    <tr style={{ background: '#f1f5f9', color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Date</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Title</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Category</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Amount Spent</th>
                                        <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Document</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {spendingReports.map((report) => (
                                        <tr key={report._id} style={{ borderBottom: '1px solid var(--color-border)' }}>
                                            <td style={{ padding: '1rem 1.5rem' }}>{new Date(report.date).toLocaleDateString()}</td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                <div>
                                                    <div style={{ fontWeight: 500 }}>{report.title}</div>
                                                    <small style={{ color: 'var(--color-text-muted)' }}>{report.description}</small>
                                                </div>
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>{report.category}</td>
                                            <td style={{ padding: '1rem 1.5rem', fontWeight: 500, color: '#f59e0b' }}>
                                                ₹{report.amount.toLocaleString('en-IN')}
                                            </td>
                                            <td style={{ padding: '1rem 1.5rem' }}>
                                                {report.documentUrl ? (
                                                    <a href={report.documentUrl} target="_blank" rel="noopener noreferrer"
                                                        style={{ color: 'var(--color-primary)', textDecoration: 'none', cursor: 'pointer' }}>
                                                        View Document
                                                    </a>
                                                ) : (
                                                    <span style={{ color: 'var(--color-text-muted)' }}>No document</span>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                            No spending reports uploaded yet.
                        </div>
                    )}
                </div>
            </div>

            {/* Upload Modal */}
            {showUploadModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(0, 0, 0, 0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '1rem'
                }} onClick={() => setShowUploadModal(false)}>
                    <div className="card" style={{
                        maxWidth: '500px',
                        width: '100%',
                        maxHeight: '90vh',
                        overflowY: 'auto'
                    }} onClick={(e) => e.stopPropagation()}>
                        <h2 style={{ marginBottom: '1.5rem' }}>Upload Spending Report</h2>

                        <form onSubmit={handleUploadSubmit}>
                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Report Title <span style={{ color: 'red' }}>*</span>
                                </label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Medical Equipment Purchase"
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '0.5rem',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Category <span style={{ color: 'red' }}>*</span>
                                </label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '0.5rem',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box'
                                    }}
                                >
                                    <option value="">Select a category</option>
                                    <option value="Healthcare">Healthcare</option>
                                    <option value="Education">Education</option>
                                    <option value="Infrastructure">Infrastructure</option>
                                    <option value="Food & Nutrition">Food & Nutrition</option>
                                    <option value="Disaster Relief">Disaster Relief</option>
                                    <option value="Community Development">Community Development</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Amount Spent <span style={{ color: 'red' }}>*</span>
                                </label>
                                <input
                                    type="number"
                                    name="amount"
                                    value={formData.amount}
                                    onChange={handleInputChange}
                                    placeholder="₹0"
                                    step="0.01"
                                    min="0"
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '0.5rem',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Date
                                </label>
                                <input
                                    type="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '0.5rem',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    placeholder="Describe how the funds were spent"
                                    rows="4"
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px solid var(--color-border)',
                                        borderRadius: '0.5rem',
                                        fontSize: '1rem',
                                        boxSizing: 'border-box',
                                        fontFamily: 'inherit'
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '1.5rem' }}>
                                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600 }}>
                                    Attach Document (Receipt/Invoice)
                                </label>
                                <input
                                    type="file"
                                    onChange={handleFileChange}
                                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                    style={{
                                        width: '100%',
                                        padding: '0.75rem',
                                        border: '1px dashed var(--color-border)',
                                        borderRadius: '0.5rem',
                                        cursor: 'pointer'
                                    }}
                                />
                                {formData.file && (
                                    <small style={{ color: 'var(--color-primary)' }}>
                                        ✓ {formData.file.name}
                                    </small>
                                )}
                            </div>

                            <div style={{ display: 'flex', gap: '1rem' }}>
                                <button
                                    type="button"
                                    onClick={() => setShowUploadModal(false)}
                                    className="btn"
                                    style={{
                                        background: '#f1f5f9',
                                        color: 'var(--color-text)',
                                        flex: 1
                                    }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn"
                                    disabled={uploadLoading}
                                    style={{
                                        background: 'var(--color-primary)',
                                        color: 'white',
                                        flex: 1,
                                        opacity: uploadLoading ? 0.6 : 1,
                                        cursor: uploadLoading ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {uploadLoading ? 'Uploading...' : 'Submit Report'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default NGODashboard;
