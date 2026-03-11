import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, CheckCircle, HelpCircle, AlertCircle, Medal, ChevronRight, RefreshCcw } from 'lucide-react';

// 定義目標物品資料
type TargetItem = {
  id: number;
  name: string;
  icon: string;
  answer: number;
  description: string;
};

const TARGETS: TargetItem[] = [
  { id: 1, name: '兒童餐', icon: '🍔', answer: 3, description: '一份美味的兒童餐' },
  { id: 2, name: 'Switch', icon: '🎮', answer: 228, description: '一台好玩的遊戲機' },
  { id: 3, name: '機車', icon: '🛵', answer: 2000, description: '一台代步用的機車' },
  { id: 4, name: '汽車', icon: '🚗', answer: 28571, description: '一台可以載全家人的汽車' },
  { id: 5, name: '豪宅', icon: '🏰', answer: 428571, description: '一棟超級豪華的大房子' },
];

export default function Day2Game1() {
  const [currentTargetIndex, setCurrentTargetIndex] = useState(0);
  const [inputValue, setInputValue] = useState<string>('');
  const [submittedValue, setSubmittedValue] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; character: 'dog' | 'monkey'; type: 'success' | 'hint' | 'error' } | null>(null);
  const [showMedal, setShowMedal] = useState(false);
  const [isOverload, setIsOverload] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentTarget = TARGETS[currentTargetIndex];

  // 計算對數比例 (0 到 1,000,000)
  // log10(1,000,000) = 6
  const calcPosition = (val: number) => {
    if (val <= 0) return 0;
    // 為了讓 1 也有點寬度，我們將最小值設為 1，最大值設為 1,000,000
    const logVal = Math.log10(Math.max(1, val));
    const maxLog = 6; // log10(1000000)
    return Math.min(100, Math.max(0, (logVal / maxLog) * 100));
  };

  const handleChallenge = () => {
    const guess = parseInt(inputValue.replace(/,/g, ''), 10);
    if (isNaN(guess) || guess < 0) {
      setFeedback({ text: '請輸入有效的數字喔！', character: 'monkey', type: 'error' });
      return;
    }

    setSubmittedValue(guess);
    setShowMedal(false);
    setIsOverload(false);

    const answer = currentTarget.answer;
    const errorMargin = answer * 0.1; // 10% 誤差範圍
    const diff = guess - answer;

    // 爆表特效檢查 (針對豪宅或極大數值)
    if (guess >= 400000) {
      setIsOverload(true);
    }

    if (Math.abs(diff) <= errorMargin) {
      // 答對或非常接近
      setShowMedal(true);
      setFeedback({ 
        text: `太厲害了！答案是 ${answer.toLocaleString()} 個菠蘿麵包！你猜得非常準確！`, 
        character: 'dog', 
        type: 'success' 
      });
    } else if (guess < answer) {
      // 猜太低
      if (answer - guess > answer * 0.5) {
        setFeedback({ text: '太低了！這個物品的價值比你想的還要高很多喔！', character: 'monkey', type: 'hint' });
      } else {
        setFeedback({ text: '有點低，再多加一點菠蘿麵包試試看！', character: 'dog', type: 'hint' });
      }
    } else {
      // 猜太高
      if (guess - answer > answer * 2) {
        setFeedback({ text: '哇！太多了！不需要這麼多菠蘿麵包啦！', character: 'monkey', type: 'hint' });
      } else {
        setFeedback({ text: '有點高，稍微減少一點菠蘿麵包數量！', character: 'dog', type: 'hint' });
      }
    }
  };

  const nextTarget = () => {
    if (currentTargetIndex < TARGETS.length - 1) {
      setCurrentTargetIndex(prev => prev + 1);
      setInputValue('');
      setSubmittedValue(null);
      setFeedback(null);
      setShowMedal(false);
      setIsOverload(false);
    } else {
      setIsCompleted(true);
    }
  };

  const resetGame = () => {
    setCurrentTargetIndex(0);
    setInputValue('');
    setSubmittedValue(null);
    setFeedback(null);
    setShowMedal(false);
    setIsOverload(false);
    setIsCompleted(false);
  };

  // 格式化輸入數值 (加上千分位)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value.replace(/,/g, '').replace(/\D/g, '');
    if (rawValue === '') {
      setInputValue('');
    } else {
      setInputValue(parseInt(rawValue, 10).toLocaleString('en-US'));
    }
  };

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center w-full h-[600px] bg-slate-900 rounded-3xl border border-slate-700 p-8 text-center">
        <Medal className="w-32 h-32 text-yellow-400 mb-6 drop-shadow-[0_0_30px_rgba(250,204,21,0.6)]" />
        <h2 className="text-4xl font-black text-white mb-4">挑戰完成！</h2>
        <p className="text-xl text-slate-300 mb-8 max-w-lg">
          你已經了解了不同物品之間的價值差異，從兒童餐到豪宅，價值的數量級變化是非常驚人的！
        </p>
        <button 
          onClick={resetGame}
          className="px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xl rounded-xl transition-colors flex items-center gap-2"
        >
          <RefreshCcw className="w-6 h-6" />
          重新挑戰
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full max-w-5xl mx-auto bg-slate-900 rounded-3xl border border-slate-700 shadow-2xl overflow-hidden min-h-[600px] font-sans relative">
      
      {/* 頂部標題與進度 */}
      <div className="bg-slate-800/80 p-4 border-b border-slate-700 flex justify-between items-center">
        <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 to-orange-400 flex items-center gap-2">
          <span>🥐</span> 2-1 大交換挑戰
        </h2>
        <div className="flex gap-2">
          {TARGETS.map((t, idx) => (
            <div 
              key={t.id} 
              className={`w-3 h-3 rounded-full ${idx === currentTargetIndex ? 'bg-orange-500 ring-2 ring-orange-300' : idx < currentTargetIndex ? 'bg-emerald-500' : 'bg-slate-600'}`}
            />
          ))}
        </div>
      </div>

      {/* 巨型計量表區塊 */}
      <div className="p-6 pb-12 bg-slate-800/50 border-b border-slate-700 relative">
        <div className="flex justify-between text-slate-400 text-sm font-bold mb-2 px-1">
          <span>0</span>
          <span>對數級距展示 (Log Scale)</span>
          <span>1,000,000+</span>
        </div>
        
        {/* 計量表本體 */}
        <div className="relative w-full h-12 bg-slate-700 rounded-full overflow-hidden shadow-inner border border-slate-600">
          {/* 填充條 */}
          <div 
            className={`absolute top-0 left-0 h-full rounded-full transition-all duration-1000 ease-out ${
              isOverload ? 'bg-gradient-to-r from-red-500 to-red-600 animate-pulse' : 'bg-gradient-to-r from-orange-400 to-amber-500'
            }`}
            style={{ 
              width: `${submittedValue !== null ? calcPosition(submittedValue) : 0}%`,
              boxShadow: isOverload ? '0 0 20px rgba(239, 68, 68, 0.8)' : '0 0 15px rgba(245, 158, 11, 0.5)'
            }}
          />
          
          {/* 爆表震動特效 */}
          {isOverload && (
            <motion.div 
              className="absolute inset-0 border-4 border-red-500 rounded-full"
              animate={{ x: [-2, 2, -2, 2, 0], opacity: [1, 0.5, 1] }}
              transition={{ repeat: Infinity, duration: 0.2 }}
            />
          )}
        </div>

        {/* 刻度標籤 (顯示所有目標的相對位置) */}
        <div className="relative w-full mt-4 h-8">
          {TARGETS.map((target, idx) => {
            const pos = calcPosition(target.answer);
            const isCurrentOrPast = idx <= currentTargetIndex;
            // 只有當前關卡已經答對 (showMedal) 或者是之前的關卡，才顯示數字
            const isAnswerRevealed = idx < currentTargetIndex || (idx === currentTargetIndex && showMedal);
            
            return (
              <div 
                key={target.id}
                className={`absolute flex flex-col items-center transition-opacity duration-500 ${isCurrentOrPast ? 'opacity-100' : 'opacity-30'}`}
                style={{ left: `calc(${pos}% - 20px)`, top: 0, width: '40px' }}
              >
                <div className="w-0.5 h-3 bg-slate-500 mb-1" />
                <span className="text-xl" title={target.name}>{target.icon}</span>
                {isAnswerRevealed ? (
                  <span className="text-[10px] text-slate-400 font-bold mt-1 whitespace-nowrap">
                    {target.answer >= 1000 ? (target.answer / 1000).toFixed(0) + 'k' : target.answer}
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-600 font-bold mt-1 whitespace-nowrap">
                    ?
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 主要互動區 */}
      <div className="flex-1 flex flex-col md:flex-row p-6 gap-8">
        
        {/* 左側：目標物品 */}
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-800 rounded-2xl border border-slate-600 p-6 shadow-lg relative overflow-hidden">
          <div className="absolute top-4 left-4 bg-blue-500/20 text-blue-300 px-3 py-1 rounded-full text-sm font-bold border border-blue-500/30">
            目標 {currentTargetIndex + 1} / {TARGETS.length}
          </div>
          
          <motion.div 
            key={currentTarget.id}
            initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            className="text-9xl drop-shadow-2xl mb-6"
          >
            {currentTarget.icon}
          </motion.div>
          
          <h3 className="text-3xl font-black text-white mb-2">{currentTarget.name}</h3>
          <p className="text-slate-400 text-center">{currentTarget.description}</p>
        </div>

        {/* 右側：輸入與互動 */}
        <div className="flex-1 flex flex-col justify-center gap-6">
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-600 shadow-lg">
            <label className="block text-xl font-bold text-slate-200 mb-4 text-center">
              你覺得這值多少個菠蘿麵包？ 🥐
            </label>
            
            <div className="flex items-center gap-3 mb-6">
              <input 
                type="text" 
                value={inputValue}
                onChange={handleInputChange}
                placeholder="輸入數量..."
                className="flex-1 bg-slate-900 border-2 border-slate-600 rounded-xl px-4 py-4 text-2xl font-black text-white text-center focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/50 transition-all"
                onKeyDown={(e) => e.key === 'Enter' && handleChallenge()}
              />
              <span className="text-2xl font-bold text-slate-400">個</span>
            </div>

            <button 
              onClick={handleChallenge}
              className="w-full py-4 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-400 hover:to-amber-400 text-white font-black text-xl rounded-xl shadow-lg hover:shadow-orange-500/30 transition-all transform hover:-translate-y-1 active:translate-y-0"
            >
              挑戰！
            </button>
          </div>

          {/* 角色對話框回饋 */}
          <div className="h-32 relative">
            <AnimatePresence mode="wait">
              {feedback && (
                <motion.div 
                  key={feedback.text}
                  initial={{ opacity: 0, y: 20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -20, scale: 0.9 }}
                  className={`flex items-start gap-4 p-4 rounded-2xl border-2 shadow-lg ${
                    feedback.type === 'success' ? 'bg-emerald-900/50 border-emerald-500/50' :
                    feedback.type === 'error' ? 'bg-red-900/50 border-red-500/50' :
                    'bg-blue-900/50 border-blue-500/50'
                  }`}
                >
                  <div className="text-4xl bg-slate-800 p-2 rounded-full border border-slate-600 shadow-inner shrink-0">
                    {feedback.character === 'dog' ? '🐶' : '🐵'}
                  </div>
                  <div className="flex-1">
                    <div className="font-bold text-sm mb-1 text-slate-400">
                      {feedback.character === 'dog' ? '博士狗' : '邏輯猴'}
                    </div>
                    <div className={`font-bold text-lg ${
                      feedback.type === 'success' ? 'text-emerald-300' :
                      feedback.type === 'error' ? 'text-red-300' :
                      'text-blue-300'
                    }`}>
                      {feedback.text}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 下一關按鈕 (當答對時顯示) */}
          <AnimatePresence>
            {showMedal && (
              <motion.button
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={nextTarget}
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xl rounded-xl shadow-lg hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2"
              >
                {currentTargetIndex < TARGETS.length - 1 ? '挑戰下一個物品' : '完成挑戰'}
                <ChevronRight className="w-6 h-6" />
              </motion.button>
            )}
          </AnimatePresence>

        </div>
      </div>

      {/* 答對時的勳章彈出動畫 */}
      <AnimatePresence>
        {showMedal && (
          <motion.div 
            initial={{ scale: 0, opacity: 0, rotate: -180 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0, rotate: 180 }}
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none z-50"
          >
            <div className="relative">
              <Medal className="w-48 h-48 text-yellow-400 drop-shadow-[0_0_50px_rgba(250,204,21,0.8)]" />
              <motion.div 
                className="absolute inset-0 border-8 border-yellow-300 rounded-full"
                animate={{ scale: [1, 1.5], opacity: [1, 0] }}
                transition={{ repeat: Infinity, duration: 1 }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
