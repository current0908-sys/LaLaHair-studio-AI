
import React, { useState } from 'react';
import { GalleryItem } from '../types';

interface GalleryProps {
  items: GalleryItem[];
}

const Gallery: React.FC<GalleryProps> = ({ items }) => {
  const [filter, setFilter] = useState('all');

  const filteredItems = filter === 'all' ? items : items.filter(i => i.category === filter);

  return (
    <div className="py-10">
      <div className="flex justify-center space-x-4 mb-10 overflow-x-auto px-4">
        {['all', 'cut', 'perm', 'color'].map(cat => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-6 py-2 rounded-full border text-sm transition-all whitespace-nowrap ${
              filter === cat ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-600 border-gray-200'
            }`}
          >
            {cat === 'all' ? '全部作品' : cat === 'cut' ? '剪髮設計' : cat === 'perm' ? '燙髮作品' : '染髮美學'}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 px-4">
        {filteredItems.map(item => (
          <div key={item.id} className="group cursor-pointer">
            <div className="relative overflow-hidden rounded-2xl aspect-[3/4] mb-4">
              <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <button className="bg-white text-gray-900 px-6 py-2 rounded-full font-bold text-sm">查看詳情</button>
              </div>
            </div>
            <h4 className="text-lg font-bold text-gray-800">{item.title}</h4>
            <p className="text-gray-500 text-sm">{item.description}</p>
          </div>
        ))}
        {filteredItems.length === 0 && (
          <div className="col-span-full py-20 text-center text-gray-400">
            目前此分類尚無作品內容。
          </div>
        )}
      </div>
    </div>
  );
};

export default Gallery;
