import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, Marker, InfoWindow } from '@react-google-maps/api';

const mapContainerStyle = {
    width: '100%',
    height: '100%',
    borderRadius: '12px'
};

const defaultCenter = {
    lat: 12.9716,
    lng: 77.5946
};

// Styles to remove default points of interest to reduce clutter if needed
const options = {
    disableDefaultUI: false,
    zoomControl: true,
};

const MapComponent = ({ userLocation, ngos, onMarkerClick, selectedNGO, onMapLoad }) => {
    const [map, setMap] = useState(null);

    const onLoad = useCallback(function callback(map) {
        setMap(map);
        if (onMapLoad) onMapLoad(map);
    }, [onMapLoad]);

    const onUnmount = useCallback(function callback(map) {
        setMap(null);
    }, []);

    return (
        <GoogleMap
            mapContainerStyle={mapContainerStyle}
            center={userLocation || defaultCenter}
            zoom={14}
            onLoad={onLoad}
            onUnmount={onUnmount}
            options={options}
        >
            {/* User Location Marker */}
            {userLocation && (
                <Marker
                    position={userLocation}
                    title="You are here"
                    icon={{
                        path: window.google?.maps?.SymbolPath?.CIRCLE,
                        scale: 8,
                        fillColor: "#10b981", // Emerald 500
                        fillOpacity: 1,
                        strokeWeight: 2,
                        strokeColor: "white",
                    }}
                />
            )}

            {/* NGO Markers */}
            {ngos.map((ngo) => (
                <Marker
                    key={ngo.place_id || ngo.id}
                    position={ngo.geometry?.location || ngo.location}
                    onClick={() => onMarkerClick(ngo)}
                    title={ngo.name}
                />
            ))}

            {/* Info Window for Selected NGO */}
            {selectedNGO && (
                <InfoWindow
                    position={selectedNGO.geometry?.location || selectedNGO.location}
                    onCloseClick={() => onMarkerClick(null)}
                >
                    <div style={{ padding: '8px', maxWidth: '200px' }}>
                        <h4 style={{ margin: '0 0 8px 0', fontSize: '16px' }}>{selectedNGO.name}</h4>
                        <p style={{ margin: 0, fontSize: '13px', color: '#555' }}>
                            {selectedNGO.vicinity || selectedNGO.location?.address}
                        </p>
                    </div>
                </InfoWindow>
            )}
        </GoogleMap>
    );
};

export default React.memo(MapComponent);
