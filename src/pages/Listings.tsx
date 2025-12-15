import React, { useState, useEffect } from 'react';
import type { Property, PropertyType, ListingType } from '../types';
import { aleppoAreas } from '../constants/areas';
import { supabase } from '../services/supabaseClient';
import Layout from '../components/layout/Layout';
import PropertyCard from '../components/properties/PropertyCard';
import Loading from '../components/common/Loading';
import Button from '../components/common/Button';
import { Search } from 'lucide-react';

const Listings: React.FC = () => {
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        min_price: '',
        max_price: '',
        region: '',
        min_rooms: '',
        type: '',
        listing_type: ''
    });
    const [showRegionList, setShowRegionList] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const fetchProperties = async () => {
        setLoading(true);
        let query = supabase.from('properties').select('*');

        if (filters.type) query = query.eq('type', filters.type);
        if (filters.listing_type) query = query.eq('listing_type', filters.listing_type);
        if (filters.min_price) query = query.gte('price', filters.min_price);
        if (filters.max_price) query = query.lte('price', filters.max_price);
        if (filters.region) query = query.eq('region', filters.region);
        if (filters.min_rooms) query = query.gte('rooms', filters.min_rooms);

        const { data } = await query.order('created_at', { ascending: false });
        if (data) setProperties(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchProperties();
    }, []); // Initial load

    const handleApplyFilters = () => {
        fetchProperties();
        setShowFilters(false);
    };

    return (
        <Layout>
            <div className="container" style={{ padding: 'var(--spacing-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>كل العقارات</h2>
                    <Button variant="secondary" size="sm" onClick={() => setShowFilters(!showFilters)}>
                        <Search size={16} style={{ marginLeft: '8px' }} />
                        تصفية وبحث
                    </Button>
                </div>

                {showFilters && (
                    <div style={{ backgroundColor: 'var(--surface-color)', padding: 'var(--spacing-md)', borderRadius: 'var(--radius-md)', marginBottom: 'var(--spacing-md)', boxShadow: 'var(--shadow-sm)' }}>
                        <div className="grid-cols-1 sm:grid-cols-2" style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                            <div>
                                <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>نوع العقار</label>
                                <select
                                    style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                                    value={filters.type}
                                    onChange={e => setFilters({ ...filters, type: e.target.value as PropertyType })}
                                >
                                    <option value="">الكل</option>
                                    <option value="home">منزل (Home)</option>
                                    <option value="shop">محل (Shop)</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>نوع العرض</label>
                                <select
                                    style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                                    value={filters.listing_type}
                                    onChange={e => setFilters({ ...filters, listing_type: e.target.value as ListingType })}
                                >
                                    <option value="">الكل</option>
                                    <option value="sale">بيع</option>
                                    <option value="rent">إيجار</option>
                                </select>
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>أقل سعر</label>
                                <input
                                    type="number"
                                    style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                                    value={filters.min_price}
                                    onChange={e => setFilters({ ...filters, min_price: e.target.value })}
                                    placeholder="0"
                                />
                            </div>
                            <div>
                                <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>أعلى سعر</label>
                                <input
                                    type="number"
                                    style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                                    value={filters.max_price}
                                    onChange={e => setFilters({ ...filters, max_price: e.target.value })}
                                    placeholder=""
                                />
                            </div>
                        </div>
                        <div className="mt-4 relative" style={{ marginTop: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>المنطقة</label>
                            <input
                                type="text"
                                value={filters.region}
                                onChange={(e) => {
                                    setFilters({ ...filters, region: e.target.value });
                                    setShowRegionList(true);
                                }}
                                onFocus={() => setShowRegionList(true)}
                                onBlur={() => setTimeout(() => setShowRegionList(false), 200)}
                                placeholder="ابحث عن المنطقة..."
                                style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                                autoComplete="off"
                            />
                            {showRegionList && filters.region && (
                                <ul style={{
                                    position: 'absolute',
                                    zIndex: 50,
                                    width: '100%',
                                    marginTop: '4px',
                                    backgroundColor: 'white',
                                    border: '1px solid #e5e7eb',
                                    borderRadius: '0.375rem',
                                    boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)',
                                    maxHeight: '15rem',
                                    overflowY: 'auto'
                                }}>
                                    {aleppoAreas.filter(area => area.includes(filters.region)).map((area, index) => (
                                        <li
                                            key={index}
                                            style={{ padding: '0.5rem 1rem', cursor: 'pointer', fontSize: '0.875rem' }}
                                            className="hover:bg-gray-100"
                                            onMouseDown={() => {
                                                setFilters({ ...filters, region: area });
                                                setShowRegionList(false);
                                            }}
                                        >
                                            {area}
                                        </li>
                                    ))}
                                    {aleppoAreas.filter(area => area.includes(filters.region)).length === 0 && (
                                        <li style={{ padding: '0.5rem 1rem', color: '#6b7280', fontSize: '0.875rem' }}>لا توجد نتائج</li>
                                    )}
                                </ul>
                            )}
                        </div>

                        <div style={{ marginTop: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '4px', fontSize: '0.9rem' }}>عدد الغرف (للمنازل)</label>
                            <input
                                type="number"
                                style={{ width: '100%', padding: '8px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-color)' }}
                                value={filters.min_rooms}
                                onChange={e => setFilters({ ...filters, min_rooms: e.target.value })}
                                placeholder="أقل عدد غرف"
                            />
                        </div>

                        <div style={{ marginTop: '1rem', textAlign: 'left' }}>
                            <Button onClick={handleApplyFilters}>بحث الآن</Button>
                        </div>
                    </div>
                )}

                {loading ? (
                    <Loading />
                ) : properties.length > 0 ? (
                    <div className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                        {properties.map(p => (
                            <PropertyCard key={p.id} property={p} />
                        ))}
                    </div>
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        لا توجد عقارات مطابقة للبحث
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Listings;
