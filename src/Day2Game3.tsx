import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, ShieldAlert, TrendingUp, Sun } from 'lucide-react';

const JOBS = [
  { id: 'doctor', name: '醫師', icon: '👨‍⚕️', baseScores: [5, 5, 5], s: 15 },
  { id: 'firefighter', name: '消防員', icon: '👨‍🚒', baseScores: [3, 5, 5], s: 13 },
  { id: 'engineer', name: '工程師', icon: '👨‍💻', baseScores: [5, 5, 2], s: 12 },
  { id: 'police', name: '警察', icon: '👮', baseScores: [3, 4, 4], s: 11 },
  { id: 'teacher', name: '老師', icon: '👨‍🏫', baseScores: [4, 4, 1], s: 9 },
  { id: 'baker', name: '麵包師傅', icon: '👨‍🍳', baseScores: [2, 5, 2], s: 9 },
  { id: 'cleaner', name: '清潔人員', icon: '🧹', baseScores: [1, 5, 2], s: 8 },
  { id: 'clerk', name: '店員', icon: '🏪', baseScores: [1, 4, 1], s: 6 },
];

const DIMENSIONS = ['專業度', '辛苦度', '需求度'];

const EVENTS = [
  { id: 'pandemic', name: '全球流行病', desc: '醫療與民生物資需求大增！', effect: { doctor: [0, 0, 1], clerk: [0, 1, 1] }, icon: ShieldAlert },
  { id: 'ai', name: 'AI 崛起', desc: '科技發展迅速，工程師需求增加！', effect: { engineer: [0, 0, 2], teacher: [1, 0, 0] }, icon: TrendingUp },
  { id: 'climate', name: '極端氣候', desc: '天災頻傳，救災與清理工作加重！', effect: { firefighter: [0, 1, 1], cleaner: [0, 1, 0] }, icon: Sun },
];

