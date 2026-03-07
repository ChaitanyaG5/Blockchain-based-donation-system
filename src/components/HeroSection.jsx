import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const HeroSection = () => {
    return (
        <div style={{
            padding: '6rem 0',
            textAlign: 'center',
            background: 'radial-gradient(circle at 50% 50%, rgba(99, 102, 241, 0.1) 0%, rgba(255,255,255,0) 50%)'
        }}>
            <div className="container">
                <h1 style={{
                    fontSize: '3.5rem',
                    lineHeight: 1.2,
                    marginBottom: '1.5rem',
                    fontWeight: 800
                }}>
                    Empower Change through <br />
                    <span className="hero-text-gradient">Goods & Blockchain Giving</span>
                </h1>
                <p style={{
                    fontSize: '1.25rem',
                    color: 'var(--color-text-muted)',
                    maxWidth: '600px',
                    margin: '0 auto 2.5rem'
                }}>
                    Join the most transparent donation platform. Donate money securely via blockchain or schedule pickups for goods donation to trusted NGOs near you.
                </p>
                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
                    <Link to="/ngos" className="btn btn-primary">
                        Find NGOs <ArrowRight size={18} />
                    </Link>
                    <Link to="/register" className="btn btn-secondary">
                        Register as Donor
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default HeroSection;
