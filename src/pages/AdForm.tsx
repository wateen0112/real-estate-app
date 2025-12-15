import { Upload, X, Loader2 } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { supabase } from '../services/supabaseClient';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Button from '../components/common/Button';
import { useAuth } from '../contexts/AuthContext';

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

const AdForm: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [formData, setFormData] = useState({
        title: '',
        image_url: '',
        link_type: 'internal',
        link_value: '/',
        is_active: true
    });
    const [uploading, setUploading] = useState(false);

    const handleRemoveImage = () => {
        setFormData(prev => ({ ...prev, image_url: '' }));
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files || e.target.files.length === 0) return;
        setUploading(true);
        const file = e.target.files[0];
        const resizedFile = await resizeImage(file, 0.3);
        const filePath = `ads/${Math.random()}.${resizedFile.name.split('.').pop()}`;
        const { error } = await supabase.storage.from('ad-images').upload(filePath, resizedFile);
        if (!error) {
            const { data } = supabase.storage.from('ad-images').getPublicUrl(filePath);
            setFormData({ ...formData, image_url: data.publicUrl });
        } else {
            console.error('Error uploading image:', error);
            if (error.message.includes('Bucket not found')) {
                alert('خطأ: لم يتم إنشاء مخزن الصور (Bucket) في Supabase.\nالرجاء تشغيل ملف supabase_storage_setup.sql في لوحة تحكم Supabase.');
            } else {
                alert(`فشل رفع الصورة: ${error.message}`);
            }
        }
        setUploading(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) return;
        await supabase.from('promotions').insert([formData]);
        navigate('/dashboard');
    };

    return (
        <Layout>
            <div className="container" style={{ padding: 'var(--spacing-md)' }}>
                <h2>إضافة إعلان جديد</h2>
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', background: '#fff', padding: '1rem', borderRadius: '8px' }}>
                    <input placeholder="العنوان" value={formData.title} onChange={e => setFormData({ ...formData, title: e.target.value })} className="p-2 border rounded" required />

                    <div>
                        <label className="block mb-2 text-sm font-medium">صورة الإعلان</label>

                        {!formData.image_url ? (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
                                    ${uploading ? 'bg-gray-50 border-gray-300' : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'}`}
                            >
                                <input
                                    type="file"
                                    ref={fileInputRef}
                                    className="hidden"
                                    accept="image/*"
                                    onChange={handleImageUpload}
                                    disabled={uploading}
                                />
                                {uploading ? (
                                    <div className="flex flex-col items-center gap-2">
                                        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
                                        <span className="text-sm text-gray-500">جاري الرفع...</span>
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center gap-2">
                                        <div className="p-3 bg-blue-100 rounded-full text-blue-600">
                                            <Upload size={24} />
                                        </div>
                                        <div className="text-gray-600">
                                            <span className="font-medium text-blue-600 hover:underline">اضغط لرفع صورة</span>
                                        </div>
                                        <p className="text-xs text-gray-400">PNG, JPG, GIF up to 10MB</p>
                                    </div>
                                )}
                            </div>
                        ) : (
                            <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 group">
                                <img
                                    src={formData.image_url}
                                    alt="Preview"
                                    className="w-full h-full object-contain"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-full transform hover:scale-110 transition-transform"
                                        title="حذف الصورة"
                                    >
                                        <X size={20} />
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    <select value={formData.link_type} onChange={e => setFormData({ ...formData, link_type: e.target.value })} className="p-2 border rounded">
                        <option value="internal">رابط داخلي</option>
                        <option value="external">رابط خارجي</option>
                    </select>

                    <input placeholder="الرابط (مثال: /properties/123)" value={formData.link_value} onChange={e => setFormData({ ...formData, link_value: e.target.value })} className="p-2 border rounded" required />

                    <Button disabled={uploading} type="submit">حفظ الإعلان</Button>
                </form>
            </div>
        </Layout>
    );
};

export default AdForm;
