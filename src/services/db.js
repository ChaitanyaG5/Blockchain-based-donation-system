const API_URL = 'http://localhost:5000/api/auth';

export const db = {
    saveDonor: async (donorData) => {
        try {
            const response = await fetch(`${API_URL}/donor/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(donorData),
            });
            const data = await response.json();
            if (!response.ok) {
                return { data: null, error: data.message || 'Registration failed' };
            }
            // Save user to localStorage
            localStorage.setItem('user', JSON.stringify(data));
            return { data, error: null };
        } catch (error) {
            return { data: null, error: error.message };
        }
    },

    loginDonor: async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/donor/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (!response.ok) {
                return { data: null, error: data.message || 'Login failed' };
            }
            // Save user to localStorage
            localStorage.setItem('user', JSON.stringify(data));
            return { data, error: null };
        } catch (error) {
            return { data: null, error: error.message };
        }
    },

    getDonor: async () => {
        try {
            const userStr = localStorage.getItem('user');
            if (!userStr) return null;
            return JSON.parse(userStr);
        } catch (error) {
            return null;
        }
    },

    saveNGO: async (ngoData) => {
        try {
            // ngoData must be FormData for file upload
            const response = await fetch(`${API_URL}/ngo/register`, {
                method: 'POST',
                body: ngoData, // No Content-Type header needed for FormData
            });
            const data = await response.json();
            if (!response.ok) {
                return { data: null, error: data.message || 'Registration failed' };
            }
            return { data, error: null };
        } catch (error) {
            return { data: null, error: error.message };
        }
    },

    getNGO: async (email, password) => {
        try {
            const response = await fetch(`${API_URL}/ngo/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });
            const data = await response.json();
            if (!response.ok) {
                return { data: null, error: data.message || 'Login failed' };
            }
            // Save user to localStorage
            localStorage.setItem('user', JSON.stringify(data));
            return { data, error: null };
        } catch (error) {
            return { data: null, error: error.message };
        }
    },

    getAllNGOs: async () => {
        try {
            const response = await fetch(`${API_URL}/ngos`);
            const data = await response.json();
            if (!response.ok) {
                return { data: [], error: data.message || 'Failed to fetch NGOs' };
            }
            return { data, error: null };
        } catch (error) {
            return { data: [], error: error.message };
        }
    },

    logTransaction: async (txData) => {
        try {
            const response = await fetch('http://localhost:5000/api/transactions/log', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(txData),
            });
            const data = await response.json();
            if (!response.ok) {
                return { data: null, error: data.message || 'Transaction logging failed' };
            }
            return { data, error: null };
        } catch (error) {
            return { data: null, error: error.message };
        }
    },

    getTransactions: async () => {
        try {
            const response = await fetch('http://localhost:5000/api/transactions');
            const data = await response.json();
            if (!response.ok) {
                return { data: [], error: data.message || 'Failed to fetch transactions' };
            }
            return { data, error: null };
        } catch (error) {
            return { data: [], error: error.message };
        }
    },

    getDonorTransactions: async (donorEmailOrId) => {
        try {
            const endpoint = donorEmailOrId.includes('@')
                ? `http://localhost:5000/api/transactions/user/email/${encodeURIComponent(donorEmailOrId)}`
                : `http://localhost:5000/api/transactions/user/${donorEmailOrId}`;
            const response = await fetch(endpoint);
            const data = await response.json();
            if (!response.ok) {
                return { data: [], error: data.message || 'Failed to fetch donor transactions' };
            }
            return { data, error: null };
        } catch (error) {
            return { data: [], error: error.message };
        }
    },

    logout: async () => {
        localStorage.removeItem('user');
        return { success: true };
    }
};
