import React, { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import type { Property, Ad } from '../types';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import Loading from '../components/common/Loading';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { Plus, Trash, Edit } from 'lucide-react';

const Dashboard: React.FC = () => {
    const { user, signOut } = useAuth();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'properties' | 'ads'>('properties');
    const [properties, setProperties] = useState<Property[]>([]);
    const [ads, setAds] = useState<Ad[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }
        fetchData();
    }, [user, activeTab]);

    const fetchData = async () => {
        setLoading(true);
        if (activeTab === 'properties') {
            const { data } = await supabase.from('properties').select('*').order('created_at', { ascending: false });
            if (data) setProperties(data);
        } else {
            const { data } = await supabase.from('promotions').select('*').order('created_at', { ascending: false });
            if (data) setAds(data);
        }
        setLoading(false);
    };

    const handleDelete = async (id: string, table: 'properties' | 'ads') => {
        if (!confirm('هل أنت متأكد من الحذف؟')) return;

        const tableName = table === 'ads' ? 'promotions' : table;

        try {
            const { error } = await supabase.from(tableName).delete().eq('id', id);

            if (error) {
                console.error('Error deleting:', error);
                if (error.message && error.message.includes('fetch')) {
                    alert('فشل الحذف. قد يكون السبب إضافة حظر الإعلانات (AdBlocker). الرجاء تعطيلها والمحاولة مرة أخرى.');
                } else {
                    alert('حدث خطأ أثناء الحذف: ' + error.message);
                }
            } else {
                fetchData();
            }
        } catch (err) {
            console.error('Exception during delete:', err);
            alert('فشل الاتصال بالخادم. الرجاء التحقق من عدم وجود مانع للإعلانات (AdBlocker) يمنع الطلبات التي تحتوي على كلمة "ads".');
        }
    };

    if (!user) return null;

    return (
        <Layout>
            <div className="container" style={{ padding: 'var(--spacing-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--spacing-lg)' }}>
                    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>لوحة التحكم</h1>
                    <Button variant="danger" size="sm" onClick={() => { signOut(); navigate('/'); }}>تسجيل خروج</Button>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginBottom: 'var(--spacing-md)', borderBottom: '1px solid var(--border-color)' }}>
                    <button
                        onClick={() => setActiveTab('properties')}
                        style={{
                            padding: '10px 20px',
                            borderBottom: activeTab === 'properties' ? '2px solid var(--primary-color)' : 'none',
                            fontWeight: activeTab === 'properties' ? 'bold' : 'normal',
                            color: activeTab === 'properties' ? 'var(--primary-color)' : 'var(--text-secondary)',
                            background: 'none', border: 'none', cursor: 'pointer'
                        }}
                    >
                        العقارات
                    </button>
                    <button
                        onClick={() => setActiveTab('ads')}
                        style={{
                            padding: '10px 20px',
                            borderBottom: activeTab === 'ads' ? '2px solid var(--primary-color)' : 'none',
                            fontWeight: activeTab === 'ads' ? 'bold' : 'normal',
                            color: activeTab === 'ads' ? 'var(--primary-color)' : 'var(--text-secondary)',
                            background: 'none', border: 'none', cursor: 'pointer'
                        }}
                    >
                        الإعلانات
                    </button>
                </div>

                <div style={{ marginBottom: '1rem', textAlign: 'left' }}>
                    <Link to={activeTab === 'properties' ? '/properties/new' : '/ads/new'}>
                        <Button>
                            <Plus size={18} style={{ marginLeft: '4px' }} />
                            إضافة {activeTab === 'properties' ? 'عقار' : 'إعلان'} جديد
                        </Button>
                    </Link>
                </div>

                {loading ? (
                    <Loading />
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {activeTab === 'properties' ? (
                            properties.length === 0 ? <p>لا توجد عقارات</p> :
                                properties.map(p => (
                                    <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface-color)', padding: '1rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                            {p.images && p.images.length > 0 && (
                                                <img src={p.images[0]} alt={p.title} style={{ width: '60px', height: '60px', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                                            )}
                                            <div>
                                                <h3 style={{ fontWeight: 'bold' }}>{p.title}</h3>
                                                <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{p.price.toLocaleString()} - {p.listing_type === 'sale' ? 'للبيع' : "للايجار"}</div>
                                            </div>
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <Link to={`/properties/${p.id}/edit`}>
                                                <Button variant="outline" size="sm"><Edit size={16} /></Button>
                                            </Link>
                                            <Button variant="danger" size="sm" onClick={() => handleDelete(p.id, 'properties')}><Trash size={16} /></Button>
                                        </div>
                                    </div>
                                ))
                        ) : (
                            ads.length === 0 ? <p>لا توجد إعلانات</p> :
                                ads.map(ad => (
                                    <div key={ad.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'var(--surface-color)', padding: '1rem', borderRadius: 'var(--radius-md)', boxShadow: 'var(--shadow-sm)' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                            {ad.image_url ? (
                                                <img src={ad.image_url} alt={ad.title} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '4px' }} />
                                            ) : (
                                                <div style={{ width: '50px', height: '50px', backgroundColor: '#eee', borderRadius: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>No Img</div>
                                            )}
                                            <h3 style={{ fontWeight: 'bold' }}>{ad.title}</h3>
                                        </div>
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <Button variant="danger" size="sm" onClick={() => handleDelete(ad.id, 'ads')}><Trash size={16} /></Button>
                                        </div>
                                    </div>
                                ))
                        )}
                    </div>
                )}
            </div>
        </Layout>
    );
};

export default Dashboard;
