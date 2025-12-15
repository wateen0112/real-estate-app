import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import type { Property } from '../types';
import { supabase } from '../services/supabaseClient';
import Layout from '../components/layout/Layout';
import Loading from '../components/common/Loading';
import Button from '../components/common/Button';
import { ArrowRight, Facebook, Twitter, Instagram, Link as LinkIcon, Check, Copy, MapPin } from 'lucide-react';
import PropertyCard from '../components/properties/PropertyCard';

const PropertyDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [property, setProperty] = useState<Property | null>(null);
    const [suggestedProperties, setSuggestedProperties] = useState<Property[]>([]);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    const handleShare = (platform: 'facebook' | 'twitter' | 'instagram' | 'copy') => {
        if (!property) return;
        const url = window.location.href;
        const text = `تحقق من هذا العقار: ${property.title}`;

        if (platform === 'facebook') {
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        } else if (platform === 'twitter') {
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank');
        } else {
            // Instagram also just copies link as no meaningful web share API exists for feed
            navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
            if (platform === 'instagram') {
                alert('تم نسخ الرابط! يمكنك نشره الآن على انستجرام.');
            }
        }
    };

    useEffect(() => {
        const fetchProperty = async () => {
            if (!id) return;
            // Fetch main property
            const { data, error } = await supabase.from('properties').select('*').eq('id', id).single();
            if (!error && data) {
                setProperty(data);

                // Fetch suggested properties
                // Logic: Same type, price within +/- 20%
                const minPrice = data.price * 0.8;
                const maxPrice = data.price * 1.2;

                const { data: suggestions } = await supabase
                    .from('properties')
                    .select('*')
                    .eq('type', data.type)
                    .neq('id', id) // Exclude current
                    .gte('price', minPrice)
                    .lte('price', maxPrice)
                    .limit(3);

                if (suggestions) {
                    setSuggestedProperties(suggestions);
                }
            } else {
                // Handle not found
            }
            setLoading(false);
        };
        fetchProperty();
    }, [id]);

    if (loading) return <Layout><Loading /></Layout>;
    if (!property) return <Layout><div className="container p-4">لم يتم العثور على العقار</div></Layout>;

    return (
        <Layout>
            <div className="container" style={{ padding: 'var(--spacing-md)' }}>
                <Button variant="outline" size="sm" onClick={() => navigate(-1)} style={{ marginBottom: 'var(--spacing-md)' }}>
                    <ArrowRight size={16} style={{ marginLeft: '4px' }} />
                    عودة
                </Button>

                {/* Gallery */}
                <div style={{
                    display: 'flex',
                    overflowX: 'auto',
                    gap: '10px',
                    scrollSnapType: 'x mandatory',
                    marginBottom: 'var(--spacing-md)',
                    borderRadius: 'var(--radius-lg)',
                    height: '300px'
                }}>
                    {property.images && property.images.length > 0 ? property.images.map((img, idx) => (
                        <img key={idx} src={img} alt={`Slide ${idx}`} style={{
                            minWidth: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            scrollSnapAlign: 'center',
                        }} />
                    )) : (
                        <div style={{ width: '100%', backgroundColor: '#eee', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            لا توجد صور
                        </div>
                    )}
                </div>

                {/* Share Buttons */}
                <div className=' py-2' style={{ display: 'flex', gap: '1rem', marginBottom: 'var(--spacing-md)', overflowX: 'auto', paddingBottom: '5px' }}>
                    <button onClick={() => handleShare('facebook')} className="flex items-center justify-center mx-2 w-[30px] h-[30px] bg-blue-600 text-white rounded-full hover:bg-blue-700 transition-colors">
                        <Facebook size={18} />
                    </button>

                    <button onClick={() => handleShare('instagram')} className="flex items-center justify-center mx-2 w-[30px] h-[30px] bg-gradient-to-r from-purple-500 via-pink-500 to-orange-500 text-white rounded-full hover:opacity-90 transition-opacity">
                        <Instagram size={18} />
                    </button>
                    <button onClick={() => handleShare('copy')} className="flex items-center gap-2 w-[90px] h-[30px] px-2 bg-gray-100 text-gray-700 rounded-full hover:bg-gray-200 transition-colors whitespace-nowrap">
                        {copied ? <Check size={18} className="text-green-500" /> : <LinkIcon size={18} />}
                        <span className="text-sm">{copied ? 'تم النسخ' : 'نسخ الرابط'}</span>
                    </button>
                </div>

                {/* Info */}
                <div style={{ backgroundColor: 'var(--surface-color)', padding: 'var(--spacing-lg)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                        <h1 style={{ margin: 0, fontSize: '1.5rem', fontWeight: 'bold' }}>{property.title}</h1>
                        <span style={{
                            backgroundColor: property.listing_type === 'sale' ? 'var(--primary-color)' : 'var(--secondary-color)',
                            color: '#fff',
                            padding: '4px 12px',
                            borderRadius: 'var(--radius-full)',
                            fontSize: '0.9rem'
                        }}>
                            {property.listing_type === 'sale' ? 'للبيع' : 'للإيجار'}
                        </span>
                    </div>
                    {property.region && (
                        <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                            <MapPin size={18} style={{ marginLeft: '4px' }} />
                            <span>{property.region}</span>
                        </div>
                    )}

                    <div style={{ color: 'var(--primary-color)', fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>
                        {property.price.toLocaleString()} {property.listing_type === 'rent' ? 'دولار/شهر' : 'دولار'}
                    </div>

                    <div className="grid-cols-2" style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem', padding: '1rem', backgroundColor: 'var(--background-color)', borderRadius: 'var(--radius-md)' }}>
                        <div>
                            <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.9rem' }}>المساحة</span>
                            <span style={{ fontWeight: 'bold' }}>{property.area} م²</span>
                        </div>
                        {property.region && (
                            <div>
                                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.9rem' }}>المنطقة</span>
                                <span style={{ fontWeight: 'bold' }}>{property.region}</span>
                            </div>
                        )}
                        <div>
                            <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.9rem' }}>النوع</span>
                            <span style={{ fontWeight: 'bold' }}>{property.type === 'home' ? 'منزل' : 'محل تجاري'}</span>
                        </div>
                        {property.floor_number !== null && property.type === 'home' && (
                            <div>
                                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.9rem' }}>الطابق</span>
                                <span style={{ fontWeight: 'bold' }}>{property.floor_number}</span>
                            </div>
                        )}
                        {property.rooms && property.type === 'home' && (
                            <div>
                                <span style={{ color: 'var(--text-secondary)', display: 'block', fontSize: '0.9rem' }}>عدد الغرف</span>
                                <span style={{ fontWeight: 'bold' }}>{property.rooms}</span>
                            </div>
                        )}
                    </div>

                    <div>
                        <h3 style={{ fontSize: '1.1rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>الوصف</h3>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                            {property.description}
                        </p>
                    </div>
                </div>

                {/* Suggested Properties */}
                {suggestedProperties.length > 0 && (
                    <div style={{ marginTop: '2rem' }}>
                        <h2 style={{ fontSize: '1.3rem', fontWeight: 'bold', marginBottom: '1rem' }}>عقارات مشابهة قد تعجبك</h2>
                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                            gap: '1rem'
                        }}>
                            {suggestedProperties.map(p => (
                                <PropertyCard key={p.id} property={p} />
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default PropertyDetails;
