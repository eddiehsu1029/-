import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { ArrowLeft } from 'lucide-react';

type Item = {
  id: number;
  name: string;
  icon: string;
  type: 'NEED' | 'WANT';
  cat: 'NEC' | 'FF' | 'LTSS' | 'EDU' | 'GIVE' | 'PLAY';
  points: number;
};

const ITEMS: Item[] = [
  // NEC (生存類，5項，各 0 分)
  { id: 1, name: "房租/房貸", icon: "🏠", type: "NEED", cat: "NEC", points: 0 },
  { id: 2, name: "買食物", icon: "🍎", type: "NEED", cat: "NEC", points: 0 },
  { id: 3, name: "繳水電瓦斯", icon: "💡", type: "NEED", cat: "NEC", points: 0 },
  { id: 4, name: "交通電話費", icon: "🚌", type: "NEED", cat: "NEC", points: 0 },
  { id: 5, name: "健康醫療費", icon: "❤️", type: "NEED", cat: "NEC", points: 0 },
  
  // FF (投資類，2項，各 10 分)
  { id: 6, name: "魔法金錢樹", icon: "🌱", type: "WANT", cat: "FF", points: 10 },
  { id: 7, name: "科技公司股票", icon: "📈", type: "WANT", cat: "FF", points: 10 },
  
  // LTSS (儲蓄類，2項，各 8 分)
  { id: 8, name: "夢想存錢筒", icon: "✨", type: "WANT", cat: "LTSS", points: 8 },
  { id: 9, name: "安心守護金", icon: "🛡️", type: "WANT", cat: "LTSS", points: 8 },
  
  // EDU (教育類，2項，各 6 分)
  { id: 10, name: "才藝班", icon: "📚", type: "WANT", cat: "EDU", points: 6 },
  { id: 11, name: "程式學習書", icon: "🧠", type: "WANT", cat: "EDU", points: 6 },
  
  // GIVE (奉獻類，2項，各 4 分)
  { id: 12, name: "捐錢助人", icon: "🤝", type: "WANT", cat: "GIVE", points: 4 },
  { id: 13, name: "買禮物送人", icon: "🎁", type: "WANT", cat: "GIVE", points: 4 },
  
  // PLAY (玩樂類，2項，各 2 分)
  { id: 14, name: "買新電玩", icon: "🤖", type: "WANT", cat: "PLAY", points: 2 },
  { id: 15, name: "吃豪華大餐", icon: "🍕", type: "WANT", cat: "PLAY", points: 2 }
];

// Shuffle items on mount
const shuffleArray = (array: any[]) => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};

