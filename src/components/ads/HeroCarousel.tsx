import React, { useEffect, useState } from 'react';
import type { Ad } from '../../types';
import { supabase } from '../../services/supabaseClient';
import { Link } from 'react-router-dom';

const HeroCarousel: React.FC = () => {
    const [ads, setAds] = useState<Ad[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAds = async () => {
            const { data } = await supabase.from('promotions').select('*').eq('is_active', true);
            if (data) setAds(data);
            setLoading(false);
        };
        fetchAds();
    }, []);

    if (loading) return <div style={{ height: '200px', backgroundColor: '#eee', borderRadius: 'var(--radius-lg)' }}></div>;
    if (ads.length === 0) return null;

    return (
        <div className="carousel" style={{
            display: 'flex',
            overflowX: 'auto',
            scrollSnapType: 'x mandatory',
            gap: 'var(--spacing-md)',
            paddingBottom: 'var(--spacing-md)',
            scrollbarWidth: 'none', // Hide scrollbar Firefox
            msOverflowStyle: 'none'  // Hide scrollbar IE
        }}>
            <style>{`
        .carousel::-webkit-scrollbar { display: none; }
      `}</style>

            {ads.map((ad) => (
                <div key={ad.id} style={{
                    minWidth: '100%',
                    scrollSnapAlign: 'center',
                    position: 'relative',
                    borderRadius: 'var(--radius-lg)',
                    overflow: 'hidden',
                    height: '200px'
                }}>
                    {ad.link_type === 'internal' ? (
                        <Link to={ad.link_value} style={{ display: 'block', height: '100%' }}>
                            <img src={ad.image_url} alt={ad.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '10px', background: 'linear-gradient(transparent, rgba(0,0,0,0.7))', color: '#fff' }}>
                                <h3>{ad.title}</h3>
                            </div>
                        </Link>
                    ) : (
                        <a href={ad.link_value} target="_blank" rel="noopener noreferrer" style={{ display: 'block', height: '100%' }}>
                            <img src={ad.image_url} alt={ad.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: '10px', background: 'linear-gradient(transparent, rgba(0,0,0,0.7))', color: '#fff' }}>
                                <h3>{ad.title}</h3>
                            </div>
                        </a>
                    )}
                </div>
            ))}
        </div>
    );
};

export default HeroCarousel;
