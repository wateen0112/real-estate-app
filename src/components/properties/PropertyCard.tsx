import React from 'react';
import type { Property } from '../../types';
import { Link } from 'react-router-dom';
import { Home, MapPin, Bed } from 'lucide-react';

interface Props {
    property: Property;
}

const PropertyCard: React.FC<Props> = ({ property }) => {
    return (
        <Link to={`/properties/${property.id}`} className="property-card" style={{ display: 'block' }}>
            <div style={{
                backgroundColor: 'var(--surface-color)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-sm)',
                overflow: 'hidden',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                transition: 'transform 0.2s',
            }}>
                {/* Image */}
                <div style={{ position: 'relative', height: '200px', backgroundColor: '#eee' }}>
                    {property.images && property.images.length > 0 ? (
                        <img
                            src={property.images[0]}
                            alt={property.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#aaa' }}>
                            <Home size={40} />
                        </div>
                    )}
                    <span style={{
                        position: 'absolute',
                        top: '10px',
                        left: '10px', // RTL reversed logic visually, but CSS handles direction:rtl so Left is actually Left.
                        backgroundColor: property.listing_type === 'sale' ? 'var(--primary-color)' : 'var(--secondary-color)',
                        color: '#fff',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.8rem',
                        fontWeight: 'bold'
                    }}>
                        {property.listing_type === 'sale' ? 'للبيع' : 'للإيجار'}
                    </span>
                </div>

                {/* Content */}
                <div style={{ padding: 'var(--spacing-md)', flex: 1, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', margin: 0 }}>{property.title}</h3>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        <MapPin size={16} />
                        <span>{property.type === 'home' ? 'منزل/شقة' : 'محل تجاري'}</span>
                        <span>•</span>
                        <span>{property.area} م²</span>
                        {property.rooms && (
                            <>
                                <span>•</span>
                                <Bed size={16} />
                                <span>{property.rooms}</span>
                            </>
                        )}
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid var(--border-color)', fontWeight: 'bold', color: 'var(--primary-color)', fontSize: '1.1rem' }}>
                        {property.price.toLocaleString()} {property.listing_type === 'rent' ? 'دولار/شهر' : 'دولار'}
                    </div>
                </div>
            </div>
        </Link>
    );
};

export default PropertyCard;
