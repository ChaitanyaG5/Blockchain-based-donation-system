import React, { useState } from 'react';
import { X, Truck, Coins, CheckCircle } from 'lucide-react';
import { sendTransaction } from '../services/web3Service';

const DonationModal = ({ ngo, onClose }) => {
    const [type, setType] = useState('money'); // 'money' or 'goods'
    const [amount, setAmount] = useState('');
    const [goodsDesc, setGoodsDesc] = useState('');
    const [status, setStatus] = useState('idle'); // idle, processing, success
    const [txHash, setTxHash] = useState(null);
    const [errorMsg, setErrorMsg] = useState('');

    const handleDonate = async (e) => {
        e.preventDefault();
        setStatus('processing');
        setErrorMsg('');

        if (type === 'money') {
            if (!ngo.walletAddress) {
                setErrorMsg("This NGO hasn't provided a crypto wallet for donations.");
                setStatus('idle');
                return;
            }
            const res = await sendTransaction(ngo.walletAddress, amount);
            if (res.success) {
                setTxHash(res.txHash);
                setStatus('success');
            } else {
                setErrorMsg(res.error || "Transaction failed");
                setStatus('idle');
            }
        } else {
            // Simulate goods pickup request
            await new Promise(resolve => setTimeout(resolve, 1500));
            setStatus('success');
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
                    <p style={{ color: 'var(--color-text-muted)', marginBottom: '2rem' }}>
                        {type === 'money'
                            ? `Your donation of ${amount} ETH to ${ngo.name} was successful.`
                            : `A pickup for your goods has been scheduled with ${ngo.name}.`
                        }
                    </p>
                    {txHash && (
                        <div style={{ background: '#f1f5f9', padding: '1rem', borderRadius: '0.5rem', wordBreak: 'break-all', fontSize: '0.85rem', marginBottom: '2rem' }}>
                            <strong>TX:</strong> {txHash}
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
                    Select your donation type below.
                </p>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
                    <button
                        onClick={() => setType('money')}
                        style={{
                            flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)',
                            border: `2px solid ${type === 'money' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: type === 'money' ? 'var(--color-primary-light)' : 'transparent',
                            fontWeight: 600
                        }}
                    >
                        <Coins size={24} style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                        Money (Crypto)
                    </button>
                    <button
                        onClick={() => setType('goods')}
                        style={{
                            flex: 1, padding: '1rem', borderRadius: 'var(--radius-md)',
                            border: `2px solid ${type === 'goods' ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            background: type === 'goods' ? 'var(--color-primary-light)' : 'transparent',
                            fontWeight: 600
                        }}
                    >
                        <Truck size={24} style={{ display: 'block', margin: '0 auto 0.5rem' }} />
                        Goods
                    </button>
                </div>

                <form onSubmit={handleDonate}>
                    {type === 'money' ? (
                        <div className="form-group">
                            <label className="label">Amount (ETH)</label>
                            <input
                                type="number" step="0.001" className="input" placeholder="0.05"
                                required value={amount} onChange={e => setAmount(e.target.value)}
                            />
                        </div>
                    ) : (
                        <div className="form-group">
                            <label className="label">Description of Goods</label>
                            <textarea
                                className="input" rows="3" placeholder="e.g., 2 boxes of clothes, 10kg rice..."
                                required value={goodsDesc} onChange={e => setGoodsDesc(e.target.value)}
                            ></textarea>
                        </div>
                    )}

                    {errorMsg && (
                        <div style={{ color: 'red', marginTop: '1rem', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>
                            {errorMsg}
                        </div>
                    )}

                    <button
                        type="submit" disabled={status === 'processing'}
                        className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                    >
                        {status === 'processing' ? 'Processing Transaction...' : 'Confirm Donation'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default DonationModal;
