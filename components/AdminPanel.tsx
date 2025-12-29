
import React, { useState, useRef } from 'react';
import { ServicePrice, GalleryItem } from '../types';

interface AdminPanelProps {
  prices: ServicePrice[];
  setPrices: (p: ServicePrice[]) => void;
  galleryItems: GalleryItem[];
  setGalleryItems: (items: GalleryItem[]) => void;
}

const AdminPanel: React.FC<AdminPanelProps> = ({ prices, setPrices, galleryItems, setGalleryItems }) => {
  const [newImg, setNewImg] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ title: '', category: 'cut' as any, description: '' });
  const fileRef = useRef<HTMLInputElement>(null);

  const handlePriceChange = (id: string, newPrice: string) => {
    const val = parseInt(newPrice) || 0;
    setPrices(prices.map(p => p.id === id ? { ...p, price: val } : p));
  };

  const removePrice = (id: string) => {
    if (window.confirm('確定要刪除此項服務嗎？這將影響客戶的方案勾選。')) {
      setPrices(prices.filter(p => p.id !== id));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setNewImg(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const addGalleryItem = () => {
    if (!newImg || !newItem.title) return;
    const item: GalleryItem = {
      id: Date.now(),
      imageUrl: newImg,
      ...newItem
    };
    setGalleryItems([item, ...galleryItems]);
    setNewImg(null);
    setNewItem({ title: '', category: 'cut', description: '' });
  };

  const deleteItem = (id: string | number) => {
    setGalleryItems(galleryItems.filter(item => item.id !== id));
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-12">
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-serif font-bold mb-6 flex items-center">
          <span className="mr-2">💰</span> 價格與服務管理
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {prices.map(p => (
            <div key={p.id} className="flex flex-col space-y-2 group">
              <div className="flex justify-between items-center">
                <label className="text-sm font-bold text-gray-700">{p.label} {p.icon}</label>
                <button 
                  onClick={() => removePrice(p.id)}
                  className="text-red-400 hover:text-red-600 transition-colors opacity-0 group-hover:opacity-100 p-1"
                  title="刪除服務"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                </button>
              </div>
              <div className="flex items-center bg-gray-50 rounded-xl px-4 py-2 border border-gray-200 focus-within:border-amber-500 transition-colors">
                <span className="text-gray-400 mr-2">$</span>
                <input
                  type="number"
                  value={p.price}
                  onChange={(e) => handlePriceChange(p.id, e.target.value)}
                  className="bg-transparent border-none focus:ring-0 w-full font-mono text-lg"
                />
              </div>
            </div>
          ))}
          {prices.length === 0 && (
            <p className="col-span-full text-center text-gray-400 py-4">目前沒有服務項目。</p>
          )}
        </div>
      </section>

      <section className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-serif font-bold mb-6 flex items-center">
          <span className="mr-2">📸</span> 作品集內容管理
        </h2>
        
        {/* Add New Item */}
        <div className="bg-amber-50 p-6 rounded-2xl mb-8 border border-amber-100">
          <h3 className="font-bold text-amber-900 mb-4">上傳新作品</h3>
          <div className="flex flex-col md:flex-row gap-6">
            <div 
              onClick={() => fileRef.current?.click()}
              className="w-full md:w-48 h-64 bg-white border-2 border-dashed border-amber-200 rounded-xl flex items-center justify-center cursor-pointer overflow-hidden relative"
            >
              {newImg ? (
                <img src={newImg} className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-4">
                  <div className="text-2xl mb-2">➕</div>
                  <div className="text-xs text-amber-600">選擇照片</div>
                </div>
              )}
              <input type="file" ref={fileRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>
            
            <div className="flex-1 space-y-4">
              <input
                type="text"
                placeholder="作品標題"
                value={newItem.title}
                onChange={e => setNewItem({...newItem, title: e.target.value})}
                className="w-full rounded-xl border-gray-200"
              />
              <select 
                value={newItem.category}
                onChange={e => setNewItem({...newItem, category: e.target.value as any})}
                className="w-full rounded-xl border-gray-200"
              >
                <option value="cut">剪髮設計</option>
                <option value="color">染髮美學</option>
                <option value="perm">燙髮作品</option>
              </select>
              <textarea
                placeholder="描述 (選填)"
                value={newItem.description}
                onChange={e => setNewItem({...newItem, description: e.target.value})}
                className="w-full rounded-xl border-gray-200 h-24"
              />
              <button 
                onClick={addGalleryItem}
                disabled={!newImg || !newItem.title}
                className="w-full bg-amber-600 text-white py-3 rounded-xl font-bold hover:bg-amber-700 disabled:bg-gray-300"
              >
                發佈至作品集
              </button>
            </div>
          </div>
        </div>

        {/* Existing Items List */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {galleryItems.map(item => (
            <div key={item.id} className="group relative rounded-xl overflow-hidden aspect-square border">
              <img src={item.imageUrl} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <button 
                  onClick={() => deleteItem(item.id)}
                  className="bg-red-500 text-white p-2 rounded-full hover:scale-110 transition-transform"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
              <div className="absolute bottom-0 left-0 right-0 bg-white/90 p-1 text-[10px] text-center font-bold">
                {item.title}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminPanel;
