import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icon issue with webpack
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png').default,
    iconUrl: require('leaflet/dist/images/marker-icon.png').default,
    shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
});

// Custom marker icon for lands
const landIcon = new L.Icon({
    iconUrl: 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNSIgaGVpZ2h0PSI0MSIgdmlld0JveD0iMCAwIDI1IDQxIj48cGF0aCBmaWxsPSIjMWU4OGU1IiBkPSJNMTIuNSAwQzUuNiAwIDAgNS42IDAgMTIuNWMwIDguNCAxMi41IDI4LjUgMTIuNSAyOC41UzI1IDIwLjkgMjUgMTIuNUMyNSA1LjYgMTkuNCAwIDEyLjUgMHptMCAxN2MtMi41IDAtNC41LTItNC41LTQuNXMyLTQuNSA0LjUtNC41IDQuNSAyIDQuNSA0LjUtMiA0LjUtNC41IDQuNXoiLz48L3N2Zz4=',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowUrl: require('leaflet/dist/images/marker-shadow.png').default,
    shadowSize: [41, 41]
});

// Component to handle map clicks for location selection
function LocationMarker({ position, setPosition, draggable = true }) {
    useMapEvents({
        click(e) {
            if (setPosition) {
                setPosition(e.latlng);
            }
        },
    });

    return position === null ? null : (
        <Marker
            position={position}
            draggable={draggable}
            eventHandlers={{
                dragend: (e) => {
                    if (setPosition) {
                        setPosition(e.target.getLatLng());
                    }
                },
            }}
            icon={landIcon}
        >
            <Popup>
                <div>
                    <strong>Selected Location</strong><br />
                    Latitude: {position.lat.toFixed(6)}<br />
                    Longitude: {position.lng.toFixed(6)}
                </div>
            </Popup>
        </Marker>
    );
}

/**
 * Reusable Map Component
 * @param {Object} props
 * @param {Array} props.center - [lat, lng] center coordinates
 * @param {Number} props.zoom - Initial zoom level
 * @param {Array} props.markers - Array of marker objects {lat, lng, popup}
 * @param {Function} props.onLocationSelect - Callback when location is selected
 * @param {Boolean} props.interactive - Enable/disable interaction
 * @param {String} props.height - Map container height
 * @param {Object} props.selectedPosition - Current selected position
 * @param {Function} props.setSelectedPosition - Function to update position
 */
const MapComponent = ({
    center = [0.0236, 37.9062], // Default to Nairobi, Kenya
    zoom = 7,
    markers = [],
    onLocationSelect,
    interactive = true,
    height = '400px',
    selectedPosition = null,
    setSelectedPosition = null,
    draggableMarker = true,
}) => {
    const mapStyle = {
        height: height,
        width: '100%',
        borderRadius: '8px',
        zIndex: 1,
    };

    return (
        <div style={mapStyle}>
            <MapContainer
                center={center}
                zoom={zoom}
                scrollWheelZoom={interactive}
                style={{ height: '100%', width: '100%', borderRadius: '8px' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {/* Render static markers */}
                {markers.map((marker, idx) => (
                    <Marker
                        key={idx}
                        position={[marker.lat, marker.lng]}
                        icon={landIcon}
                    >
                        {marker.popup && (
                            <Popup>
                                <div dangerouslySetInnerHTML={{ __html: marker.popup }} />
                            </Popup>
                        )}
                    </Marker>
                ))}

                {/* Render interactive location marker */}
                {interactive && setSelectedPosition && (
                    <LocationMarker
                        position={selectedPosition}
                        setPosition={(latlng) => {
                            setSelectedPosition(latlng);
                            if (onLocationSelect) {
                                onLocationSelect(latlng);
                            }
                        }}
                        draggable={draggableMarker}
                    />
                )}
            </MapContainer>
        </div>
    );
};

export default MapComponent;
