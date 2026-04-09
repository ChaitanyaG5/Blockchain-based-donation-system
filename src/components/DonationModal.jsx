import React, { useState, useEffect } from 'react';
import { X, Truck, Coins, CheckCircle, Smartphone, CreditCard } from 'lucide-react';
import { sendTransaction } from '../services/web3Service';
import { db } from '../services/db';

const DonationModal = ({ ngo, onClose }) => {
    const [type, setType] = useState('upi'); // 'upi', 'bank', 'goods'
    const [amount, setAmount] = useState('');
    const [upiId, setUpiId] = useState('');
    const [upiPin, setUpiPin] = useState('');
    const [bankDetails, setBankDetails] = useState('');
    const [goodsName, setGoodsName] = useState('');
    const [goodsQuantity, setGoodsQuantity] = useState('');
    const [status, setStatus] = useState('idle'); // idle, processing, success
    const [txHash, setTxHash] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');
    const [donorName, setDonorName] = useState('Guest Donor');
    const [user, setUser] = useState(null);

    useEffect(() => {
        const fetchUser = async () => {
            const storedUser = await db.getDonor();
            if (storedUser) {
                setUser(storedUser);
                setDonorName(storedUser.name);
            }
        };
        fetchUser();
    }, []);

    const handleDonate = async (e) => {
        e.preventDefault();
        setStatus('processing');
        setErrorMsg('');

        if (!user) {
            setErrorMsg('Please log in as a donor before donating.');
            setStatus('idle');
            return;
        }

        if (type === 'upi') {
            // Simulate UPI payment processing time
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Log the fake blockchain transaction
            const txData = {
                donorId: user._id,
                donorEmail: user.email,
                donorName: user.name,
                ngoId: ngo.id || ngo._id,
                ngoName: ngo.name,
                amount: Number(amount),
                paymentMethod: 'UPI'
            };

            const res = await db.logTransaction(txData);
            if (res.data) {
                setTxHash(res.data.txHash);
                setStatus('success');
            } else {
                setErrorMsg(res.error || "Logging failed");
                setStatus('idle');
            }
        } else if (type === 'bank') {
            // Simulate bank transfer processing time
            await new Promise(resolve => setTimeout(resolve, 3000));

            // Log the bank transfer transaction
            const txData = {
                donorId: user._id,
                donorEmail: user.email,
                donorName: user.name,
                ngoId: ngo.id || ngo._id,
                ngoName: ngo.name,
                amount: Number(amount),
                paymentMethod: 'Bank Transfer',
                description: bankDetails || 'Bank Transfer'
            };

            const res = await db.logTransaction(txData);
            if (res.data) {
                setTxHash(res.data.txHash);
                setStatus('success');
            } else {
                setErrorMsg(res.error || "Logging failed");
                setStatus('idle');
            }
        } else {
            // Simulate goods pickup request
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Log the goods transaction in DB
            const txData = {
                donorId: user._id,
                donorEmail: user.email,
                donorName: user.name,
                ngoId: ngo.id || ngo._id,
                ngoName: ngo.name,
                amount: 0, // No monetary value for goods
                description: `${goodsName} - Quantity: ${goodsQuantity}`,
                paymentMethod: 'Goods'
            };
            const res = await db.logTransaction(txData);
            if (res.data) {
                setTxHash(res.data.txHash);
                setStatus('success');
            } else {
                setErrorMsg(res.error || "Logging failed");
                setStatus('idle');
            }
        }
    };

    if (status === 'success') {
        return (
            <div style={{
                position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
            }}>
                <div className="card" style={{ width: '90%', maxWidth: '500px', textAlign: 'center', padding: '3rem' }}>
                    <CheckCircle size={64} color="var(--color-secondary)" style={{ margin: '0 auto 1.5rem' }} />
                    <h2>Thank You!</h2>
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '1rem' }}>
                        {type === 'upi' && `Your payment of ₹${amount} via UPI was securely received by ${ngo.name}.`}
                        {type === 'bank' && `Your bank transfer of ₹${amount} to ${ngo.name} was processed successfully.`}
                        {type === 'goods' && `A pickup for your goods has been scheduled with ${ngo.name}.`}
                    </p>

                    {(type === 'upi' || type === 'bank') && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--color-primary)', marginBottom: '1.5rem', fontWeight: '500' }}>
                            Even though you paid with fiat ({type === 'upi' ? 'UPI' : 'Bank Transfer'}), your transaction is securely logged on our transparent blockchain ledger.
                        </div>
                    )}

                    {txHash && (
                        <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '0.5rem', wordBreak: 'break-all', fontSize: '0.85rem', marginBottom: '2rem' }}>
                            <strong>Ledger/Blockchain TX:</strong> {txHash}
                        </div>
                    )}
                    <button onClick={onClose} className="btn btn-primary">Close</button>
                </div>
            </div>
        );
    }

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
            backdropFilter: 'blur(4px)'
        }}>
            <div className="card" style={{ width: '90%', maxWidth: '500px', position: 'relative' }}>
                <button
                    onClick={onClose}
                    style={{ position: 'absolute', top: '1rem', right: '1rem', color: 'var(--color-text-muted)' }}
                >
                    <X size={24} />
                </button>

                <h2 style={{ marginBottom: '0.5rem' }}>Donate to {ngo.name}</h2>
                <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
                    Select your donation method below.
                </p>

                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
                    <button
                        onClick={() => setType('upi')}
                        style={{
                            flex: 1, minWidth: '100px', padding: '1rem 0.5rem', borderRadius: 'var(--radius-md)',
                            border: `2px solid ${type === 'upi' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: type === 'upi' ? 'var(--color-primary-light)' : 'transparent',
                            fontWeight: 600, fontSize: '0.9rem'
                        }}
                    >
                        <Smartphone size={24} style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                        UPI
                    </button>
                    <button
                        onClick={() => setType('bank')}
                        style={{
                            flex: 1, minWidth: '100px', padding: '1rem 0.5rem', borderRadius: 'var(--radius-md)',
                            border: `2px solid ${type === 'bank' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: type === 'bank' ? 'var(--color-primary-light)' : 'transparent',
                            fontWeight: 600, fontSize: '0.9rem'
                        }}
                    >
                        <CreditCard size={24} style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                        Bank Transfer
                    </button>
                    <button
                        onClick={() => setType('goods')}
                        style={{
                            flex: 1, minWidth: '100px', padding: '1rem 0.5rem', borderRadius: 'var(--radius-md)',
                            border: `2px solid ${type === 'goods' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: type === 'goods' ? 'var(--color-primary-light)' : 'transparent',
                            fontWeight: 600, fontSize: '0.9rem'
                        }}
                    >
                        <Truck size={24} style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                        Goods
                    </button>
                </div>

                <form onSubmit={handleDonate}>
                    {type === 'upi' ? (
                        <>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="label">Amount (INR ₹)</label>
                                <input
                                    type="number" step="1" min="1" className="input" placeholder="e.g., 500"
                                    required value={amount} onChange={e => setAmount(e.target.value)}
                                />
                            </div>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="label">UPI ID (Demo)</label>
                                <input
                                    type="text" className="input" placeholder="e.g., yourname@okhdfcbank"
                                    required value={upiId} onChange={e => setUpiId(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="label">UPI PIN (Demo)</label>
                                <input
                                    type="password" maxLength="6" className="input" placeholder="Enter 4 or 6 digit PIN"
                                    required value={upiPin} onChange={e => setUpiPin(e.target.value)}
                                />
                            </div>
                        </>
                    ) : type === 'bank' ? (
                        <>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="label">Amount (INR ₹)</label>
                                <input
                                    type="number" step="1" min="1" className="input" placeholder="e.g., 1000"
                                    required value={amount} onChange={e => setAmount(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="label">Bank Transfer Details</label>
                                <textarea
                                    className="input" rows="3" placeholder="e.g., Account Number: XXXX, IFSC: XXXX, Reference: Donation to NGO"
                                    required value={bankDetails} onChange={e => setBankDetails(e.target.value)}
                                ></textarea>
                            </div>
                        </>
                    ) : type === 'goods' ? (
                        <>
                            <div className="form-group" style={{ marginBottom: '1rem' }}>
                                <label className="label">Name of Goods</label>
                                <input
                                    type="text" className="input" placeholder="e.g., Rice, Clothes, Books"
                                    required value={goodsName} onChange={e => setGoodsName(e.target.value)}
                                />
                            </div>
                            <div className="form-group">
                                <label className="label">Quantity</label>
                                <input
                                    type="text" className="input" placeholder="e.g., 10kg, 5 boxes, 20 pieces"
                                    required value={goodsQuantity} onChange={e => setGoodsQuantity(e.target.value)}
                                />
                            </div>
                        </>
                    ) : null}

                    {errorMsg && (
                        <div style={{ color: 'red', marginTop: '1rem', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>
                            {errorMsg}
                        </div>
                    )}

                    <button
                        type="submit" disabled={status === 'processing'}
                        className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                    >
                        {status === 'processing' && type === 'upi' ? 'Awaiting App Confirmation...' :
                            status === 'processing' ? 'Processing Transaction...' : 'Confirm Donation'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DonationModal;
