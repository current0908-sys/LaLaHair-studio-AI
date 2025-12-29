
import React, { useState, useRef, useEffect } from 'react';
import { getHairConsultation, generateStyleVisualization } from '../services/gemini';
import { HairProfile, StylistMessage } from '../types';

interface AIStylistProps {
  profile: HairProfile;
  setProfile: (p: HairProfile) => void;
}

const FACE_SHAPES = ['圓臉', '方臉', '長臉', '心形臉', '鵝蛋臉'];
const TEXTURES = ['細軟髮', '一般髮', '粗硬髮', '捲髮'];
const LENGTHS = ['極短髮', '短髮', '中長髮', '長髮'];
const GOAL_OPTIONS = ['蓬鬆', '修飾臉型', '顯白', '好整理', '增加髮量感', '減少厚重感'];

const AIStylist: React.FC<AIStylistProps> = ({ profile, setProfile }) => {
  const [messages, setMessages] = useState<StylistMessage[]>([
    { role: 'assistant', content: '您好！我是您的 AI 髮型設計顧問。請告訴我您的需求，或是直接開啟相機拍攝、上傳一張您喜歡的風格照片，我將為您量身打造完美方案。' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImg, setGeneratedImg] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isProfileExpanded, setIsProfileExpanded] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, generatedImg]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user' },
        audio: false 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsCameraActive(true);
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("無法開啟相機，請檢查權限設定。");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const context = canvas.getContext('2d');
      if (context) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setSelectedImage(dataUrl);
        stopCamera();
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerateDefaultVisualization = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      const prompt = `A standard haircut for a ${profile.faceShape} face shape with ${profile.hairLength} hair`;
      const img = await generateStyleVisualization(prompt);
      if (img) {
        setGeneratedImg(img);
        setMessages(prev => [...prev, { role: 'assistant', content: `我已根據您的 ${profile.faceShape} 臉型與 ${profile.hairLength} 長度生成了一張標準建議預覽圖。` }]);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '生成預覽圖時發生錯誤，請稍後再試。' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if ((!input.trim() && !selectedImage) || isLoading) return;

    const userMessage = input.trim() || (selectedImage ? "我上傳了一張圖片，請根據這張圖片給我一些髮型建議。" : "");
    const imageToSend = selectedImage;
    
    setInput('');
    setSelectedImage(null);
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await getHairConsultation(profile, userMessage, imageToSend || undefined);
      setMessages(prev => [...prev, { role: 'assistant', content: response || '抱歉，我暫時無法回覆，請稍後再試。' }]);
      
      if (userMessage.includes('看') || userMessage.includes('樣子') || userMessage.includes('預覽') || userMessage.includes('設計')) {
        const descriptivePrompt = `
          User Request: "${userMessage}"
          Client Profile: 
          - Face Shape: ${profile.faceShape}
          - Hair Texture: ${profile.hairTexture}
          - Current Length: ${profile.hairLength}
          - Goals: ${profile.goals.join(', ')}
          Visual requirement: Create a hairstyle that complements these specific features and addresses the user's request.
        `;
        const img = await generateStyleVisualization(descriptivePrompt);
        if (img) setGeneratedImg(img);
      }
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'assistant', content: '服務目前有點忙碌，請稍後再跟我聊天！' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleGoal = (goal: string) => {
    const newGoals = profile.goals.includes(goal)
      ? profile.goals.filter(g => g !== goal)
      : [...profile.goals, goal];
    setProfile({ ...profile, goals: newGoals });
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] max-w-3xl mx-auto bg-white shadow-2xl rounded-3xl overflow-hidden mt-4 relative">
      {/* Header */}
      <div className="bg-gray-900 p-6 text-white flex justify-between items-center z-20">
        <div>
          <h2 className="text-xl font-bold">AI 髮型沙龍顧問</h2>
          <p className="text-xs text-gray-400">正在為您提供專業美髮諮詢</p>
        </div>
        <div className="flex space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-xs font-mono">ONLINE</span>
        </div>
      </div>

      {/* Inline Profile Editor Section */}
      <div className="bg-gray-50 border-b z-10 overflow-hidden transition-all duration-300">
        {/* Compact Summary View */}
        <div className="p-3 flex items-center justify-between space-x-2">
          <div className="flex items-center space-x-2 overflow-x-auto text-xs whitespace-nowrap scrollbar-hide flex-1">
            <button 
              onClick={() => setIsProfileExpanded(!isProfileExpanded)}
              className={`p-2 bg-white border rounded-full transition-all shadow-sm ${isProfileExpanded ? 'bg-amber-600 border-amber-600 text-white' : 'border-gray-200 text-amber-600 hover:border-amber-400'}`}
              title={isProfileExpanded ? "隱藏設定" : "展開設定"}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={isProfileExpanded ? "M5 15l7-7 7 7" : "M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"} />
              </svg>
            </button>
            <button onClick={() => setIsProfileExpanded(true)} className="bg-amber-100 text-amber-800 px-3 py-1 rounded-full border border-amber-200 uppercase font-bold hover:bg-amber-200 transition-colors">
              臉型: {profile.faceShape}
            </button>
            <button onClick={() => setIsProfileExpanded(true)} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full border border-blue-200 uppercase font-bold hover:bg-blue-200 transition-colors">
              髮質: {profile.hairTexture}
            </button>
            <button onClick={() => setIsProfileExpanded(true)} className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full border border-purple-200 uppercase font-bold hover:bg-purple-200 transition-colors">
              目標: {profile.goals.length} 項
            </button>
          </div>
          <button 
            onClick={handleGenerateDefaultVisualization}
            disabled={isLoading}
            className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-colors disabled:bg-gray-300 shadow-sm"
          >
            <span>✨ 生成預覽</span>
          </button>
        </div>

        {/* Expanded Form View */}
        <div className={`transition-all duration-300 overflow-hidden ${isProfileExpanded ? 'max-h-[500px] border-t border-gray-100' : 'max-h-0'}`}>
          <div className="p-6 space-y-5 bg-amber-50/50">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-2">臉型與輪廓</label>
                  <div className="flex flex-wrap gap-2">
                    {FACE_SHAPES.map(s => (
                      <button
                        key={s}
                        onClick={() => setProfile({ ...profile, faceShape: s })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          profile.faceShape === s ? 'bg-amber-600 border-amber-600 text-white shadow-md' : 'bg-white border-gray-200 text-gray-600 hover:border-amber-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-2">髮質與狀況</label>
                  <div className="flex flex-wrap gap-2">
                    {TEXTURES.map(t => (
                      <button
                        key={t}
                        onClick={() => setProfile({ ...profile, hairTexture: t })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          profile.hairTexture === t ? 'bg-amber-600 border-amber-600 text-white shadow-md' : 'bg-white border-gray-200 text-gray-600 hover:border-amber-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-2">髮絲長度</label>
                  <div className="flex flex-wrap gap-2">
                    {LENGTHS.map(l => (
                      <button
                        key={l}
                        onClick={() => setProfile({ ...profile, hairLength: l })}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          profile.hairLength === l ? 'bg-amber-600 border-amber-600 text-white shadow-md' : 'bg-white border-gray-200 text-gray-600 hover:border-amber-300'
                        }`}
                      >
                        {l}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-amber-800 uppercase tracking-widest mb-2">理想效果</label>
                  <div className="flex flex-wrap gap-2">
                    {GOAL_OPTIONS.map(g => (
                      <button
                        key={g}
                        onClick={() => toggleGoal(g)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                          profile.goals.includes(g) ? 'bg-gray-800 border-gray-800 text-white shadow-md' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-400'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end pt-2">
              <button 
                onClick={() => setIsProfileExpanded(false)}
                className="text-xs font-bold text-amber-700 hover:text-amber-900 flex items-center space-x-1"
              >
                <span>收起設定面板</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Camera Overlay */}
      {isCameraActive && (
        <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center">
          <video 
            ref={videoRef} 
            autoPlay 
            playsInline 
            className="w-full h-full object-cover"
          />
          <canvas ref={canvasRef} className="hidden" />
          <div className="absolute bottom-10 left-0 right-0 flex justify-center space-x-8 px-4">
            <button 
              onClick={stopCamera}
              className="bg-white/20 backdrop-blur-md text-white p-4 rounded-full hover:bg-white/30 transition-all"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
            <button 
              onClick={capturePhoto}
              className="bg-white text-black p-6 rounded-full hover:scale-110 transition-transform shadow-2xl"
            >
              <div className="w-8 h-8 rounded-full border-4 border-black/10" />
            </button>
          </div>
        </div>
      )}

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-amber-600 text-white rounded-tr-none shadow-md' 
                : 'bg-gray-100 text-gray-800 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>
            </div>
          </div>
        ))}
        {generatedImg && (
          <div className="flex justify-start animate-fade-in">
            <div className="max-w-[85%] bg-gray-100 p-2 rounded-2xl rounded-tl-none border border-gray-200">
              <img src={generatedImg} alt="Visual" className="rounded-xl w-full shadow-lg" />
              <p className="text-[10px] text-gray-500 mt-2 text-center italic">AI 視覺預覽 (根據您的最新特徵生成)</p>
            </div>
          </div>
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-4 rounded-2xl rounded-tl-none flex space-x-1">
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></div>
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Upload Preview */}
      {selectedImage && (
        <div className="px-6 py-3 bg-amber-50 border-t border-amber-100 flex items-center justify-between animate-fade-in">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-lg overflow-hidden border border-amber-200 shadow-sm">
              <img src={selectedImage} alt="Selected" className="w-full h-full object-cover" />
            </div>
            <span className="text-xs text-amber-800 font-medium">已準備好照片進行分析</span>
          </div>
          <button onClick={() => setSelectedImage(null)} className="text-amber-600 p-1 hover:bg-amber-100 rounded-full transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>
      )}

      {/* Input area */}
      <div className="p-4 border-t bg-white z-10">
        <div className="flex items-center space-x-1 bg-gray-100 rounded-full px-2 py-1">
          <button 
            onClick={startCamera}
            className="text-gray-500 hover:text-amber-600 p-2 transition-colors"
            title="開啟相機"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </button>
          <button 
            onClick={triggerFileUpload}
            className="text-gray-500 hover:text-amber-600 p-2 transition-colors"
            title="選擇照片"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder={selectedImage ? "描述您的想法..." : "詢問或開啟相機..."}
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-3"
          />
          <button 
            onClick={handleSendMessage}
            className="text-amber-600 hover:text-amber-800 p-2 transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AIStylist;
