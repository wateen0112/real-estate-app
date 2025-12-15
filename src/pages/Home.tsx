import React, { useEffect, useState } from 'react';
import type { Property } from '../types';
import { supabase } from '../services/supabaseClient';
import Layout from '../components/layout/Layout';
import HeroCarousel from '../components/ads/HeroCarousel';
import PropertyCard from '../components/properties/PropertyCard';
import Loading from '../components/common/Loading';
import Button from '../components/common/Button';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
    const [properties, setProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProperties = async () => {
            const { data } = await supabase
                .from('properties')
                .select('*')
                .order('created_at', { ascending: false })
                .limit(12);

            if (data) setProperties(data);
            setLoading(false);
        };
        fetchProperties();
    }, []);

    return (
        <Layout>
            <div className="container" style={{ padding: 'var(--spacing-md)' }}>
                <HeroCarousel />



                {loading ? (
                    <Loading />
                ) : properties.length > 0 ? (
                    Object.entries(
                        properties.reduce((acc, prop) => {
                            const region = prop.region || 'غير محدد';
                            if (!acc[region]) acc[region] = [];
                            acc[region].push(prop);
                            return acc;
                        }, {} as Record<string, Property[]>)
                    )
                        .sort(([a], [b]) => a.localeCompare(b))
                        .map(([region, regionProps]) => (
                            <div key={region} style={{ marginBottom: 'var(--spacing-xl)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-md)' }}>
                                    <h3 style={{ fontSize: '1.3rem', fontWeight: 'bold', color: 'var(--text-primary)' }}>
                                        عقارات في {region}
                                    </h3>
                                    <Link to="/listings">
                                        <Button variant="outline" size="sm">عرض المزيد</Button>
                                    </Link>
                                </div>
                                <div className="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ display: 'grid', gap: 'var(--spacing-md)' }}>
                                    {regionProps.slice(0, 3).map(p => (
                                        <PropertyCard key={p.id} property={p} />
                                    ))}
                                </div>
                            </div>
                        ))
                ) : (
                    <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-secondary)' }}>
                        لا توجد عقارات مضافة حديثاً
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Home;
