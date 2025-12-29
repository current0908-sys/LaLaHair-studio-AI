
import React, { useState } from 'react';
import { ServiceSelection, ServicePrice } from '../types';

interface ServiceConfiguratorProps {
  prices: ServicePrice[];
}

const ServiceConfigurator: React.FC<ServiceConfiguratorProps> = ({ prices }) => {
  const [selection, setSelection] = useState<ServiceSelection>({
    cut: false,
    color: false,
    perm: false,
    treatment: false,
    notes: ''
  });

  const [submitted, setSubmitted] = useState(false);

  const toggle = (field: keyof Omit<ServiceSelection, 'notes'>) => {
    setSelection(prev => ({ ...prev, [field]: !prev[field] }));
  };

  const calculateTotal = () => {
    return prices.reduce((acc, p) => {
      const field = p.id as keyof ServiceSelection;
      return selection[field] ? acc + p.price : acc;
    }, 0);
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto mt-10 p-8 bg-white rounded-3xl shadow-xl text-center">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6 text-3xl">
          ✓
        </div>
        <h2 className="text-2xl font-bold mb-2">需求已確認</h2>
        <p className="text-gray-600 mb-8 text-sm">請將此 QR Code 出示給您的美髮設計師，以便開始服務。</p>
        <div className="bg-gray-100 p-4 rounded-xl mb-6">
          <img src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=ServicePlan-${calculateTotal()}`} alt="QR Code" className="mx-auto" />
        </div>
        <button 
          onClick={() => setSubmitted(false)}
          className="text-amber-600 font-medium hover:underline"
        >
          重新編輯規劃
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto mt-6 p-6 md:p-10 bg-white rounded-3xl shadow-xl">
      <h2 className="text-3xl font-serif font-bold text-gray-800 mb-2">確定您的方案</h2>
      <p className="text-gray-500 mb-8">根據剛才 AI 的建議，勾選您最終想要施作的項目。</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {prices.map(item => (
          <button
            key={item.id}
            onClick={() => toggle(item.id as any)}
            className={`flex items-center p-4 rounded-2xl border-2 transition-all ${
              selection[item.id as keyof ServiceSelection] 
                ? 'border-amber-600 bg-amber-50' 
                : 'border-gray-100 hover:border-gray-200'
            }`}
          >
            <span className="text-2xl mr-4">{item.icon}</span>
            <div className="text-left flex-1">
              <div className="font-bold text-gray-800">{item.label}</div>
              <div className="text-xs text-gray-500">預估費用: ${item.price}</div>
            </div>
            <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
              selection[item.id as keyof ServiceSelection] ? 'bg-amber-600 border-amber-600 text-white' : 'border-gray-300'
            }`}>
              {selection[item.id as keyof ServiceSelection] && '✓'}
            </div>
          </button>
        ))}
      </div>

      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-2">額外備註 (給設計師的小卡)</label>
        <textarea
          value={selection.notes}
          onChange={(e) => setSelection({ ...selection, notes: e.target.value })}
          placeholder="例如：我不希望染得太亮，或是想要修飾高額頭..."
          className="w-full bg-gray-50 border-gray-100 rounded-2xl p-4 text-sm focus:ring-amber-600 focus:border-amber-600"
          rows={3}
        />
      </div>

      <div className="border-t pt-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-gray-500 text-sm">總計預估</span>
          <div className="text-3xl font-bold text-gray-900">${calculateTotal()}</div>
        </div>
        <button 
          disabled={!selection.cut && !selection.color && !selection.perm && !selection.treatment}
          onClick={() => setSubmitted(true)}
          className="bg-gray-900 text-white px-10 py-4 rounded-2xl font-bold hover:bg-amber-600 transition-all disabled:bg-gray-300"
        >
          確認規劃並預約
        </button>
      </div>
    </div>
  );
};

export default ServiceConfigurator;