export default function Day3Game4({ onBack }: { onBack: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());
  const [showResult, setShowResult] = useState(false);
  const [scoreData, setScoreData] = useState({
    base: 0,
    survive: 0,
    balance: 0,
    total: 0,
    isPerfect: false,
    isDead: false
  });

  const MAX_COINS = 10;

  useEffect(() => {
    setItems(shuffleArray(ITEMS));
  }, []);

  const handleToggle = (id: number) => {
    if (showResult) return;
    
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) {
      newSet.delete(id);
    } else {
      if (newSet.size >= MAX_COINS) return;
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const calculate = () => {
    let baseScore = 0;
    let needsCount = 0;
    let wantsCats = new Set<string>();

    selectedIds.forEach(id => {
      const item = items.find(i => i.id === id)!;
      baseScore += item.points;
      if (item.type === 'NEED') {
        needsCount++;
      } else {
        wantsCats.add(item.cat);
      }
    });

    const bonusSurvive = needsCount === 5 ? 50 : 0;
    let bonusBalance = 0;
    if (needsCount === 5 && wantsCats.size === 5) {
      bonusBalance = 30;
    }

    const total = baseScore + bonusSurvive + bonusBalance;
    const isPerfect = total === 110;
    const isDead = needsCount < 5;

    setScoreData({
      base: baseScore,
      survive: bonusSurvive,
      balance: bonusBalance,
      total,
      isPerfect,
      isDead
    });

    setShowResult(true);

    if (isPerfect) {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.6 }
      });
    }
  };

  const resetGame = () => {
    setSelectedIds(new Set());
    setShowResult(false);
    setItems(shuffleArray(ITEMS));
  };

  const remain = MAX_COINS - selectedIds.size;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 pb-24 font-sans">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-slate-800 text-white p-4 shadow-md flex justify-between items-center">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 hover:text-sky-300 transition-colors"
        >
          <ArrowLeft size={24} />
          <span className="font-bold hidden sm:inline">返回</span>
        </button>
        <div className="flex items-center gap-3">
          <span className="text-2xl">🐵</span>
          <span className={`font-bold text-lg ${remain === 0 ? 'text-amber-400' : ''}`}>
            {remain === 0 ? '代幣用光了！請確認選擇' : `剩餘代幣: ${remain}`}
          </span>
        </div>
        <div className="flex gap-1">
          {Array.from({ length: MAX_COINS }).map((_, i) => (
            <div 
              key={i} 
              className={`w-6 h-6 rounded-full border-2 ${
                i < selectedIds.size 
                  ? 'bg-slate-500 border-slate-600 opacity-50 scale-75' 
                  : 'bg-amber-400 border-amber-500 shadow-[0_2px_0_#d97706]'
              } transition-all duration-300`}
            />
          ))}
        </div>
      </div>

      {/* Main Grid */}
      <div className="max-w-5xl mx-auto p-4 mt-6">
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {items.map(item => {
            const isSelected = selectedIds.has(item.id);
            return (
              <motion.div
                key={item.id}
                whileHover={!showResult ? { y: -5 } : {}}
                whileTap={!showResult ? { scale: 0.95 } : {}}
                onClick={() => handleToggle(item.id)}
                className={`
                  relative p-4 rounded-2xl border-4 cursor-pointer transition-colors duration-300 flex flex-col items-center text-center
                  ${isSelected && !showResult ? 'border-sky-400 bg-sky-50' : 'border-transparent bg-white shadow-sm hover:shadow-md'}
                  ${showResult && isSelected && item.type === 'NEED' ? 'border-rose-400 bg-rose-50' : ''}
                  ${showResult && isSelected && item.type === 'WANT' ? 'border-emerald-400 bg-emerald-50' : ''}
                  ${showResult && !isSelected ? 'opacity-50 grayscale' : ''}
                `}
              >
                {isSelected && !showResult && (
                  <div className="absolute top-2 right-2 text-sky-500 font-bold">✅</div>
                )}
                {showResult && isSelected && (
                  <div className={`absolute top-0 left-0 px-2 py-1 text-xs font-bold text-white rounded-br-lg ${item.type === 'NEED' ? 'bg-rose-500' : 'bg-emerald-500'}`}>
                    {item.type === 'NEED' ? '生存(必需)' : '生活(想要)'}
                  </div>
                )}
                <span className="text-5xl mb-3 mt-2 block">{item.icon}</span>
                <div className="font-bold text-slate-700 leading-tight mb-2">{item.name}</div>
                
                {/* Points: Hidden during game, revealed at end if selected */}
                <div className={`
                  text-sm font-bold px-3 py-1 rounded-full
                  ${showResult ? 'bg-slate-200 text-slate-600' : 'bg-slate-100 text-transparent select-none'}
                `}>
                  {showResult ? `快樂值: ${item.points}` : '快樂值: ?'}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footer Button */}
      {!showResult && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40">
          <button
            disabled={remain > 0}
            onClick={calculate}
            className={`
              px-10 py-4 rounded-full font-black text-xl shadow-lg transition-all duration-300
              ${remain === 0 
                ? 'bg-rose-500 text-white hover:bg-rose-600 hover:scale-105 hover:shadow-xl' 
                : 'bg-slate-300 text-slate-500 cursor-not-allowed'}
            `}
          >
            {remain === 0 ? '💰 確認投資 (10/10)' : `還選 ${remain} 個...`}
          </button>
        </div>
      )}

      {/* Result Modal */}
      {showResult && (
        <div className="fixed inset-0 bg-slate-900/80 z-[100] flex items-center justify-center p-4 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={scoreData.isDead ? { 
              scale: 1, opacity: 1, 
              x: [0, -10, 10, -10, 10, 0],
              transition: { duration: 0.4 }
            } : { scale: 1, opacity: 1 }}
            className={`
              bg-white rounded-3xl p-8 max-w-md w-full relative overflow-hidden
              ${scoreData.isPerfect ? 'ring-8 ring-amber-400' : ''}
            `}
          >
            {scoreData.isPerfect && (
              <div className="absolute inset-0 bg-amber-100/50 animate-pulse pointer-events-none" />
            )}
            
            <div className="relative z-10">
              <h2 className="text-3xl font-black text-slate-800 mb-6 text-center">📊 你的生存成績單</h2>
              
              <div className="bg-slate-50 rounded-2xl p-5 mb-6 space-y-3 text-lg">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-600 font-bold">基礎快樂分 (Wants):</span>
                  <span className="font-black text-slate-800">{scoreData.base}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-rose-500 font-bold">🔥 生存獎勵 (5/5):</span>
                  <span className="font-black text-rose-600">+{scoreData.survive}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-emerald-500 font-bold">⚖️ 平衡獎勵 (6罐):</span>
                  <span className="font-black text-emerald-600">+{scoreData.balance}</span>
                </div>
                <div className="flex justify-between items-center pt-2">
                  <span className="text-xl font-black text-slate-800">總分:</span>
                  <span className="text-3xl font-black text-rose-600">{scoreData.total}</span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 justify-center mb-6">
                {scoreData.isDead ? (
                  <span className="bg-slate-500 text-white px-4 py-1 rounded-full font-bold">☠️ 生存失敗</span>
                ) : scoreData.isPerfect ? (
                  <>
                    <span className="bg-amber-400 text-slate-900 px-4 py-1 rounded-full font-bold">🏆 財富領航員</span>
                    <span className="bg-emerald-500 text-white px-4 py-1 rounded-full font-bold">⚖️ 完美平衡</span>
                  </>
                ) : (
                  <span className="bg-sky-500 text-white px-4 py-1 rounded-full font-bold">✅ 生存確認</span>
                )}
              </div>

              <div className="text-center mb-8">
                {scoreData.isDead ? (
                  <p className="text-rose-600 font-black text-xl">你家被斷水斷電了！失去 50 分生存獎勵！</p>
                ) : scoreData.isPerfect ? (
                  <p className="text-amber-600 font-black text-lg">博士狗：「真正的理財大師，不是只會存錢，而是懂得平衡！」</p>
                ) : (
                  <p className="text-slate-600 font-bold">你成功生存了！但你的錢可能花得有點偏食喔（例如只顧玩樂沒存錢？）。試試看更平衡的分配！</p>
                )}
              </div>

              <button 
                onClick={resetGame}
                className="w-full bg-slate-800 text-white font-bold text-xl py-4 rounded-2xl hover:bg-slate-700 transition-colors"
              >
                🔄 再試一次
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
