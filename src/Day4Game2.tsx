import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Coins, TreePine, Calendar, TrendingUp, Users, Trophy, Crown, AlertTriangle } from 'lucide-react';
import confetti from 'canvas-confetti';

type MarketState = {
  roll: number;
  name: string;
  icon: string;
  price: number;
};

const MARKET_STATES: MarketState[] = [
  { roll: 1, name: '害蟲', icon: '🐛', price: 500 },
  { roll: 2, name: '雨水不足', icon: '🌧️', price: 800 },
  { roll: 3, name: '普通', icon: '☁️', price: 1200 },
  { roll: 4, name: '天氣不錯', icon: '🌤️', price: 1500 },
  { roll: 5, name: '豐收', icon: '🍎', price: 1800 },
  { roll: 6, name: '蘋果節', icon: '🎉', price: 2500 }
];

const getTreeIcon = (year: number) => {
  if (year <= 2) return '🌱';
  if (year <= 4) return '🌳';
  return '✨🍎✨';
};

type Team = {
  id: number;
  name: string;
  cash: number;
  trees: number;
};

export default function Day4Game2({ onBack }: { onBack: () => void }) {
  const [gameState, setGameState] = useState<'setup' | 'playing' | 'ended'>('setup');
  const [teamCount, setTeamCount] = useState(4);
  const [teams, setTeams] = useState<Team[]>([]);
  
  const [year, setYear] = useState(1);
  const [market, setMarket] = useState<MarketState>(MARKET_STATES[2]); // Default to normal
  const [baronMsg, setBaronMsg] = useState<{ text: string, type: 'danger' | 'warning' } | null>(null);

  const displayMarketPrice = year === 1 ? 1000 : market.price;
  const currentSellPrice = displayMarketPrice;
  const currentBuyPrice = currentSellPrice;

  const startGame = () => {
    const initialTeams = Array.from({ length: teamCount }).map((_, i) => ({
      id: i + 1,
      name: `第 ${i + 1} 組`,
      cash: 10000,
      trees: 0
    }));
    setTeams(initialTeams);
    setYear(1);
    setMarket(MARKET_STATES[2]);
    setBaronMsg(null);
    setGameState('playing');
  };

  const handleBuy = (teamId: number) => {
    setTeams(prev => prev.map(t => {
      if (t.id === teamId && t.cash >= currentBuyPrice) {
        return { ...t, cash: t.cash - currentBuyPrice, trees: t.trees + 1 };
      }
      return t;
    }));
  };

  const handleSell = (teamId: number, amount: number) => {
    setTeams(prev => prev.map(t => {
      if (t.id === teamId && t.trees >= amount) {
        return { ...t, trees: t.trees - amount, cash: t.cash + (currentSellPrice * amount) };
      }
      return t;
    }));
  };

  const nextYear = () => {
    if (year >= 5) {
      // End game: Auto sell all remaining trees for all teams
      setTeams(prev => prev.map(t => ({
        ...t,
        cash: t.cash + (t.trees * currentSellPrice),
        trees: 0
      })));
      setGameState('ended');
      confetti({ particleCount: 200, spread: 120, origin: { y: 0.4 } });
      return;
    }

    const nextY = year + 1;
    setYear(nextY);
    
    // Roll dice
    const roll = Math.floor(Math.random() * 6);
    const newMarket = MARKET_STATES[roll];
    setMarket(newMarket);

    // Check Baron events
    if (newMarket.price <= 800) {
      setBaronMsg({ text: '哈哈哈！有蟲害！你們的樹要變廢柴了，趕快認賠殺出吧！', type: 'danger' });
    } else if (newMarket.price >= 1800) {
      setBaronMsg({ text: '哇！賺翻了！快點賣掉入袋為安啊，笨蛋才繼續種！', type: 'warning' });
    } else {
      setBaronMsg(null);
    }
  };

  const resetGame = () => {
    setGameState('setup');
  };

  // ---------------------------------------------------------------------------
  // Render: Setup
  // ---------------------------------------------------------------------------
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-amber-50 flex items-center justify-center p-4 font-sans">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl border-4 border-amber-200 text-center relative overflow-hidden"
        >
          <button onClick={onBack} className="absolute top-4 left-4 text-slate-400 hover:text-slate-600">
            <ArrowLeft size={24} />
          </button>
          
          <div className="w-24 h-24 bg-emerald-100 rounded-full flex items-center justify-center text-5xl mx-auto mb-6 border-4 border-emerald-300 shadow-inner">
            🍎
          </div>
          <h1 className="text-3xl font-black text-slate-800 mb-2">蘋果樹小農</h1>
          <p className="text-slate-500 font-bold mb-8">小組競爭版：看誰能賺最多錢！</p>

          <div className="bg-slate-50 rounded-2xl p-6 mb-8 border-2 border-slate-100">
            <label className="block text-lg font-bold text-slate-700 mb-4 flex items-center justify-center gap-2">
              <Users className="text-blue-500" />
              請問有幾個小組要一起挑戰？
            </label>
            <div className="flex items-center justify-center gap-4">
              <button 
                onClick={() => setTeamCount(Math.max(1, teamCount - 1))}
                className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 font-black text-2xl hover:bg-slate-300 active:scale-95 transition-all"
              >-</button>
              <div className="text-4xl font-black text-indigo-600 w-16 text-center">{teamCount}</div>
              <button 
                onClick={() => setTeamCount(Math.min(12, teamCount + 1))}
                className="w-12 h-12 rounded-full bg-slate-200 text-slate-600 font-black text-2xl hover:bg-slate-300 active:scale-95 transition-all"
              >+</button>
            </div>
          </div>

          <button 
            onClick={startGame}
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black text-2xl py-4 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95"
          >
            開始遊戲
          </button>
        </motion.div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: Ended (Leaderboard)
  // ---------------------------------------------------------------------------
  if (gameState === 'ended') {
    const sortedTeams = [...teams].sort((a, b) => b.cash - a.cash);

    return (
      <div className="min-h-screen bg-amber-50 p-4 md:p-8 font-sans">
        <div className="max-w-4xl mx-auto">
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white rounded-3xl p-8 shadow-2xl border-8 border-amber-400 relative overflow-hidden"
          >
            <button onClick={resetGame} className="absolute top-6 left-6 text-slate-400 hover:text-slate-600 flex items-center gap-2 font-bold">
              <ArrowLeft size={24} /> 重新設定
            </button>

            <div className="text-center mt-8 mb-10">
              <div className="w-24 h-24 bg-amber-100 rounded-full flex items-center justify-center text-5xl mx-auto mb-4 border-4 border-amber-300 shadow-lg">
                🐶
              </div>
              <h2 className="text-4xl font-black text-slate-800 mb-4">結算排行榜</h2>
              <div className="bg-amber-50 rounded-2xl p-4 inline-block border-2 border-amber-200">
                <p className="text-xl font-black text-amber-700">
                  「投資的祕密不是預測未來，而是耐心等待！」
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {sortedTeams.map((team, index) => {
                const roi = ((team.cash - 10000) / 10000 * 100).toFixed(1);
                const isWinner = index === 0;
                return (
                  <motion.div 
                    key={team.id}
                    initial={{ x: -20, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className={`flex items-center justify-between p-4 md:p-6 rounded-2xl border-4 ${
                      isWinner ? 'bg-amber-100 border-amber-400 shadow-md' : 'bg-slate-50 border-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-black text-xl ${
                        isWinner ? 'bg-amber-400 text-amber-900' : 'bg-slate-200 text-slate-500'
                      }`}>
                        {isWinner ? <Crown size={24} /> : `#${index + 1}`}
                      </div>
                      <div className="text-2xl font-black text-slate-700">{team.name}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-black text-emerald-600">${team.cash.toLocaleString()}</div>
                      <div className={`text-sm font-bold ${Number(roi) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        ROI: {Number(roi) > 0 ? '+' : ''}{roi}%
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  // ---------------------------------------------------------------------------
  // Render: Playing
  // ---------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-slate-100 text-slate-800 font-sans pb-24">
      {/* Top Global Dashboard */}
      <div className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-md border-b-4 border-indigo-200">
        <div className="max-w-7xl mx-auto p-4 flex flex-col md:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-4">
            <button 
              onClick={resetGame}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <ArrowLeft size={24} />
            </button>
            <div className="flex items-center gap-2 bg-blue-100 text-blue-800 px-5 py-2 rounded-2xl font-black text-2xl border-2 border-blue-200 shadow-inner">
              <Calendar className="text-blue-500" />
              第 {year} 年 <span className="text-lg font-bold text-blue-500 ml-1">/ 5</span>
            </div>
          </div>

          {/* Market Info */}
          <div className="flex flex-wrap justify-center gap-2 md:gap-4">
            <div className="bg-slate-50 px-4 py-2 rounded-xl border-2 border-slate-200 flex items-center gap-2">
              <span className="text-sm font-bold text-slate-500">天氣:</span>
              <span className="text-xl font-black">{market.icon} {market.name}</span>
            </div>
            <div className="bg-indigo-50 px-4 py-2 rounded-xl border-2 border-indigo-200 flex items-center gap-2">
              <span className="text-sm font-bold text-indigo-500">市價:</span>
              <span className="text-xl font-black text-indigo-700">${displayMarketPrice.toLocaleString()}</span>
            </div>
            <div className="bg-emerald-100 px-5 py-2 rounded-xl border-2 border-emerald-300 flex items-center gap-2 shadow-sm">
              <span className="text-sm font-bold text-emerald-700">每棵可賣:</span>
              <span className="text-2xl font-black text-emerald-700">${currentSellPrice.toLocaleString()}</span>
            </div>
          </div>

          <button 
            onClick={nextYear}
            className="bg-slate-800 hover:bg-slate-700 text-white font-black text-xl px-8 py-3 rounded-2xl transition-all shadow-lg hover:shadow-xl active:scale-95 whitespace-nowrap"
          >
            {year === 5 ? '結算總資產' : '進入下一年 ➔'}
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 mt-4">
        {/* Baron Event Banner */}
        <AnimatePresence>
          {baronMsg && (
            <motion.div 
              initial={{ opacity: 0, y: -20, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6 overflow-hidden"
            >
              <div className={`rounded-2xl p-4 shadow-md border-2 flex items-center justify-center gap-4 ${
                baronMsg.type === 'danger' ? 'bg-rose-100 border-rose-300' : 'bg-amber-100 border-amber-300'
              }`}>
                <span className="text-3xl">🦇</span>
                <span className={`text-xl font-black ${baronMsg.type === 'danger' ? 'text-rose-700' : 'text-amber-700'}`}>
                  男爵：「{baronMsg.text}」
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Teams Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {teams.map(team => (
            <div key={team.id} className="bg-white rounded-3xl p-5 shadow-md border-4 border-slate-200 flex flex-col">
              {/* Team Header */}
              <div className="flex justify-between items-center mb-4 border-b-2 border-slate-100 pb-3">
                <h3 className="text-2xl font-black text-slate-700">{team.name}</h3>
                <div className="bg-emerald-100 text-emerald-800 px-3 py-1 rounded-xl font-black text-lg border-2 border-emerald-200 flex items-center gap-1">
                  <Coins size={18} />
                  ${team.cash.toLocaleString()}
                </div>
              </div>

              {/* Orchard Visual */}
              <div className="flex-1 bg-gradient-to-b from-sky-50 to-green-100 rounded-2xl p-3 mb-4 border-2 border-green-200/50 min-h-[120px] flex flex-col">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-bold text-green-800 bg-white/60 px-2 py-0.5 rounded-lg">果園</span>
                  <span className="font-black text-green-700 flex items-center gap-1">
                    <TreePine size={16} /> {team.trees} 棵
                  </span>
                </div>
                <div className="flex-1 flex flex-wrap gap-2 content-start overflow-y-auto">
                  {team.trees === 0 ? (
                    <div className="w-full text-center text-green-800/30 font-bold text-sm mt-4">空空如也</div>
                  ) : (
                    Array.from({ length: team.trees }).map((_, i) => (
                      <motion.div 
                        key={i}
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="text-2xl filter drop-shadow-sm"
                      >
                        {getTreeIcon(year)}
                      </motion.div>
                    ))
                  )}
                </div>
              </div>

              {/* Controls */}
              <div className="space-y-2 mt-auto">
                <button 
                  onClick={() => handleBuy(team.id)}
                  disabled={team.cash < currentBuyPrice}
                  className="w-full bg-sky-500 hover:bg-sky-400 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 text-white font-black py-3 rounded-xl transition-all shadow-sm active:scale-95 flex justify-between items-center px-4 border-b-4 border-sky-600 disabled:border-b-0"
                >
                  <span>買入 1 棵</span>
                  <span className="bg-black/10 px-2 py-0.5 rounded-md text-sm">-${currentBuyPrice.toLocaleString()}</span>
                </button>

                <div className="flex gap-2">
                  <button 
                    onClick={() => handleSell(team.id, 1)}
                    disabled={team.trees < 1}
                    className="flex-1 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 text-white font-black py-3 rounded-xl transition-all shadow-sm active:scale-95 border-b-4 border-emerald-600 disabled:border-b-0"
                  >
                    賣 1 棵
                  </button>
                  <button 
                    onClick={() => handleSell(team.id, team.trees)}
                    disabled={team.trees < 1}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 text-white font-black py-3 rounded-xl transition-all shadow-sm active:scale-95 border-b-4 border-emerald-700 disabled:border-b-0"
                  >
                    全賣
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
