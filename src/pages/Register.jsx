import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../services/db';

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: ''
    });
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        const result = await db.saveDonor(formData);
        setLoading(false);

        if (result.error) {
            alert(result.error);
        } else {
            // Store token if needed (for now just redirect)
            // localStorage.setItem('token', result.data.token);
            alert('Registration Successful!');
            navigate('/ngos');
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    return (
        <div className="container" style={{ maxWidth: '600px', padding: '4rem 1.5rem' }}>
            <div className="card">
                <h2 style={{ textAlign: 'center', marginBottom: '2rem' }}>Donor Registration</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="label">Full Name</label>
                        <input
                            type="text" name="name" className="input"
                            required value={formData.name} onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Email Address</label>
                        <input
                            type="email" name="email" className="input"
                            required value={formData.email} onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Password</label>
                        <input
                            type="password" name="password" className="input"
                            required value={formData.password} onChange={handleChange}
                            placeholder="Create a password"
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Phone Number</label>
                        <input
                            type="tel" name="phone" className="input"
                            required value={formData.phone} onChange={handleChange}
                        />
                    </div>
                    <div className="form-group">
                        <label className="label">Address (for Goods Pickup)</label>
                        <textarea
                            name="address" className="input" rows="3"
                            value={formData.address} onChange={handleChange}
                        ></textarea>
                    </div>
                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Creating Account...' : 'Register & Start Donating'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Register;
