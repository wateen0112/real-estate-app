import React, { useState, useEffect } from 'react';
import { supabase } from '../services/supabaseClient';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';

import { aleppoAreas } from '../constants/areas';

const resizeImage = (file: File, scale: number): Promise<File> => {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d')!;
            const newWidth = img.width * Math.sqrt(scale);
            const newHeight = img.height * Math.sqrt(scale);
            canvas.width = newWidth;
            canvas.height = newHeight;
            ctx.drawImage(img, 0, 0, newWidth, newHeight);
            canvas.toBlob((blob) => {
                const resizedFile = new File([blob!], file.name, { type: file.type });
                resolve(resizedFile);
            }, file.type);
        };
        img.src = URL.createObjectURL(file);
    });
};

const PropertyForm: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        region: '',
        area: '',
        rooms: '',
        floor_number: '',
        type: 'home',
        listing_type: 'sale',
        price: '',
        images: [] as string[]
    });
    const [uploading, setUploading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showRegionList, setShowRegionList] = useState(false);

    useEffect(() => {
        if (id) {
            const fetchProp = async () => {
                const { data } = await supabase.from('properties').select('*').eq('id', id).single();
                if (data) {
                    setFormData({
                        ...data,
                        region: data.region || '',
                        area: data.area.toString(),
                        floor_number: data.floor_number?.toString() || '',
                        rooms: data.rooms?.toString() || '',
                        price: data.price.toString()
                    });
                }
            };
            fetchProp();
        }
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;

        const files = Array.from(e.target.files);
        if (formData.images.length + files.length > 5) {
            alert('لا يمكن رفع أكثر من 5 صور');
            return;
        }

        setUploading(true);
        const newImages: string[] = [];

        for (const file of files) {
            const resizedFile = await resizeImage(file, 0.3);
            const fileExt = resizedFile.name.split('.').pop();
            const fileName = `${Math.random()}.${fileExt}`;
            const filePath = `${fileName}`;

            // Note: 'property-images' bucket must exist in Supabase
            const { error: uploadError } = await supabase.storage.from('property-images').upload(filePath, resizedFile);

            if (uploadError) {
                console.error('Error uploading image:', uploadError);
                if (uploadError.message.includes('Bucket not found')) {
                    alert('خطأ: لم يتم إنشاء مخزن الصور (Bucket) في Supabase.\nالرجاء تشغيل ملف supabase_storage_setup.sql في لوحة تحكم Supabase.');
                } else {
                    alert(`فشل رفع الصورة: ${file.name}\n${uploadError.message}`);
                }
            } else {
                const { data } = supabase.storage.from('property-images').getPublicUrl(filePath);
                newImages.push(data.publicUrl);
            }
        }

        setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
        setUploading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        setLoading(true);

        const payload = {
            title: formData.title,
            description: formData.description,
            region: formData.region,
            area: parseFloat(formData.area),
            floor_number: formData.floor_number ? parseInt(formData.floor_number) : null,
            rooms: formData.rooms ? parseInt(formData.rooms) : null,
            type: formData.type,
            listing_type: formData.listing_type,
            price: parseFloat(formData.price),
            images: formData.images,
            user_id: user.id
        };

        let error;
        if (id) {
            const { error: err } = await supabase.from('properties').update(payload).eq('id', id);
            error = err;
        } else {
            const { error: err } = await supabase.from('properties').insert([payload]);
            error = err;
        }

        if (error) {
            alert('Error saving property: ' + error.message);
        } else {
            navigate('/dashboard');
        }
        setLoading(false);
    };

    return (
        <Layout>
            <div className="container overflow-x-hidden" style={{ padding: 'var(--spacing-md)' }}>
                <h2 style={{ marginBottom: '1rem', fontWeight: 'bold' }}>{id ? 'تعديل عقار' : 'إضافة عقار جديد'}</h2>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', backgroundColor: 'var(--surface-color)', padding: '1rem', borderRadius: 'var(--radius-lg)' }}>
                    <div>
                        <label className="block mb-2 text-sm">عنوان الإعلان</label>
                        <input name="title" value={formData.title} onChange={handleChange} required className="w-full p-2 border rounded" />
                    </div>

                    <div className="relative">
                        <label className="block mb-2 text-sm">المنطقة</label>
                        <input
                            type="text"
                            name="region"
                            value={formData.region}
                            onChange={(e) => {
                                setFormData({ ...formData, region: e.target.value });
                                setShowRegionList(true);
                            }}
                            onFocus={() => setShowRegionList(true)}
                            onBlur={() => setTimeout(() => setShowRegionList(false), 200)}
                            placeholder="ابحث عن المنطقة..."
                            className="w-full p-2 border rounded"
                            autoComplete="off"
                        />
                        {showRegionList && (
                            <ul className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                                {aleppoAreas.filter(area => area.includes(formData.region)).map((area, index) => (
                                    <li
                                        key={index}
                                        className="px-4 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                                        onMouseDown={() => {
                                            setFormData({ ...formData, region: area });
                                            setShowRegionList(false);
                                        }}
                                    >
                                        {area}
                                    </li>
                                ))}
                                {aleppoAreas.filter(area => area.includes(formData.region)).length === 0 && (
                                    <li className="px-4 py-2 text-gray-500 text-sm">لا توجد نتائج</li>
                                )}
                            </ul>
                        )}
                    </div>

                    <div>
                        <label className="block mb-2 text-sm">الوصف</label>
                        <textarea name="description" value={formData.description} onChange={handleChange} rows={4} className="w-full p-2 border rounded" />
                    </div>

                    <div className="grid-cols-2 gap-4" style={{ display: 'grid' }}>
                        <div>
                            <label className="block mb-2 text-sm">السعر</label>
                            <input type="number" name="price" value={formData.price} onChange={handleChange} required className="w-full p-2 border rounded" />
                        </div>
                        <div>
                            <label className="block mb-2 text-sm">المساحة (م²)</label>
                            <input type="number" name="area" value={formData.area} onChange={handleChange} required className="w-full p-2 border rounded" />
                        </div>
                    </div>

                    <div className="grid-cols-2 gap-4" style={{ display: 'grid' }}>
                        <div>
                            <label className="block mb-2 text-sm">نوع العقار</label>
                            <select name="type" value={formData.type} onChange={handleChange} className="w-full p-2 border rounded">
                                <option value="home">منزل / شقة</option>
                                <option value="shop">محل تجاري</option>
                            </select>
                        </div>
                        <div>
                            <label className="block mb-2 text-sm">نوع العرض</label>
                            <select name="listing_type" value={formData.listing_type} onChange={handleChange} className="w-full p-2 border rounded">
                                <option value="sale">بيع</option>
                                <option value="rent">إيجار</option>
                            </select>
                        </div>
                    </div>

                    {formData.type === 'home' && (
                        <div className="grid-cols-2 gap-4" style={{ display: 'grid' }}>
                            <div>
                                <label className="block mb-2 text-sm">رقم الطابق</label>
                                <input type="number" name="floor_number" value={formData.floor_number} onChange={handleChange} className="w-full p-2 border rounded" />
                            </div>
                            <div>
                                <label className="block mb-2 text-sm">عدد الغرف</label>
                                <input type="number" name="rooms" value={formData.rooms} onChange={handleChange} className="w-full p-2 border rounded" />
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block mb-2 text-sm">الصور</label>
                        <input type="file" multiple accept="image/*" onChange={handleImageUpload} disabled={uploading || formData.images.length >= 5} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" />
                        <div className="flex gap-2 mt-2 overflow-x-auto">
                            {formData.images.map((img, i) => (
                                <div key={i} className="relative overflow-hidden w-[80px] h-[80px]   max-w-[80px] max-h-[80px] shrink-0">
                                    <img src={img} alt="" className="w-full h-full object-cover rounded" />
                                    <button type="button" onClick={() => setFormData(p => ({ ...p, images: p.images.filter((_, idx) => idx !== i) }))} className="absolute top-0 right-0 bg-red-500 text-white rounded-full w-5 h-5 flex flex items-center justify-center text-xs">x</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="mt-4">
                        <Button type="submit" fullWidth disabled={loading || uploading}>
                            {loading ? 'جاري الحفظ...' : 'حفظ العقار'}
                        </Button>
                    </div>
                </form>
            </div>
        </Layout>
    );
};

export default PropertyForm;
