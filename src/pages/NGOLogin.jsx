import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Building2 } from 'lucide-react';
import { db } from '../services/db';

const NGOLogin = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const result = await db.getNGO(formData.email, formData.password);

            if (result.error) {
                setError(result.error);
            } else {
                // Login successful
                // For demo, we just alert. Real app would set auth context
                alert(`Welcome back, ${result.data.name}!`);
                navigate('/ngos'); // Redirect to dashboard or list
            }
        } catch (err) {
            setError("Login failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ maxWidth: '400px', padding: '4rem 1.5rem', minHeight: '60vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div className="card">
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'inline-flex', padding: '1rem', background: 'var(--color-primary-light)', borderRadius: '50%', marginBottom: '1rem' }}>
                        <Building2 size={32} color="var(--color-primary)" />
                    </div>
                    <h2>NGO Partner Login</h2>
                </div>

                {error && (
                    <div style={{ background: '#ffebee', color: '#c62828', padding: '0.75rem', borderRadius: '4px', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="label">Email Address</label>
                        <input
                            type="email" name="email" className="input" required
                            value={formData.email} onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Password</label>
                        <input
                            type="password" name="password" className="input" required
                            value={formData.password} onChange={handleChange}
                        />
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>

                    <p style={{ textAlign: 'center', fontSize: '0.9rem', marginTop: '1.5rem' }}>
                        New Organization? <Link to="/ngo/register" style={{ color: 'var(--color-primary)' }}>Register here</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default NGOLogin;
