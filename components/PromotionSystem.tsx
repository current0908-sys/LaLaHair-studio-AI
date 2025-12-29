
import React from 'react';

const PromotionSystem: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-12 py-10 px-4">
      {/* Hero Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-amber-900 text-white p-10 md:p-16">
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-20 pointer-events-none">
          <img src="https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80" alt="bg" className="w-full h-full object-cover" />
        </div>
        <div className="relative z-10 max-w-lg">
          <span className="bg-amber-600 text-white text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-widest mb-4 inline-block">
            限時優惠
          </span>
          <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4">迎接煥然一新的自己</h1>
          <p className="text-amber-100 mb-8 leading-relaxed">首度預約使用 AI 髮型諮詢系統，即享「剪燙染套餐 85 折」優惠。讓精準數據與藝術設計完美結合。</p>
          <button className="bg-white text-amber-900 px-8 py-3 rounded-full font-bold hover:bg-amber-100 transition-colors">
            領取優惠卷
          </button>
        </div>
      </div>

      {/* Referral System */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold mb-2">好友推薦計畫</h3>
          <p className="text-gray-500 text-sm mb-6">邀請好友體驗 LaLaHair AI 諮詢，成功消費後您與好友皆可獲得 $500 抵用券。</p>
          <div className="flex bg-gray-100 p-2 rounded-xl">
            <input type="text" readOnly value="LALA-HAIR-2024" className="bg-transparent border-none flex-1 text-sm font-mono px-3" />
            <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-xs font-bold">複製代碼</button>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
          <h3 className="text-xl font-bold mb-2">IG 打卡牆宣傳</h3>
          <p className="text-gray-500 text-sm mb-6">分享您的 AI 髮型預覽圖到 IG Story 並標記我們，現折 $100 當次消費。</p>
          <button className="w-full border-2 border-gray-900 text-gray-900 py-3 rounded-xl font-bold hover:bg-gray-900 hover:text-white transition-all flex items-center justify-center space-x-2">
            <span>分享預覽成果</span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
            </svg>
          </button>
        </div>
      </div>

      {/* Newsletter */}
      <div className="text-center py-10">
        <h2 className="text-2xl font-serif font-bold mb-2">訂閱時尚週報</h2>
        <p className="text-gray-500 mb-6">每月一次，獲取最新髮型趨勢與 VIP 專屬優惠。</p>
        <div className="max-w-md mx-auto flex space-x-2">
          <input type="email" placeholder="您的電子郵件" className="flex-1 rounded-full border-gray-200 px-6 focus:ring-amber-600 focus:border-amber-600" />
          <button className="bg-amber-600 text-white px-8 py-3 rounded-full font-bold">訂閱</button>
        </div>
      </div>
    </div>
  );
};

export default PromotionSystem;
