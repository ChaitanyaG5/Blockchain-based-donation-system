import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X, Building2 } from 'lucide-react';
import { db } from '../services/db';

const NGORegister = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
        address: '',
        mission: '',
        category: 'education',
        walletAddress: ''
    });
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(false);

    const checkFileSize = (file) => {
        if (file.size > 5 * 1024 * 1024) { // 5MB limit
            alert('File size exceeds 5MB limit.');
            return false;
        }
        return true;
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        const validFiles = files.filter(checkFileSize);

        // Setup simple preview
        const newDocs = validFiles.map(file => ({
            file,
            preview: URL.createObjectURL(file), // Temporary preview
            name: file.name
        }));

        setDocuments([...documents, ...newDocs]);
    };

    const removeDoc = (index) => {
        const newDocs = [...documents];
        if (newDocs[index].preview) URL.revokeObjectURL(newDocs[index].preview);
        newDocs.splice(index, 1);
        setDocuments(newDocs);
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const formDataToSend = new FormData();
        formDataToSend.append('name', formData.name);
        formDataToSend.append('email', formData.email);
        formDataToSend.append('password', formData.password);
        formDataToSend.append('phone', formData.phone);
        formDataToSend.append('address', formData.address);
        formDataToSend.append('mission', formData.mission);
        formDataToSend.append('category', formData.category);
        if (formData.walletAddress) {
            formDataToSend.append('walletAddress', formData.walletAddress);
        }

        documents.forEach(doc => {
            formDataToSend.append('documents', doc.file);
        });

        const result = await db.saveNGO(formDataToSend);

        setLoading(false);
        if (result.error) {
            alert("Error registering: " + result.error);
        } else {
            // Redirect to login or dashboard
            alert(`Registration successful! Your NGO ID is ${result.data.id}. Please login.`);
            navigate('/ngo/login');
        }
    };

    return (
        <div className="container" style={{ maxWidth: '700px', padding: '3rem 1.5rem' }}>
            <div className="card">
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{ display: 'inline-flex', padding: '1rem', background: 'var(--color-primary-light)', borderRadius: '50%', marginBottom: '1rem' }}>
                        <Building2 size={32} color="var(--color-primary)" />
                    </div>
                    <h2>Register Your NGO</h2>
                    <p style={{ color: 'var(--color-text-muted)' }}>Join our platform to receive donations and make an impact.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="label">Organization Name</label>
                            <input
                                type="text" name="name" className="input" required
                                value={formData.name} onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label className="label">Category</label>
                            <select name="category" className="input" value={formData.category} onChange={handleChange}>
                                <option value="education">Education</option>
                                <option value="health">Healthcare</option>
                                <option value="environment">Environment</option>
                                <option value="poverty">Poverty Relive</option>
                                <option value="animal">Animal Welfare</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="label">Mission Statement / Description</label>
                        <textarea
                            name="mission" className="input" rows="3" required
                            value={formData.mission} onChange={handleChange}
                            placeholder="Tell us about your cause..."
                        ></textarea>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="label">Email Address</label>
                            <input
                                type="email" name="email" className="input" required
                                value={formData.email} onChange={handleChange}
                            />
                        </div>
                        <div className="form-group">
                            <label className="label">Phone Number</label>
                            <input
                                type="tel" name="phone" className="input" required
                                value={formData.phone} onChange={handleChange}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="label">Password</label>
                        <input
                            type="password" name="password" className="input" required
                            value={formData.password} onChange={handleChange}
                            placeholder="Create a password"
                        />
                    </div>

                    <div className="form-group">
                        <label className="label">Crypto Wallet Address (Optional)</label>
                        <input
                            type="text" name="walletAddress" className="input"
                            value={formData.walletAddress} onChange={handleChange}
                            placeholder="e.g., 0x123...abc (for receiving crypto donations)"
                        />
                    </div>

                    <div className="form-group">
                        <label className="label">Office Address</label>
                        <textarea
                            name="address" className="input" rows="2" required
                            value={formData.address} onChange={handleChange}
                        ></textarea>
                    </div>

                    {/* Verification Upload */}
                    <div className="form-group">
                        <label className="label">Verification Documents (Certificate, Photos)</label>
                        <div style={{ border: '2px dashed var(--color-border)', borderRadius: '8px', padding: '2rem', textAlign: 'center', cursor: 'pointer', position: 'relative' }}>
                            <input
                                type="file"
                                multiple
                                accept="image/*,.pdf"
                                onChange={handleFileChange}
                                style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                            />
                            <Upload size={24} style={{ marginBottom: '0.5rem', color: 'var(--color-primary)' }} />
                            <p style={{ margin: 0, fontSize: '0.9rem' }}>Click or Drag to upload photos/docs</p>
                            <p style={{ margin: 0, fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>Max 5MB per file</p>
                        </div>

                        {/* Preview List */}
                        {documents.length > 0 && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '1rem' }}>
                                {documents.map((doc, idx) => (
                                    <div key={idx} style={{ position: 'relative', width: '60px', height: '60px', borderRadius: '4px', overflow: 'hidden', border: '1px solid #ddd' }}>
                                        {doc.file.type.startsWith('image') ? (
                                            <img src={doc.preview} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="preview" />
                                        ) : (
                                            <div style={{ width: '100%', height: '100%', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.6rem' }}>DOC</div>
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => removeDoc(idx)}
                                            style={{
                                                position: 'absolute', top: 0, right: 0, background: 'rgba(0,0,0,0.5)', color: 'white',
                                                border: 'none', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer'
                                            }}
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="btn btn-primary"
                        style={{ width: '100%', justifyContent: 'center', marginTop: '1rem' }}
                        disabled={loading}
                    >
                        {loading ? 'Submitting Application...' : 'Register NGO'}
                    </button>

                    <p style={{ textAlign: 'center', fontSize: '0.9rem', marginTop: '1rem' }}>
                        Already registered? <Link to="/ngo/login" style={{ color: 'var(--color-primary)' }}>Login here</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default NGORegister;
