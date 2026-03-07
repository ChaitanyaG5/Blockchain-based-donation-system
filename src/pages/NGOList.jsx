import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Search, MapPin, Star, AlertTriangle } from 'lucide-react';
import { useJsApiLoader } from '@react-google-maps/api';
import { ngos as mockNgos } from '../services/mockData';
import { db } from '../services/db';
import Filters from '../components/Filters';
import DonationModal from '../components/DonationModal';
import MapComponent from '../components/MapComponent';

const libraries = ['places'];

const NGOList = () => {
    const { isLoaded, loadError } = useJsApiLoader({
        googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
        libraries,
    });

    const [searchTerm, setSearchTerm] = useState('');
    const [category, setCategory] = useState('all');
    const [radius, setRadius] = useState(25);
    const [selectedNGO, setSelectedNGO] = useState(null);
    const [mapInstance, setMapInstance] = useState(null);
    const [places, setPlaces] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [usingMockData, setUsingMockData] = useState(false);
    const [apiError, setApiError] = useState(null);

    // Default User Location (Bangalore)
    const [userLocation, setUserLocation] = useState({ lat: 12.9716, lng: 77.5946 });

    // Get real user location if possible
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    setUserLocation({
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    });
                },
                () => console.log('Geolocation permission denied or error')
            );
        }
    }, []);

    // Search Places using Google Maps Places API
    const searchPlaces = useCallback(() => {
        if (!mapInstance || !window.google) return;

        // If no API key, fallback to mock data immediately
        if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
            setUsingMockData(true);
            setPlaces(mockNgos);
            return;
        }

        setIsLoading(true);
        const service = new window.google.maps.places.PlacesService(mapInstance);

        const request = {
            location: userLocation,
            radius: radius * 1000, // Convert km to meters
            keyword: `NGO ${searchTerm} ${category !== 'all' ? category : ''}`,
            type: ['establishment'] // 'ngo' is not a standard type, rely on keyword
        };

        service.nearbySearch(request, (results, status) => {
            setIsLoading(false);
            if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
                setUsingMockData(false);
                // Transform Google Place result to our NGO shape
                const transformedPlaces = results.map(place => ({
                    id: place.place_id,
                    name: place.name,
                    category: category !== 'all' ? category : 'General',
                    description: place.vicinity || 'No description available.',
                    image: place.photos?.[0]?.getUrl() || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=500', // Placeholder if no photo
                    location: {
                        lat: place.geometry.location.lat(),
                        lng: place.geometry.location.lng(),
                        address: place.vicinity
                    },
                    trustScore: 85 + Math.floor(Math.random() * 15), // Mock trust score for now
                    geometry: place.geometry
                }));
                setPlaces(transformedPlaces);
                setApiError(null);
            } else {
                console.warn('Google Places API Error or No Results:', status);
                setApiError(status);
                // Fallback to mock data if ZERO_RESULTS or API error
                setUsingMockData(true);
                // Filter mock data locally
                const filteredMock = mockNgos.filter(n =>
                    (n.name.toLowerCase().includes(searchTerm.toLowerCase()) || n.description.toLowerCase().includes(searchTerm.toLowerCase())) &&
                    (category === 'all' || n.category === category)
                );
                setPlaces(filteredMock);
            }
        });
    }, [mapInstance, searchTerm, category, radius, userLocation]);

    // Trigger search when dependencies change
    useEffect(() => {
        // Debounce search to avoid API quota limits
        const timeoutId = setTimeout(() => {
            if (isLoaded) {
                searchPlaces();
            } else if (loadError || !import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
                // If Maps API fails to load or no key, use mock data
                setUsingMockData(true);
                setPlaces(mockNgos);
            }
        }, 500);

        return () => clearTimeout(timeoutId);
        return () => clearTimeout(timeoutId);
    }, [searchPlaces, isLoaded, loadError]);


    // Fetch from DB if no Google Maps API or as hybrid approach
    useEffect(() => {
        const fetchNGOs = async () => {
            // Only fetch if we aren't already searching via Google Maps or if we want to mix data
            // For this fix, let's prefer DB data if Google Maps fails or returns nothing relevant?
            // Or simply load DB data initially.

            setIsLoading(true);
            const { data, error } = await db.getAllNGOs();

            if (data && data.length > 0) {
                // Transform DB data to match frontend structure
                const dbNgos = data.map(ngo => ({
                    id: ngo._id,
                    name: ngo.name,
                    category: ngo.category,
                    description: ngo.mission,
                    // Check if 'documents' has images or use placeholder
                    image: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=500',
                    location: {
                        lat: userLocation.lat + (Math.random() - 0.5) * 0.05, // Randomize slightly around user as we don't have geocoding yet
                        lng: userLocation.lng + (Math.random() - 0.5) * 0.05,
                        address: ngo.address
                    },
                    trustScore: 90,
                    email: ngo.email,
                    phone: ngo.phone
                }));

                // Combine or override? Let's override for now if we are in "empty site" scenario
                if (!import.meta.env.VITE_GOOGLE_MAPS_API_KEY) {
                    setPlaces(dbNgos);
                    setUsingMockData(false);
                } else {
                    // If we have maps, maybe we just append or use these? 
                    // For now, let's just log them or set them if places is empty?
                    // Let's set them if places is mock data
                    if (usingMockData) {
                        setPlaces(dbNgos);
                        setUsingMockData(false);
                    }
                }
            }
            setIsLoading(false);
        };

        fetchNGOs();
    }, [userLocation]); // Re-run if user location changes (for mock coordinates)


    const handleMarkerClick = useCallback((ngo) => {
        setSelectedNGO(ngo);
    }, []);

    return (
        <div className="container" style={{ padding: '2rem 1.5rem', height: 'calc(100vh - 80px)', display: 'flex', flexDirection: 'column' }}>
            <div style={{ marginBottom: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0 }}>Find NGOs Near You</h2>
                {(usingMockData || !import.meta.env.VITE_GOOGLE_MAPS_API_KEY) && (
                    <div style={{ fontSize: '0.85rem', color: 'orange', display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.5rem', border: '1px solid orange', borderRadius: '4px' }}>
                        <AlertTriangle size={16} />
                        {!import.meta.env.VITE_GOOGLE_MAPS_API_KEY
                            ? "Google Maps API Key missing. Showing demo data."
                            : "Showing fallback/demo data."}
                    </div>
                )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'minmax(350px, 1fr) 1.5fr', gap: '2rem', flex: 1, minHeight: 0 }}>
                {/* Left Column: Search & List */}
                <div style={{ display: 'flex', flexDirection: 'column', minHeight: 0, overflow: 'hidden' }}>

                    {/* Controls */}
                    <div style={{ marginBottom: '1rem', flexShrink: 0 }}>
                        <div style={{ position: 'relative', marginBottom: '1rem' }}>
                            <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }} />
                            <input
                                type="text"
                                placeholder="Search NGOs..."
                                className="input"
                                style={{ paddingLeft: '3rem', width: '100%' }}
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <Filters
                            currentCategory={category}
                            setCategory={setCategory}
                            radius={radius}
                            setRadius={setRadius}
                        />
                    </div>

                    {/* Results List */}
                    <div style={{ overflowY: 'auto', paddingRight: '0.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {isLoading ? (
                            <div style={{ textAlign: 'center', padding: '2rem' }}>Loading map results...</div>
                        ) : places.length > 0 ? (
                            places.map(ngo => (
                                <div
                                    key={ngo.id}
                                    className={`card ${selectedNGO?.id === ngo.id ? 'highlighted' : ''}`}
                                    style={{
                                        padding: '1rem',
                                        display: 'flex',
                                        gap: '1rem',
                                        cursor: 'pointer',
                                        border: selectedNGO?.id === ngo.id ? '2px solid var(--color-primary)' : '1px solid var(--color-border)'
                                    }}
                                    onClick={() => setSelectedNGO(ngo)}
                                >
                                    <img
                                        src={ngo.image}
                                        alt={ngo.name}
                                        style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '8px', flexShrink: 0 }}
                                    />
                                    <div style={{ flex: 1 }}>
                                        <h4 style={{ margin: '0 0 0.25rem 0' }}>{ngo.name}</h4>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'var(--color-text-muted)', marginBottom: '0.5rem' }}>
                                            <MapPin size={12} /> {ngo.location.address}
                                        </div>
                                        <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                                            {ngo.description}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--color-text-muted)' }}>
                                No NGOs found.
                            </div>
                        )}
                    </div>
                </div>

                {/* Right Column: Map */}
                <div style={{ borderRadius: '12px', overflow: 'hidden', height: '100%', minHeight: '400px' }}>
                    {isLoaded ? (
                        <MapComponent
                            userLocation={userLocation}
                            ngos={places}
                            onMarkerClick={handleMarkerClick}
                            selectedNGO={selectedNGO}
                            onMapLoad={setMapInstance}
                        />
                    ) : (
                        <div style={{ width: '100%', height: '100%', background: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {loadError ? `Map Error: ${loadError.message}` : "Loading Maps..."}
                        </div>
                    )}
                </div>
            </div>

            {selectedNGO && (
                <DonationModal ngo={selectedNGO} onClose={() => setSelectedNGO(null)} />
            )}
        </div>
    );
};

export default NGOList;

