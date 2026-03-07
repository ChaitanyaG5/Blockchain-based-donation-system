import React from 'react';
import { categories } from '../services/mockData';

const Filters = ({ currentCategory, setCategory, radius, setRadius }) => {
    return (
        <div className="card" style={{ marginBottom: '2rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '2rem', alignItems: 'center', justifyContent: 'space-between' }}>

                {/* Category Pills */}
                <div style={{ flex: 1 }}>
                    <label className="label">Cause Category</label>
                    <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                        {categories.map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setCategory(cat.id)}
                                style={{
                                    padding: '0.5rem 1rem',
                                    borderRadius: 'var(--radius-full)',
                                    fontSize: '0.875rem',
                                    transition: 'all 0.2s',
                                    background: currentCategory === cat.id ? 'var(--color-primary)' : 'var(--color-background)',
                                    color: currentCategory === cat.id ? 'white' : 'var(--color-text-main)',
                                    border: '1px solid transparent'
                                }}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Radius Slider */}
                <div style={{ minWidth: '250px' }}>
                    <label className="label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <span>Search Radius</span>
                        <span>{radius} km</span>
                    </label>
                    <input
                        type="range" min="1" max="50" value={radius}
                        onChange={(e) => setRadius(parseInt(e.target.value))}
                        style={{ width: '100%', accentColor: 'var(--color-primary)' }}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                        <span>1 km</span>
                        <span>50 km</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Filters;
