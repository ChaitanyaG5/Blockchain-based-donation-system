import React, { useState, useEffect, useCallback } from 'react';
import { db } from '../services/db';
import { Database, Clock, ShieldCheck, Zap, ZapOff, Trash2, Info } from 'lucide-react';
import { ethers } from 'ethers';

// Blockchain configuration
const BLOCKCHAIN_RPC_URL = 'http://127.0.0.1:8545';
const CONTRACT_ADDRESS = '0x5FbDB2315678afecb367f032d93F642f64180aa3';
const CONTRACT_ABI = [
    "event FiatDonationLogged(address indexed donor, address indexed ngo, uint256 amount, string paymentMethod, string description, uint256 timestamp)"
];

const Explorer = () => {
    const [displayLedger, setDisplayLedger] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isSyncing, setIsSyncing] = useState(false);
    const [blockchainStatus, setBlockchainStatus] = useState('offline'); // offline, syncing, connected

    // Primary function: Fetch from Blockchain and enrich with DB
    const syncLedger = useCallback(async () => {
        setIsSyncing(true);
        let currentEvents = [];
        let blockchainError = null;
        let activeBlockchain = false;

        try {
            // Try 127.0.0.1 first (more reliable than 'localhost' in some browsers)
            let provider = new ethers.JsonRpcProvider(BLOCKCHAIN_RPC_URL);
            
            try {
                await provider.getNetwork();
            } catch (connErr) {
                // If 127.0.0.1 fails, try localhost specifically
                provider = new ethers.JsonRpcProvider('http://localhost:8545');
                await provider.getNetwork();
            }

            setBlockchainStatus('syncing');
            const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
            
            // Query ALL Blockchain events
            const filter = contract.filters.FiatDonationLogged();
            currentEvents = await contract.queryFilter(filter, 0, 'latest');
            
            setBlockchainStatus('connected');
            activeBlockchain = true;
            setError(null);
        } catch (err) {
            console.warn('Blockchain sync failed:', err.message);
            setBlockchainStatus('offline');
            blockchainError = `Blockchain Offline: ${err.message}. Make sure 'npx hardhat node' is running.`;
        }

        try {
            // Fetch MongoDB records (For metadata/names)
            const { data: dbTxns, error: dbErr } = await db.getTransactions();
            const dbMap = new Map();
            if (dbTxns) {
                dbTxns.forEach(tx => dbMap.set(tx.txHash.toLowerCase(), tx));
            }

            // If blockchain was successful, merge them
            if (activeBlockchain || currentEvents.length > 0) {
                const mergedLedger = currentEvents.map(event => {
                    const hash = event.transactionHash.toLowerCase();
                    const dbRecord = dbMap.get(hash);
                    const args = event.args;

                    return {
                        id: hash,
                        txHash: event.transactionHash,
                        donorAddress: args.donor,
                        ngoAddress: args.ngo,
                        amount: Number(args.amount),
                        paymentMethod: args.paymentMethod,
                        description: args.description,
                        timestamp: Number(args.timestamp),
                        donorName: dbRecord ? dbRecord.donorName : 'Anonymous / On-Chain',
                        ngoName: dbRecord ? dbRecord.ngoName : (args.description.includes('Donation to ') ? args.description.split('Donation to ')[1] : 'Unknown NGO'),
                        source: dbRecord ? 'hybrid' : 'blockchain-only',
                        isDeletedFromDB: !dbRecord
                    };
                }).sort((a, b) => b.timestamp - a.timestamp);

                setDisplayLedger(mergedLedger);
            } else {
                // Fallback: If blockchain is truly offline, show DB records only
                if (dbTxns) {
                    setDisplayLedger(dbTxns.map(tx => ({
                        ...tx,
                        id: tx._id,
                        source: 'db-only',
                        isDeletedFromDB: false
                    })));
                }
                setError(blockchainError || dbErr);
            }
        } catch (finalErr) {
            setError(`Critical error: ${finalErr.message}`);
        } finally {
            setIsSyncing(false);
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        syncLedger();

        // Polling for updates every 15s
        const interval = setInterval(syncLedger, 15000);
        return () => clearInterval(interval);
    }, [syncLedger]);

    const formatAddress = (addr) => {
        if (!addr) return '';
        return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
    };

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
                    <strong>Permanent Record:</strong> This page queries the smart contract directly. 
                    Data found on the blockchain cannot be deleted or modified, even if database records are removed.
                </p>
            </div>

            {error && (
                <div style={{ background: '#fee2e2', color: '#b91c1c', padding: '1rem', borderRadius: '0.5rem', textAlign: 'center', marginBottom: '2rem' }}>
                    {error}
                </div>
            )}

            <div className="card" style={{ padding: '0', overflow: 'hidden', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }}>
                <div style={{ 
                    padding: '1.5rem', 
                    background: blockchainStatus === 'connected' ? '#f0fdf4' : '#f8fafc', 
                    borderBottom: '1px solid var(--color-border)', 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <Clock size={18} /> Public Transaction Feed
                        </h3>
                        {blockchainStatus === 'connected' && (
                            <span style={{ 
                                fontSize: '0.7rem', 
                                background: '#22c55e', 
                                color: 'white', 
                                padding: '0.2rem 0.6rem', 
                                borderRadius: '10px', 
                                fontWeight: 600,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '0.25rem'
                            }}>
                                <Zap size={10} fill="white" /> LIVE ON-CHAIN
                            </span>
                        )}
                    </div>
                    
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <div style={{ 
                            fontSize: '0.8rem',
                            padding: '0.4rem 0.8rem',
                            borderRadius: '20px',
                            background: blockchainStatus === 'connected' ? '#dcfce7' : '#fee2e2',
                            color: blockchainStatus === 'connected' ? '#166534' : '#991b1b',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '0.4rem'
                        }}>
                            {blockchainStatus === 'connected' ? <ShieldCheck size={14} /> : <ZapOff size={14} />}
                            {blockchainStatus === 'connected' ? 'Immutable Proof Active' : 'Network Offline'}
                        </div>
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                        <thead>
                            <tr style={{ background: '#f1f5f9', color: 'var(--color-text-muted)', fontSize: '0.85rem', textTransform: 'uppercase' }}>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Transaction</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Details</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Verification</th>
                                <th style={{ padding: '1rem 1.5rem', fontWeight: 600 }}>Time</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading && displayLedger.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                        Scanning blockchain blocks...
                                    </td>
                                </tr>
                            ) : displayLedger.length > 0 ? (
                                displayLedger.map((tx) => (
                                    <tr key={tx.id} style={{ 
                                        borderBottom: '1px solid var(--color-border)', 
                                        background: tx.isDeletedFromDB ? 'rgba(239, 68, 68, 0.03)' : 'transparent'
                                    }}>
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                                                <span style={{ fontFamily: 'monospace', color: 'var(--color-primary)', fontWeight: 600, fontSize: '0.9rem' }}>
                                                    {formatHash(tx.txHash)}
                                                </span>
                                                <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                                    Method: <strong>{tx.paymentMethod}</strong>
                                                </span>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                                    <span style={{ fontWeight: 600 }}>₹{tx.amount?.toLocaleString()}</span>
                                                    <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>to</span>
                                                    <span style={{ fontWeight: 500, color: '#334155' }}>{tx.ngoName}</span>
                                                </div>
                                                <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                                                    From: {tx.donorName}
                                                </div>
                                            </div>
                                        </td>
                                        <td style={{ padding: '1.25rem 1.5rem' }}>
                                            {tx.isDeletedFromDB ? (
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                                                    <span style={{ 
                                                        color: '#dc2626', background: '#fef2f2', 
                                                        padding: '0.2rem 0.6rem', borderRadius: '4px', 
                                                        fontSize: '0.75rem', fontWeight: 700,
                                                        display: 'flex', alignItems: 'center', gap: '0.25rem'
                                                    }}>
                                                        <Trash2 size={12} /> DELETED FROM DB
                                                    </span>
                                                    <span style={{ color: '#16a34a', fontSize: '0.7rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                                        <ShieldCheck size={12} /> ON-CHAIN IMMUTABLE
                                                    </span>
                                                </div>
                                            ) : (
                                                <span style={{ 
                                                    color: '#16a34a', background: '#f0fdf4', 
                                                    padding: '0.3rem 0.75rem', borderRadius: '20px', 
                                                    fontSize: '0.8rem', fontWeight: 700,
                                                    display: 'flex', alignItems: 'center', gap: '0.3rem', width: 'fit-content'
                                                }}>
                                                    <ShieldCheck size={14} /> VERIFIED
                                                </span>
                                            )}
                                        </td>
                                        <td style={{ padding: '1.25rem 1.5rem', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                                            {tx.timestamp ? new Date(tx.timestamp * 1000).toLocaleString() : 'N/A'}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '3rem', color: 'var(--color-text-muted)' }}>
                                        No permanent records found on the network.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                
                <div style={{ padding: '1rem 1.5rem', background: '#f8fafc', borderTop: '1px solid var(--color-border)', fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Info size={14} />
                    <span>Blockchain auditing is fully transparent. Any record found here is cryptographically guaranteed to be accurate.</span>
                </div>
            </div>
        </div>
    );
};

export default Explorer;


