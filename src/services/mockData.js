export const categories = [
    { id: 'all', label: 'All Causes' },
    { id: 'animal', label: 'Animal Welfare' },
    { id: 'education', label: 'Education' },
    { id: 'health', label: 'Healthcare' },
    { id: 'environment', label: 'Environment' },
    { id: 'poverty', label: 'Poverty Alleviation' }
];

export const ngos = [
    {
        id: 1,
        name: "Paws & Fur Shelter",
        category: "animal",
        description: "Dedicated to rescuing and rehabilitating stray animals in the city.",
        image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=500",
        location: { lat: 12.9716, lng: 77.5946, address: "123 Green Ave, Downtown" },
        trustScore: 98,
        walletAddress: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F"
    },
    {
        id: 2,
        name: "Bright Future Kids",
        category: "education",
        description: "Providing quality education and supplies to underprivileged children.",
        image: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=500",
        location: { lat: 12.9816, lng: 77.6046, address: "45 Knowledge Park" },
        trustScore: 95,
        walletAddress: "0x32Babcde1234567890abcdef1234567890abcdef"
    },
    {
        id: 3,
        name: "Green Earth Initiative",
        category: "environment",
        description: "Planting trees and organizing clean-up drives for a cleaner planet.",
        image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=500",
        location: { lat: 12.9616, lng: 77.5846, address: "88 Eco Lane" },
        trustScore: 92,
        walletAddress: "0x91D0000000000000000000000000000000007F33"
    },
    {
        id: 4,
        name: "MediCare for All",
        category: "health",
        description: "Free medical checkups and medicines for the elderly and poor.",
        image: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&q=80&w=500",
        location: { lat: 12.9916, lng: 77.5746, address: "12 Healing St" },
        trustScore: 99,
        walletAddress: "0x12Abdfe34567890abcdef1234567890abcdef123"
    }
];
