
import React from 'react';

interface NavbarProps {
  onNavigate: (view: 'home' | 'consult' | 'promotion' | 'plan' | 'admin') => void;
  activeView: string;
}

const Navbar: React.FC<NavbarProps> = ({ onNavigate, activeView }) => {
  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:top-0 md:bottom-auto glass-morphism border-t md:border-t-0 md:border-b px-4 py-2 flex justify-around items-center md:justify-between max-w-7xl mx-auto">
      <div className="hidden md:flex items-center space-x-2">
        <span className="text-2xl font-serif font-bold text-gray-800">LaLaHair</span>
        <span className="text-xs text-amber-600 font-bold uppercase tracking-widest">Studio</span>
      </div>
      
      <div className="flex space-x-6 md:space-x-8">
        {[
          { id: 'home', icon: '🏠', label: '首頁' },
          { id: 'consult', icon: '✨', label: 'AI 諮詢' },
          { id: 'plan', icon: '✂️', label: '規劃' },
          { id: 'promotion', icon: '📢', label: '優惠' },
          { id: 'admin', icon: '⚙️', label: '管理' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id as any)}
            className={`flex flex-col md:flex-row items-center space-y-1 md:space-y-0 md:space-x-2 transition-colors ${
              activeView === item.id ? 'text-amber-600 font-bold' : 'text-gray-500 hover:text-gray-800'
            }`}
          >
            <span className="text-xl md:text-base">{item.icon}</span>
            <span className="text-[10px] md:text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="hidden md:block">
        <button 
          onClick={() => onNavigate('plan')}
          className="bg-gray-900 text-white px-6 py-2 rounded-full text-sm font-medium hover:bg-amber-600 transition-colors"
        >
          預約美髮師
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
