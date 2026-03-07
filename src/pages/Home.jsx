import React from 'react';
import HeroSection from '../components/HeroSection';

const Home = () => {
    return (
        <div>
            <HeroSection />
            {/* Features Preview could go here */}
            <section className="container" style={{ padding: '4rem 0', textAlign: 'center' }}>
                <h2 style={{ fontSize: '2rem', marginBottom: '3rem' }}>How It Works</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '2rem' }}>
                    {[
                        { title: "Register", text: "Create your unique Donor ID on our platform." },
                        { title: "Select NGO", text: "Filter NGOs by category and location radius." },
                        { title: "Donate", text: "Send goods or transfer crypto securely." }
                    ].map((item, i) => (
                        <div key={i} className="card" style={{ padding: '2rem' }}>
                            <div style={{
                                width: '50px', height: '50px',
                                background: 'var(--color-primary-light)',
                                color: 'var(--color-primary)',
                                borderRadius: '50%',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '1.5rem', fontWeight: 'bold', margin: '0 auto 1rem'
                            }}>
                                {i + 1}
                            </div>
                            <h3 style={{ marginBottom: '0.5rem' }}>{item.title}</h3>
                            <p style={{ color: 'var(--color-text-muted)' }}>{item.text}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
};

export default Home;
