import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Clock, Coins, Play, AlertTriangle, CheckCircle2, RotateCcw, Target, Trophy } from 'lucide-react';

// ==========================================
// 遊戲資料庫設定
// ==========================================
type CoinData = {
  pattern: string;
  patternIcon: string;
  valueStr: string;
  value: number;
  fact: string;
  isTrap?: boolean;
  moneyType: 'bill' | 'coin' | 'trap';
  moneyColor: string;
};

const COIN_DATABASE: CoinData[] = [
  { pattern: '火箭衛星', patternIcon: '🚀🛰️', valueStr: '2000元', value: 2000, fact: '2000元紙鈔上印有福衛一號與火箭，象徵台灣科技發展！', moneyType: 'bill', moneyColor: 'bg-purple-600' },
  { pattern: '帝雉', patternIcon: '🐦', valueStr: '1000元', value: 1000, fact: '1000元背面的帝雉是台灣特有種鳥類喔！', moneyType: 'bill', moneyColor: 'bg-blue-600' },
  { pattern: '玉山', patternIcon: '⛰️', valueStr: '1000元', value: 1000, fact: '玉山是台灣第一高峰，也是東北亞第一高峰！', moneyType: 'bill', moneyColor: 'bg-blue-600' },
  { pattern: '四個小朋友', patternIcon: '👦👧👦👧', valueStr: '1000元', value: 1000, fact: '1000元正面的四個小朋友象徵教育與未來！', moneyType: 'bill', moneyColor: 'bg-blue-600' },
  { pattern: '梅花鹿', patternIcon: '🦌', valueStr: '500元', value: 500, fact: '500元背面的梅花鹿曾廣泛分布於台灣平原！', moneyType: 'bill', moneyColor: 'bg-amber-700' },
  { pattern: '南王少棒隊', patternIcon: '⚾', valueStr: '500元', value: 500, fact: '500元正面是台東南王國小少棒隊，象徵台灣棒球精神！', moneyType: 'bill', moneyColor: 'bg-amber-700' },
  { pattern: '蔣中正', patternIcon: '👤', valueStr: '200元', value: 200, fact: '200元紙鈔是綠色的，較少在市面上流通。', moneyType: 'bill', moneyColor: 'bg-green-600' },
  { pattern: '總統府', patternIcon: '🏛️', valueStr: '200元', value: 200, fact: '200元背面印有中華民國總統府！', moneyType: 'bill', moneyColor: 'bg-green-600' },
  { pattern: '孫中山', patternIcon: '👨‍🦳', valueStr: '100元', value: 100, fact: '100元紙鈔正面是國父孫中山先生。', moneyType: 'bill', moneyColor: 'bg-red-500' },
  { pattern: '中山樓', patternIcon: '🏯', valueStr: '100元', value: 100, fact: '100元背面是位於陽明山的中山樓！', moneyType: 'bill', moneyColor: 'bg-red-500' },
  { pattern: '國父(硬幣)', patternIcon: '👨‍🦳', valueStr: '50元', value: 50, fact: '50元硬幣是金黃色的，側面有防偽的隱藏文字喔！', moneyType: 'coin', moneyColor: 'from-yellow-300 to-yellow-600' },
  { pattern: '拼板舟', patternIcon: '🛶', valueStr: '20元', value: 20, fact: '20元硬幣上有達悟族的拼板舟，非常特別！', moneyType: 'coin', moneyColor: 'from-gray-300 to-gray-400 border-yellow-500' },
  { pattern: '國父/蔣中正', patternIcon: '👤', valueStr: '10元', value: 10, fact: '10元硬幣是最常見的硬幣之一！', moneyType: 'coin', moneyColor: 'from-gray-200 to-gray-400' },
  { pattern: '三顆石頭', patternIcon: '🪨🪨🪨', valueStr: '辛巴威幣', value: 0, fact: '哎呀！這是辛巴威幣，因為嚴重通膨，曾經發行過100兆面額的紙鈔！', isTrap: true, moneyType: 'trap', moneyColor: 'bg-stone-600' },
];

type Card = {
  uniqueId: string;
  text: string;
  type: 'pattern' | 'value';
  value: number;
  fact: string;
  isTrap?: boolean;
  patternIcon?: string;
  moneyType?: 'bill' | 'coin' | 'trap';
  moneyColor?: string;
};

type GameMode = 'time' | 'precision';

