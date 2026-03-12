import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';

const CARDS = [
  { id: 1, iconBefore: '🐶', iconAfter: '🐕', title: '流浪小狗', descBefore: '發抖中...', descAfter: '開心跳躍！' },
  { id: 2, iconBefore: '🎒', iconAfter: '🎓', title: '偏鄉學童', descBefore: '需要文具...', descAfter: '開心上學！' },
  { id: 3, iconBefore: '🍂', iconAfter: '🌳', title: '枯黃森林', descBefore: '缺乏灌溉...', descAfter: '恢復生機！' },
];

export default function Day5Game1({ onBack }: { onBack: () => void }) {
  const [stage, setStage] = useState<'charging' | 'sharing' | 'badge'>('charging');
  const [progress, setProgress] = useState(0);
  const [isPressing, setIsPressing] = useState(false);
  const [selectedCard, setSelectedCard] = useState<number | null>(null);
  
  const pressTimer = useRef<number | null>(null);

  const startPress = (e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault(); // Prevent default touch behavior like text selection
    if (stage !== 'charging') return;
    setIsPressing(true);
  };

  const endPress = () => {
    setIsPressing(false);
  };

  useEffect(() => {
    if (isPressing && stage === 'charging') {
      pressTimer.current = window.setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(pressTimer.current!);
            setStage('sharing');
            return 100;
          }
          return prev + 2; // 50 steps * 60ms = 3000ms (3 seconds)
        });
      }, 60);
    } else {
      if (pressTimer.current) {
        clearInterval(pressTimer.current);
      }
      if (stage === 'charging' && progress < 100) {
        setProgress(0); // Reset if released early
      }
    }
    return () => {
      if (pressTimer.current) clearInterval(pressTimer.current);
    };
  }, [isPressing, stage, progress]);

  const handleShare = (cardId: number, e: React.MouseEvent) => {
    if (selectedCard !== null) return;
    setSelectedCard(cardId);
    
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;

    // Shoot from bottom center
    confetti({
      particleCount: 80,
      angle: 90,
      spread: 80,
      origin: { x: 0.5, y: 0.8 },
      colors: ['#fbbf24', '#f87171', '#fcd34d'],
      startVelocity: 60,
      gravity: 0.8,
      ticks: 200,
      zIndex: 100
    });

    // Burst at the card
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 100,
        origin: { x, y },
        colors: ['#fbbf24', '#f87171', '#ffffff', '#10b981'],
        zIndex: 100
      });
    }, 400);

    setTimeout(() => {
      setStage('badge');
    }, 2500);
  };

  const resetGame = () => {
    setStage('charging');
    setProgress(0);
    setIsPressing(false);
    setSelectedCard(null);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white font-sans overflow-hidden relative flex flex-col selection:bg-yellow-500/30">
      {/* Background Glow */}
      <div className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900 to-slate-900 pointer-events-none"></div>
      
      {/* Header */}
      <div className="relative z-20 p-4 flex justify-between items-center">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-colors bg-slate-800/50 px-4 py-2 rounded-full font-bold backdrop-blur-sm border border-slate-700"
        >
          <ArrowLeft size={20} />
          <span className="hidden sm:inline">返回地圖</span>
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center relative z-10 p-4">
        
        {/* Stage 1: Charging */}
        {stage === 'charging' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="flex flex-col items-center justify-center w-full max-w-md mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-black text-yellow-400 mb-12 text-center drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] tracking-wide">
              財富的重量
            </h2>
            
            <div className="relative mb-16">
              <motion.button
                onMouseDown={startPress}
                onMouseUp={endPress}
                onMouseLeave={endPress}
                onTouchStart={startPress}
                onTouchEnd={endPress}
                animate={isPressing ? { 
                  scale: [1, 1.05, 1],
                  rotate: [-3, 3, -3, 3, 0],
                  filter: `drop-shadow(0 0 ${20 + progress}px rgba(250,204,21,${0.5 + progress/200}))`
                } : {
                  scale: 1,
                  rotate: 0,
                  filter: 'drop-shadow(0 0 10px rgba(250,204,21,0.3))'
                }}
                transition={isPressing ? { repeat: Infinity, duration: 0.15 } : { duration: 0.3 }}
                className="w-48 h-48 md:w-56 md:h-56 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-full flex items-center justify-center text-7xl shadow-[inset_0_-10px_0_rgba(0,0,0,0.2),_0_10px_20px_rgba(0,0,0,0.5)] border-4 border-yellow-100 select-none cursor-pointer active:scale-95"
                style={{ WebkitTapHighlightColor: 'transparent' }}
              >
                💰
              </motion.button>
              
              <AnimatePresence>
                {isPressing && (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="absolute -bottom-20 left-1/2 -translate-x-1/2 whitespace-nowrap text-yellow-200 font-bold text-lg md:text-xl bg-slate-800/90 px-6 py-3 rounded-full border border-yellow-500/50 shadow-xl z-50 pointer-events-none"
                  >
                    一直抓著財富不放... 是不是覺得手有點痠？
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div className="w-full max-w-xs bg-slate-800 rounded-full h-8 border-2 border-slate-700 overflow-hidden relative shadow-inner">
              <motion.div 
                className="h-full bg-gradient-to-r from-yellow-600 via-yellow-400 to-yellow-200"
                style={{ width: `${progress}%` }}
                transition={{ duration: 0.1 }}
              />
              <div className="absolute inset-0 flex items-center justify-center text-sm font-black text-slate-900 mix-blend-overlay drop-shadow-sm">
                能量蓄力中... {Math.floor(progress)}%
              </div>
            </div>
            <p className="mt-6 text-slate-400 text-sm md:text-base font-bold animate-pulse">長按金幣來蓄積能量</p>
          </motion.div>
        )}

        {/* Stage 2: Sharing */}
        {stage === 'sharing' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-between w-full h-full max-w-4xl mx-auto py-8"
          >
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-black text-yellow-400 mb-4 drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] tracking-wide">
                能量的傳遞
              </h2>
              <p className="text-yellow-100/80 text-lg md:text-xl font-bold">點擊需要幫助的對象，分享你的能量！</p>
            </div>

            <div className="flex flex-wrap justify-center gap-6 md:gap-8 w-full mb-16">
              {CARDS.map(card => (
                <motion.button
                  key={card.id}
                  onClick={(e) => handleShare(card.id, e)}
                  disabled={selectedCard !== null}
                  whileHover={selectedCard === null ? { scale: 1.05, y: -10 } : {}}
                  whileTap={selectedCard === null ? { scale: 0.95 } : {}}
                  animate={selectedCard === card.id ? {
                    scale: [1, 1.1, 1],
                    rotate: [0, -5, 5, 0],
                    boxShadow: ['0 0 0px rgba(250,204,21,0)', '0 0 40px rgba(250,204,21,0.8)', '0 0 20px rgba(250,204,21,0.6)']
                  } : selectedCard !== null ? {
                    opacity: 0.5,
                    scale: 0.9
                  } : {}}
                  transition={selectedCard === card.id ? { duration: 0.5 } : {}}
                  className={`bg-slate-800/80 backdrop-blur-md border-4 ${selectedCard === card.id ? 'border-yellow-400 bg-slate-700/90' : 'border-slate-600'} rounded-3xl p-6 md:p-8 flex flex-col items-center gap-4 w-40 md:w-56 transition-colors shadow-xl`}
                >
                  <div className="text-6xl md:text-7xl mb-2 filter drop-shadow-md">
                    {selectedCard === card.id ? card.iconAfter : card.iconBefore}
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-slate-100">{card.title}</h3>
                  <p className={`text-sm md:text-base font-bold px-4 py-1.5 rounded-full whitespace-nowrap ${selectedCard === card.id ? 'bg-green-500/20 text-green-300 border border-green-500/30' : 'bg-slate-700 text-slate-400'}`}>
                    {selectedCard === card.id ? card.descAfter : card.descBefore}
                  </p>
                </motion.button>
              ))}
            </div>

            <AnimatePresence>
              {selectedCard === null && (
                <motion.div 
                  initial={{ scale: 0, y: 50 }}
                  animate={{ scale: 1, y: 0 }}
                  exit={{ scale: 0, opacity: 0, y: -100 }}
                  transition={{ type: "spring", stiffness: 200, damping: 20 }}
                  className="w-32 h-32 md:w-40 md:h-40 bg-gradient-to-br from-yellow-300 to-yellow-600 rounded-full flex items-center justify-center text-6xl shadow-[0_0_50px_rgba(250,204,21,0.6),_inset_0_-8px_0_rgba(0,0,0,0.2)] border-4 border-yellow-100"
                >
                  💰
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Stage 3: Badge */}
        {stage === 'badge' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center justify-center w-full max-w-2xl mx-auto text-center"
          >
            <motion.div 
              animate={{ 
                y: [-10, 10, -10],
                filter: ['drop-shadow(0 0 30px rgba(250,204,21,0.6))', 'drop-shadow(0 0 60px rgba(250,204,21,0.9))', 'drop-shadow(0 0 30px rgba(250,204,21,0.6))']
              }}
              transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
              className="text-8xl md:text-9xl mb-8 relative"
            >
              ✨🏅✨
              <div className="absolute inset-0 bg-yellow-400 blur-[100px] opacity-40 -z-10 rounded-full"></div>
            </motion.div>

            <h2 className="text-4xl md:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-400 to-amber-500 mb-8 drop-shadow-sm tracking-tight">
              光之印記
            </h2>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-slate-800/60 backdrop-blur-md border-2 border-yellow-500/30 rounded-3xl p-6 md:p-10 shadow-2xl mb-8 w-full"
            >
              <p className="text-2xl md:text-3xl font-bold text-yellow-100 mb-2 leading-relaxed">
                「恭喜獲得看不見的勳章！」
              </p>
              <p className="text-xl md:text-2xl font-bold text-yellow-200/80">
                手心向下助人，手心向上感恩！
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 1 }}
              className="flex flex-col sm:flex-row items-center sm:items-start gap-6 bg-slate-900/80 p-6 md:p-8 rounded-3xl border-l-8 border-amber-500 shadow-lg w-full"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-amber-100 to-amber-200 rounded-full flex items-center justify-center text-5xl shrink-0 border-4 border-amber-400 shadow-inner">
                🐶
              </div>
              <div className="text-center sm:text-left flex-1">
                <div className="text-amber-500 font-black text-lg mb-2 tracking-wide">博士狗 (Dr. Dog)</div>
                <div className="text-2xl md:text-3xl font-black text-slate-100 leading-snug">
                  「真正的富裕，是擁有一顆樂於分享的心！」
                </div>
              </div>
            </motion.div>

            <motion.button 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 2 }}
              onClick={resetGame}
              className="mt-12 bg-slate-800 hover:bg-slate-700 text-yellow-400 border-2 border-yellow-500/50 hover:border-yellow-400 font-black text-xl px-10 py-4 rounded-full transition-all shadow-lg hover:shadow-yellow-500/20 active:scale-95"
            >
              再玩一次
            </motion.button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
