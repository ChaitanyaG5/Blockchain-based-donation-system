import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Heart, User, Menu, X, MapPin, Gift, Search } from 'lucide-react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import NGOList from './pages/NGOList';
import NGORegister from './pages/NGORegister';
import NGOLogin from './pages/NGOLogin';
import NGODashboard from './pages/NGODashboard';
import DonorLogin from './pages/DonorLogin';
import Explorer from './pages/Explorer';
import AdminLogin from './pages/AdminLogin';
import AdminDashboard from './pages/AdminDashboard';
import DonorHistory from './pages/DonorHistory';

function App() {
    return (
        <Router>
            <div className="app-container">
                <Navbar />
                <main>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/donor/login" element={<DonorLogin />} />
                        <Route path="/ngos" element={<NGOList />} />
                        <Route path="/ngo/register" element={<NGORegister />} />
                        <Route path="/ngo/login" element={<NGOLogin />} />
                        <Route path="/ngo/dashboard" element={<NGODashboard />} />
                        <Route path="/explorer" element={<Explorer />} />
                        <Route path="/donor/history" element={<DonorHistory />} />
                        <Route path="/admin/login" element={<AdminLogin />} />
                        <Route path="/admin/dashboard" element={<AdminDashboard />} />
                    </Routes>
                </main>
                <footer style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)', marginTop: '4rem' }}>
                    <p>© 2024 HopeConnect. Empowering Generosity with Blockchain Transparency.</p>
                </footer>
            </div>
        </Router>
    );
}

export default App;