export default function Day2Game3() {
  const [currentJobIndex, setCurrentJobIndex] = useState(0);
  const [predictedScores, setPredictedScores] = useState([3, 3, 3]);
  const [revealed, setRevealed] = useState(false);
  const [trueValueRevealed, setTrueValueRevealed] = useState(false);
  const [activeEvent, setActiveEvent] = useState<any>(null);
  const [sandScore, setSandScore] = useState(0);
  const [showSandAnim, setShowSandAnim] = useState(false);
  const [sandParticles, setSandParticles] = useState<number[]>([]);
  const [isCompleted, setIsCompleted] = useState(false);

  const currentJob = JOBS[currentJobIndex];
  
  // Calculate actual scores based on event
  const getActualScores = () => {
    let scores = [...currentJob.baseScores];
    if (activeEvent && activeEvent.effect[currentJob.id]) {
      const effect = activeEvent.effect[currentJob.id];
      scores = scores.map((s, i) => Math.min(5, s + effect[i]));
    }
    return scores;
  };

  const actualScores = getActualScores();
  const actualS = actualScores.reduce((a, b) => a + b, 0);
  const predictedS = predictedScores.reduce((a, b) => a + b, 0);

  const handleReveal = () => {
    setRevealed(true);
    const diff = Math.abs(predictedS - actualS);
    
    // Trigger sand animation
    if (diff > 0) {
      setSandParticles(Array.from({ length: diff * 3 }, (_, i) => i)); // 產生更多沙子視覺效果
      setShowSandAnim(true);
      
      setTimeout(() => {
        setSandScore(prev => prev + diff);
        setShowSandAnim(false);
      }, 1500);
    } else {
      setSandScore(prev => prev + diff);
    }
  };

  const handleNext = () => {
    if (currentJobIndex < JOBS.length - 1) {
      setCurrentJobIndex(prev => prev + 1);
      setPredictedScores([3, 3, 3]);
      setRevealed(false);
      setTrueValueRevealed(false);
      setActiveEvent(null);
    } else {
      setIsCompleted(true);
    }
  };

  const handlePrev = () => {
    if (currentJobIndex > 0) {
      setCurrentJobIndex(prev => prev - 1);
      setPredictedScores([3, 3, 3]);
      setRevealed(false);
      setTrueValueRevealed(false);
      setActiveEvent(null);
    }
  };

  const triggerEvent = () => {
    const randomEvent = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    setActiveEvent(randomEvent);
  };

  // Radar Chart Helpers
  const getPoint = (dimIndex: number, score: number, maxScore = 5, radius = 100) => {
    const angle = -Math.PI / 2 + (dimIndex * 2 * Math.PI) / 3;
    const r = (score / maxScore) * radius;
    return {
      x: 150 + r * Math.cos(angle),
      y: 150 + r * Math.sin(angle)
    };
  };

  const predictedPoints = predictedScores.map((s, i) => getPoint(i, s)).map(p => `${p.x},${p.y}`).join(' ');
  const actualPoints = actualScores.map((s, i) => getPoint(i, s)).map(p => `${p.x},${p.y}`).join(' ');

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center w-full max-w-5xl mx-auto h-[600px] bg-[#FDF6E3] rounded-3xl border-4 border-[#E6C280] p-8 text-center shadow-2xl">
        <div className="text-8xl mb-6 drop-shadow-md">🏆</div>
        <h2 className="text-4xl font-black text-[#8B5A2B] mb-4">挑戰完成！</h2>
        <p className="text-xl text-[#8B5A2B] mb-8 leading-relaxed">
          你總共累積了 <span className="text-3xl font-black text-red-500 mx-2">{sandScore}</span> 點沙子誤差。<br/>
          記住博士狗的話：「薪水是價格，尊重是價值！」
        </p>
        <button 
          onClick={() => {
            setIsCompleted(false);
            setCurrentJobIndex(0);
            setSandScore(0);
            setPredictedScores([3, 3, 3]);
            setRevealed(false);
            setTrueValueRevealed(false);
            setActiveEvent(null);
          }}
          className="px-8 py-4 bg-[#D4A373] hover:bg-[#C28E5E] text-white font-bold text-xl rounded-xl transition-colors shadow-md"
        >
          重新挑戰
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full max-w-5xl mx-auto bg-[#FDF6E3] rounded-3xl border-4 border-[#E6C280] shadow-2xl overflow-hidden min-h-[600px] font-sans relative">
      {/* Header */}
      <div className="bg-[#E6C280] p-4 flex justify-between items-center shadow-md z-10">
        <h2 className="text-2xl font-black text-[#8B5A2B] flex items-center gap-2">
          <span>🏜️</span> 2-3 薪水解密
        </h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 bg-[#FDF6E3] px-4 py-2 rounded-full border-2 border-[#D4A373] shadow-inner">
            <span className="text-xl">⏳</span>
            <span className="font-bold text-[#8B5A2B]">沙子誤差: {sandScore}</span>
          </div>
          <button 
            onClick={triggerEvent}
            disabled={revealed}
            className="bg-[#D4A373] hover:bg-[#C28E5E] text-white px-4 py-2 rounded-full font-bold shadow-sm transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4" />
            市場事件
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col md:flex-row p-6 gap-6 relative">
        
        {/* Left: Job Info */}
        <div className="w-full md:w-1/4 flex flex-col items-center justify-center bg-white/60 rounded-2xl border-2 border-[#E6C280] p-6 shadow-sm relative overflow-hidden">
          <div className="absolute top-2 left-2 bg-[#E6C280]/50 text-[#8B5A2B] px-3 py-1 rounded-full text-xs font-bold">
            職業 {currentJobIndex + 1} / {JOBS.length}
          </div>
          <div className="text-8xl mb-4 drop-shadow-md mt-4">{currentJob.icon}</div>
          <h3 className="text-3xl font-black text-[#8B5A2B] mb-2">{currentJob.name}</h3>
          
          {activeEvent && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-4 bg-red-100 border-2 border-red-300 rounded-xl p-3 text-center w-full"
            >
              <activeEvent.icon className="w-6 h-6 text-red-500 mx-auto mb-1" />
              <div className="font-bold text-red-700 text-sm">{activeEvent.name}</div>
              <div className="text-xs text-red-600 mt-1">{activeEvent.desc}</div>
            </motion.div>
          )}
        </div>

        {/* Middle: Radar Chart */}
        <div className="flex-1 flex flex-col items-center justify-center bg-white/60 rounded-2xl border-2 border-[#E6C280] p-6 shadow-sm relative">
          <svg width="300" height="300" className="overflow-visible">
            {/* Grid */}
            {[1, 2, 3, 4, 5].map(level => (
              <polygon 
                key={level}
                points={[0, 1, 2].map(i => {
                  const p = getPoint(i, level);
                  return `${p.x},${p.y}`;
                }).join(' ')}
                fill="none"
                stroke="#E6C280"
                strokeWidth="1"
                strokeDasharray={level === 5 ? "none" : "4,4"}
              />
            ))}
            
            {/* Axes */}
            {[0, 1, 2].map(i => {
              const p = getPoint(i, 5);
              return (
                <g key={i}>
                  <line x1="150" y1="150" x2={p.x} y2={p.y} stroke="#D4A373" strokeWidth="2" />
                  <text 
                    x={150 + 130 * Math.cos(-Math.PI / 2 + (i * 2 * Math.PI) / 3)} 
                    y={150 + 130 * Math.sin(-Math.PI / 2 + (i * 2 * Math.PI) / 3)}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    className="font-bold fill-[#8B5A2B] text-sm"
                  >
                    {DIMENSIONS[i]}
                  </text>
                  
                  {/* Clickable areas on axis */}
                  {[1, 2, 3, 4, 5].map(level => {
                    const cp = getPoint(i, level);
                    return (
                      <circle 
                        key={level}
                        cx={cp.x} cy={cp.y} r="14" 
                        fill="transparent" 
                        className={revealed ? "" : "cursor-pointer hover:fill-[#D4A373]/30 transition-colors"}
                        onClick={() => {
                          if (!revealed) {
                            const newScores = [...predictedScores];
                            newScores[i] = level;
                            setPredictedScores(newScores);
                          }
                        }}
                      />
                    );
                  })}
                </g>
              );
            })}

            {/* Actual Polygon (Revealed) */}
            {revealed && (
              <motion.polygon 
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                points={actualPoints}
                fill="rgba(52, 211, 153, 0.3)"
                stroke="#10B981"
                strokeWidth="3"
                style={{ transformOrigin: '150px 150px' }}
              />
            )}

            {/* Predicted Polygon */}
            <polygon 
              points={predictedPoints}
              fill="rgba(212, 163, 115, 0.5)"
              stroke="#8B5A2B"
              strokeWidth="3"
              className="transition-all duration-300"
            />

            {/* Predicted Points */}
            {[0, 1, 2].map(i => {
              const p = getPoint(i, predictedScores[i]);
              return <circle key={i} cx={p.x} cy={p.y} r="6" fill="#8B5A2B" className="transition-all duration-300" />;
            })}
            
            {/* Actual Points */}
            {revealed && [0, 1, 2].map(i => {
              const p = getPoint(i, actualScores[i]);
              const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 3;
              const tx = p.x + 20 * Math.cos(angle);
              const ty = p.y + 20 * Math.sin(angle);
              return (
                <g key={`act-${i}`}>
                  <circle cx={p.x} cy={p.y} r="6" fill="#10B981" />
                  <text x={tx} y={ty} fill="#10B981" fontSize="16" fontWeight="bold" textAnchor="middle" dominantBaseline="middle">
                    {actualScores[i]}
                  </text>
                </g>
              );
            })}
          </svg>
          
          <div className="mt-8 flex gap-4 w-full px-8">
            {DIMENSIONS.map((dim, i) => (
              <div key={i} className="flex-1 flex flex-col items-center">
                <span className="text-xs font-bold text-[#8B5A2B] mb-1">{dim}</span>
                <input 
                  type="range" 
                  min="1" max="5" 
                  value={predictedScores[i]}
                  onChange={(e) => {
                    if (!revealed) {
                      const newScores = [...predictedScores];
                      newScores[i] = parseInt(e.target.value);
                      setPredictedScores(newScores);
                    }
                  }}
                  disabled={revealed}
                  className="w-full accent-[#8B5A2B]"
                />
                <div className="flex flex-col items-center mt-1">
                  <span className="text-sm font-bold text-[#D4A373]">預測: {predictedScores[i]}</span>
                  {revealed && (
                    <span className="text-sm font-bold text-emerald-600">實際: {actualScores[i]}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Score & Actions */}
        <div className="w-full md:w-1/4 flex flex-col items-center justify-center bg-white/60 rounded-2xl border-2 border-[#E6C280] p-6 shadow-sm">
          <div className="text-center mb-6 w-full">
            <div className="text-sm font-bold text-[#D4A373] mb-1">預測 S 分數</div>
            <div className="text-6xl font-black text-[#8B5A2B]">{predictedS}</div>
          </div>
          
          {revealed && (
            <motion.div 
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="text-center mb-6 w-full bg-emerald-50 rounded-xl p-4 border border-emerald-200 shadow-inner"
            >
              <div className="text-sm font-bold text-emerald-600 mb-1">實際 S 分數</div>
              <div className="text-5xl font-black text-emerald-500 mb-3">{actualS}</div>
              
              <div className="flex justify-center gap-2 text-xs font-bold text-emerald-700 mb-3 bg-white/60 py-1.5 rounded-lg">
                <span>專業:{actualScores[0]}</span>
                <span>辛苦:{actualScores[1]}</span>
                <span>需求:{actualScores[2]}</span>
              </div>

              <div className="text-sm font-bold text-red-500 bg-red-50 py-1.5 rounded-lg border border-red-100">
                獲得沙子 (誤差): {Math.abs(predictedS - actualS)}
              </div>
            </motion.div>
          )}

          <div className="mt-auto w-full flex flex-col gap-3">
            {!revealed ? (
              <button 
                onClick={handleReveal}
                className="w-full py-4 bg-[#8B5A2B] hover:bg-[#704822] text-white font-bold rounded-xl text-lg shadow-md transition-colors"
              >
                揭曉答案
              </button>
            ) : (
              <>
                <button 
                  onClick={() => setTrueValueRevealed(true)}
                  disabled={trueValueRevealed}
                  className="w-full py-3 bg-pink-500 hover:bg-pink-600 text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Heart className="w-5 h-5" />
                  揭曉真實價值
                </button>
                <div className="flex gap-2 w-full">
                  <button 
                    onClick={handlePrev}
                    disabled={currentJobIndex === 0}
                    className="flex-1 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl shadow-md transition-colors disabled:opacity-50"
                  >
                    上一題
                  </button>
                  <button 
                    onClick={handleNext}
                    className="flex-1 py-3 bg-[#D4A373] hover:bg-[#C28E5E] text-white font-bold rounded-xl shadow-md transition-colors"
                  >
                    {currentJobIndex < JOBS.length - 1 ? '下一題' : '完成挑戰'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Sand Animation Overlay */}
      <AnimatePresence>
        {showSandAnim && (
          <div className="absolute inset-0 pointer-events-none z-50 overflow-hidden">
            {sandParticles.map(id => (
              <motion.div
                key={id}
                initial={{ top: '20%', left: '80%', opacity: 1, scale: Math.random() * 0.8 + 0.5 }}
                animate={{ 
                  top: '100%', 
                  left: `${70 + (Math.random() * 20 - 10)}%`,
                  opacity: 0 
                }}
                transition={{ duration: 1.2, delay: Math.random() * 0.3, ease: "easeIn" }}
                className="absolute w-3 h-3 bg-[#C28E5E] rounded-full shadow-sm"
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Heart Transformation Overlay */}
      <AnimatePresence>
        {trueValueRevealed && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-pink-50/95 z-40 flex flex-col items-center justify-center p-8 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.8, type: "spring", bounce: 0.5 }}
              className="relative"
            >
              <Heart className="w-64 h-64 text-pink-500 fill-pink-500 drop-shadow-[0_0_30px_rgba(236,72,153,0.5)]" />
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl font-black text-white drop-shadow-md">5</span>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="mt-12 bg-white p-6 rounded-3xl shadow-xl border-4 border-pink-200 flex items-center gap-6 max-w-2xl"
            >
              <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center text-5xl shrink-0 border-4 border-blue-200">
                🐶
              </div>
              <div>
                <h4 className="text-xl font-black text-blue-800 mb-2">博士狗說：</h4>
                <p className="text-2xl font-bold text-pink-600 leading-relaxed">
                  「薪水是價格，尊重是價值！<br/>每一個正當的職業，真實價值都是滿分 5 顆星喔！」
                </p>
              </div>
            </motion.div>
            
            <motion.button
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              onClick={() => setTrueValueRevealed(false)}
              className="mt-8 px-8 py-3 bg-pink-500 text-white font-bold rounded-full shadow-md hover:bg-pink-600 transition-colors"
            >
              我明白了
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
