import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { Heart, User, Menu, X, MapPin, Gift, Search } from 'lucide-react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Register from './pages/Register';
import NGOList from './pages/NGOList';
import NGORegister from './pages/NGORegister';
import NGOLogin from './pages/NGOLogin';
import DonorLogin from './pages/DonorLogin';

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