export default function Day1Game2() {
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'gameover'>('menu');
  const [mode, setMode] = useState<GameMode>('time');
  
  const [cards, setCards] = useState<Card[]>([]);
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [matchedUniqueIds, setMatchedUniqueIds] = useState<string[]>([]);
  
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [feedback, setFeedback] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  // 陣列洗牌函數
  const shuffleArray = <T,>(array: T[]): T[] => {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  };

  // 產生新牌局 (8對 = 16張卡)
  const generateBoard = () => {
    const shuffledDb = shuffleArray(COIN_DATABASE);
    // 確保陷阱有一定的機率出現 (這裡強制把陷阱放進去，增加趣味)
    const trap = shuffledDb.find(c => c.isTrap);
    const others = shuffledDb.filter(c => !c.isTrap);
    
    const selectedPairs = [
      ...(trap && Math.random() > 0.3 ? [trap] : []), // 70% 機率出現陷阱
      ...others
    ].slice(0, 8);

    const newCards: Card[] = [];
    selectedPairs.forEach(pair => {
      // 圖案卡
      newCards.push({
        uniqueId: Math.random().toString(36).substr(2, 9),
        text: pair.pattern,
        type: 'pattern',
        value: pair.value,
        fact: pair.fact,
        isTrap: pair.isTrap,
        patternIcon: pair.patternIcon
      });
      // 面額卡
      newCards.push({
        uniqueId: Math.random().toString(36).substr(2, 9),
        text: pair.valueStr,
        type: 'value',
        value: pair.value,
        fact: pair.fact,
        isTrap: pair.isTrap,
        moneyType: pair.moneyType,
        moneyColor: pair.moneyColor
      });
    });

    setCards(shuffleArray(newCards));
    setMatchedUniqueIds([]);
    setSelectedIndices([]);
  };

  // 開始遊戲
  const startGame = (selectedMode: GameMode) => {
    setMode(selectedMode);
    setScore(0);
    setTimeLeft(60);
    setGameState('playing');
    setFeedback({ text: '遊戲開始！點選對應的圖案與面額進行配對！', type: 'info' });
    generateBoard();
  };

  // 計時器邏輯
  useEffect(() => {
    if (gameState === 'playing' && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(t => t - 1), 1000);
      return () => clearInterval(timer);
    } else if (timeLeft <= 0 && gameState === 'playing') {
      setGameState('gameover');
    }
  }, [gameState, timeLeft]);

  // 回饋訊息自動消失
  useEffect(() => {
    if (feedback) {
      const timer = setTimeout(() => setFeedback(null), 3500);
      return () => clearTimeout(timer);
    }
  }, [feedback]);

  // 處理卡片點擊
  const handleCardClick = (index: number) => {
    if (gameState !== 'playing') return;
    if (selectedIndices.length >= 2) return; // 已經選了兩張，等待判定
    if (matchedUniqueIds.includes(cards[index].uniqueId)) return; // 已經配對成功的不能點

    // 如果點擊已經選中的卡片，則取消選中
    if (selectedIndices.includes(index)) {
      setSelectedIndices(selectedIndices.filter(i => i !== index));
      return;
    }

    const newSelected = [...selectedIndices, index];
    setSelectedIndices(newSelected);

    // 如果選了兩張，進行判定
    if (newSelected.length === 2) {
      const card1 = cards[newSelected[0]];
      const card2 = cards[newSelected[1]];

      // 判定條件：價值相同，且一個是圖案一個是數值
      const isMatch = card1.value === card2.value && card1.type !== card2.type;

      if (isMatch) {
        // 配對成功
        setTimeout(() => {
          setMatchedUniqueIds(prev => {
            const newMatched = [...prev, card1.uniqueId, card2.uniqueId];
            
            // 檢查是否整盤完成
            if (newMatched.length === cards.length) {
              setTimeout(() => {
                generateBoard();
                setFeedback({ text: '太棒了！進入下一盤！', type: 'success' });
              }, 800);
            }
            return newMatched;
          });
          setSelectedIndices([]);

          // 分數與回饋處理
          if (card1.isTrap) {
            setFeedback({ text: `😱 ${card1.fact}`, type: 'error' });
          } else {
            const earned = card1.value + 100; // 基礎分 100 + 面額分
            setScore(s => s + earned);
            setFeedback({ text: `✨ 配對成功！${card1.fact} (+${earned} 分)`, type: 'success' });
          }
        }, 400);
      } else {
        // 配對失敗
        setTimeout(() => {
          setSelectedIndices([]);
          if (mode === 'precision') {
            setTimeLeft(t => Math.max(0, t - 3));
            setFeedback({ text: '❌ 配對錯誤！扣除 3 秒', type: 'error' });
          }
        }, 600);
      }
    }
  };

  // 渲染卡片內容
  const renderCardContent = (card: Card) => {
    if (card.type === 'pattern') {
      return (
        <div className="w-full h-full bg-slate-50 rounded-xl flex flex-col items-center justify-center p-2 shadow-md border-2 border-slate-200">
          <span className="text-4xl md:text-5xl mb-2 drop-shadow-sm">{card.patternIcon}</span>
          <span className="text-sm md:text-base font-bold text-slate-700 text-center leading-tight">{card.text}</span>
        </div>
      );
    } else {
      // 面額卡 (鈔票或硬幣)
      if (card.moneyType === 'coin') {
        return (
          <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-xl border-2 border-slate-200 shadow-sm">
            <div className={`w-16 h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-br ${card.moneyColor} flex items-center justify-center shadow-[inset_0_-3px_6px_rgba(0,0,0,0.3),0_3px_6px_rgba(0,0,0,0.3)] border-2 border-white/40`}>
              <span className="text-slate-800 font-black text-lg md:text-xl drop-shadow-sm">{card.text}</span>
            </div>
          </div>
        );
      } else if (card.moneyType === 'trap') {
        return (
          <div className={`w-full h-full ${card.moneyColor} rounded-xl border border-white/20 flex flex-col items-center justify-center p-2 shadow-md text-white relative overflow-hidden`}>
            <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(0,0,0,0.5)_10px,rgba(0,0,0,0.5)_20px)]"></div>
            <AlertTriangle className="w-8 h-8 text-red-400 mb-1 z-10" />
            <span className="text-lg font-black tracking-widest z-10 drop-shadow-md">{card.text}</span>
          </div>
        );
      } else {
        // 鈔票 (Bill)
        return (
          <div className="w-full h-full flex items-center justify-center bg-slate-100 rounded-xl border-2 border-slate-200 shadow-sm p-2">
            <div className={`w-full h-3/4 ${card.moneyColor} rounded-sm p-2 flex flex-col justify-between shadow-md relative overflow-hidden border border-white/20`}>
              <div className="absolute inset-0 opacity-10 bg-[repeating-linear-gradient(45deg,transparent,transparent_5px,rgba(255,255,255,0.5)_5px,rgba(255,255,255,0.5)_10px)]"></div>
              <div className="text-white/80 text-[10px] md:text-xs font-bold z-10">中華民國</div>
              <div className="text-white font-black text-lg md:text-2xl text-center z-10 drop-shadow-md self-end">{card.text}</div>
            </div>
          </div>
        );
      }
    }
  };

  return (
    <div className="flex flex-col w-full max-w-5xl mx-auto bg-slate-900 rounded-3xl border border-slate-700 shadow-2xl overflow-hidden min-h-[600px] relative font-sans">
      
      {/* 遊戲選單 */}
      {gameState === 'menu' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/95 z-20 p-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-400 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/30 mb-6">
            <Coins className="w-12 h-12 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-indigo-300 mb-4 tracking-wider text-center">
            錢幣探險隊
          </h2>
          <p className="text-slate-300 text-lg mb-12 text-center max-w-lg">
            直接點選卡片，將「圖案」與對應的「面額」配對！<br/>小心不要點到辛巴威幣喔！
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 w-full max-w-2xl">
            <button 
              onClick={() => startGame('time')}
              className="flex-1 group relative p-1 rounded-3xl bg-gradient-to-b from-blue-400 to-blue-700 hover:from-blue-300 hover:to-blue-600 transition-all shadow-[0_0_30px_rgba(59,130,246,0.3)] hover:shadow-[0_0_40px_rgba(59,130,246,0.5)] hover:-translate-y-1"
            >
              <div className="bg-slate-900 rounded-[22px] p-6 h-full flex flex-col items-center justify-center gap-3 transition-colors group-hover:bg-slate-800/50">
                <Clock className="w-10 h-10 text-blue-400" />
                <h3 className="text-2xl font-bold text-blue-100">限時挑戰</h3>
                <p className="text-blue-300/70 text-sm text-center">60秒內盡可能配對<br/>獲得最高分數</p>
              </div>
            </button>
            
            <button 
              onClick={() => startGame('precision')}
              className="flex-1 group relative p-1 rounded-3xl bg-gradient-to-b from-emerald-400 to-emerald-700 hover:from-emerald-300 hover:to-emerald-600 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_40px_rgba(16,185,129,0.5)] hover:-translate-y-1"
            >
              <div className="bg-slate-900 rounded-[22px] p-6 h-full flex flex-col items-center justify-center gap-3 transition-colors group-hover:bg-slate-800/50">
                <Target className="w-10 h-10 text-emerald-400" />
                <h3 className="text-2xl font-bold text-emerald-100">精準模式</h3>
                <p className="text-emerald-300/70 text-sm text-center">配對錯誤會扣除時間<br/>考驗你的精準度</p>
              </div>
            </button>
          </div>
        </div>
      )}

      {/* 遊戲結束 */}
      {gameState === 'gameover' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/95 z-30 p-6 backdrop-blur-sm">
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-slate-800 p-10 rounded-3xl border-2 border-slate-600 flex flex-col items-center text-center max-w-md w-full shadow-2xl"
          >
            <Trophy className="w-20 h-20 text-yellow-400 mb-6" />
            <h2 className="text-4xl font-black text-white mb-2">時間到！</h2>
            <p className="text-slate-300 text-lg mb-8">
              你在 {mode === 'time' ? '限時挑戰' : '精準模式'} 中獲得了
            </p>
            <div className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-yellow-500 mb-10 drop-shadow-md">
              {score} <span className="text-2xl text-yellow-500">分</span>
            </div>
            
            <button 
              onClick={() => setGameState('menu')}
              className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xl rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-6 h-6" />
              再玩一次
            </button>
          </motion.div>
        </div>
      )}

      {/* 遊戲主畫面 */}
      {gameState === 'playing' && (
        <div className="flex flex-col h-full p-4 md:p-6">
          
          {/* 頂部資訊列 */}
          <div className="flex justify-between items-center bg-slate-800/80 p-4 rounded-2xl border border-slate-700 mb-6 shadow-md">
            <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-700">
              <Clock className={`w-6 h-6 ${timeLeft <= 10 ? 'text-red-400 animate-pulse' : 'text-blue-400'}`} />
              <span className={`font-mono text-2xl font-black ${timeLeft <= 10 ? 'text-red-400' : 'text-blue-100'}`}>
                {timeLeft}s
              </span>
            </div>
            
            <div className="text-slate-400 font-bold hidden md:block">
              {mode === 'time' ? '限時挑戰' : '精準模式 (點錯扣時)'}
            </div>

            <div className="flex items-center gap-3 bg-slate-900 px-4 py-2 rounded-xl border border-slate-700">
              <Coins className="w-6 h-6 text-yellow-400" />
              <span className="font-mono text-2xl font-black text-yellow-400">
                {score}
              </span>
            </div>
          </div>

          {/* 回饋訊息橫幅 */}
          <div className="h-16 mb-4 relative flex justify-center">
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ opacity: 0, y: -20, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className={`absolute w-full max-w-2xl p-3 rounded-xl flex items-center justify-center gap-3 shadow-lg border-2 z-10 ${
                    feedback.type === 'success' ? 'bg-emerald-900/90 border-emerald-500 text-emerald-100' :
                    feedback.type === 'error' ? 'bg-red-900/90 border-red-500 text-red-100' :
                    'bg-blue-900/90 border-blue-500 text-blue-100'
                  }`}
                >
                  {feedback.type === 'success' && <CheckCircle2 className="w-6 h-6 shrink-0" />}
                  {feedback.type === 'error' && <AlertTriangle className="w-6 h-6 shrink-0" />}
                  <span className="font-bold text-sm md:text-base">{feedback.text}</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* 卡片網格 (全部正面朝上) */}
          <div className="flex-1 flex items-center justify-center">
            <div className="grid grid-cols-4 gap-3 md:gap-4 w-full max-w-4xl">
              {cards.map((card, index) => {
                const isSelected = selectedIndices.includes(index);
                const isMatched = matchedUniqueIds.includes(card.uniqueId);

                return (
                  <motion.div 
                    key={card.uniqueId}
                    whileHover={!isMatched && !isSelected ? { scale: 1.05 } : {}}
                    whileTap={!isMatched ? { scale: 0.95 } : {}}
                    className={`relative w-full aspect-[4/3] cursor-pointer transition-all duration-200 ${
                      isSelected ? 'scale-105 ring-4 ring-yellow-400 rounded-xl z-10 shadow-[0_0_20px_rgba(250,204,21,0.5)]' : ''
                    } ${
                      isMatched ? 'opacity-30 grayscale pointer-events-none scale-95' : ''
                    }`}
                    onClick={() => handleCardClick(index)}
                  >
                    {renderCardContent(card)}
                    
                    {/* 類型小標籤 */}
                    <div className={`absolute top-1 left-1 text-[10px] font-bold px-1.5 rounded-sm opacity-80 shadow-sm ${
                      card.isTrap ? 'bg-red-200 text-red-800' : card.type === 'pattern' ? 'bg-amber-200 text-amber-800' : 'bg-emerald-200 text-emerald-800'
                    }`}>
                      {card.isTrap ? '陷阱' : card.type === 'pattern' ? '圖案' : '面額'}
                    </div>
                    
                    {/* 配對成功打勾 */}
                    {isMatched && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <CheckCircle2 className="w-12 h-12 text-emerald-500 drop-shadow-md" />
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
          
        </div>
      )}
    </div>
  );
}
