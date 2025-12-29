
import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AIStylist from './components/AIStylist';
import ServiceConfigurator from './components/ServiceConfigurator';
import PromotionSystem from './components/PromotionSystem';
import Gallery from './components/Gallery';
import AdminPanel from './components/AdminPanel';
import { HairProfile, GalleryItem, ServicePrice } from './types';

const INITIAL_GALLERY: GalleryItem[] = [
  { id: 1, category: 'perm', imageUrl: 'https://images.unsplash.com/photo-1620331311520-246422ff83f9?auto=format&fit=crop&q=80&w=400', title: '韓系大波浪', description: '搭配溫塑燙，營造蓬鬆感。' },
  { id: 2, category: 'color', imageUrl: 'https://images.unsplash.com/photo-1519735777090-ec97162ec268?auto=format&fit=crop&q=80&w=400', title: '霧灰紫染髮', description: '低調卻不失時尚，適合白皙膚色。' },
  { id: 3, category: 'cut', imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f8c2b1b1?auto=format&fit=crop&q=80&w=400', title: '極短層次剪', description: '修飾下巴線條，俐落感十足。' },
  { id: 4, category: 'perm', imageUrl: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&q=80&w=400', title: '日系空氣燙', description: '輕盈的動態感，適合細軟髮。' },
];

const INITIAL_PRICES: ServicePrice[] = [
  { id: 'cut', label: '設計剪髮', icon: '✂️', price: 800 },
  { id: 'color', label: '時尚染髮', icon: '🎨', price: 2500 },
  { id: 'perm', label: '溫塑燙髮', icon: '🌀', price: 3500 },
  { id: 'treatment', label: '深層護髮', icon: '💧', price: 1500 },
];

const App: React.FC = () => {
  const [view, setView] = useState<'home' | 'consult' | 'promotion' | 'plan' | 'admin'>('home');
  const [profile, setProfile] = useState<HairProfile>({
    faceShape: '圓臉',
    hairTexture: '細軟髮',
    hairLength: '中長髮',
    goals: ['蓬鬆', '修飾臉型']
  });

  // State with localStorage persistence
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>(() => {
    const saved = localStorage.getItem('lala_gallery');
    return saved ? JSON.parse(saved) : INITIAL_GALLERY;
  });

  const [prices, setPrices] = useState<ServicePrice[]>(() => {
    const saved = localStorage.getItem('lala_prices');
    return saved ? JSON.parse(saved) : INITIAL_PRICES;
  });

  useEffect(() => {
    localStorage.setItem('lala_gallery', JSON.stringify(galleryItems));
  }, [galleryItems]);

  useEffect(() => {
    localStorage.setItem('lala_prices', JSON.stringify(prices));
  }, [prices]);

  const renderView = () => {
    switch (view) {
      case 'home':
        return (
          <div className="animate-fade-in">
            <header className="text-center py-16 px-4">
              <h1 className="text-5xl md:text-7xl font-serif font-bold text-gray-900 mb-6 tracking-tight">
                LaLaHair studio <span className="text-amber-600">AI</span>
              </h1>
              <p className="text-gray-500 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
                結合頂尖 AI 技術與資深設計師美學。從臉型分析到視覺預覽，我們為您定義下一場美麗。
              </p>
              <div className="mt-10 flex justify-center space-x-4">
                <button 
                  onClick={() => setView('consult')}
                  className="bg-gray-900 text-white px-8 py-4 rounded-full font-bold hover:bg-amber-600 transition-all transform hover:scale-105"
                >
                  開始 AI 諮詢
                </button>
                <button 
                  onClick={() => setView('promotion')}
                  className="bg-white text-gray-900 border-2 border-gray-900 px-8 py-4 rounded-full font-bold hover:bg-gray-100 transition-all"
                >
                  探索優惠
                </button>
              </div>
            </header>
            <section className="bg-white py-20 px-4 rounded-t-[4rem]">
              <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-end mb-12">
                  <div>
                    <h2 className="text-3xl font-serif font-bold text-gray-900">精選作品</h2>
                    <p className="text-gray-500">來自設計師的專業實操案例</p>
                  </div>
                  <button onClick={() => setView('promotion')} className="text-amber-600 font-bold hover:underline">查看更多 →</button>
                </div>
                <Gallery items={galleryItems} />
              </div>
            </section>
          </div>
        );
      case 'consult':
        return <AIStylist profile={profile} setProfile={setProfile} />;
      case 'plan':
        return <ServiceConfigurator prices={prices} />;
      case 'promotion':
        return <PromotionSystem />;
      case 'admin':
        return (
          <AdminPanel 
            prices={prices} 
            setPrices={setPrices} 
            galleryItems={galleryItems} 
            setGalleryItems={setGalleryItems} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pt-20 bg-[#faf9f6]">
      <Navbar onNavigate={setView} activeView={view} />
      <main className="max-w-7xl mx-auto px-4 pb-12">
        {renderView()}
      </main>

      {/* Footer Branding */}
      <footer className="hidden md:block py-12 border-t mt-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center text-gray-400 text-sm">
          <div>© 2024 LaLaHair AI Studio. 版權所有</div>
          <div className="flex space-x-8">
            <button onClick={() => setView('admin')} className="hover:text-amber-600">後台管理</button>
            <a href="#" className="hover:text-gray-900">隱私條款</a>
            <a href="#" className="hover:text-gray-900">服務說明</a>
            <a href="#" className="hover:text-gray-900">聯繫設計師</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
