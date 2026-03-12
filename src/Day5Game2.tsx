import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Heart, Coins, Timer } from 'lucide-react';
import confetti from 'canvas-confetti';

// --- Game Engine Types ---
type Player = { x: number; y: number; coins: number };
type Coin = { id: number; x: number; y: number; speed: number };
type Needer = { id: number; x: number; y: number; type: string; side: 'left' | 'right'; life: number };
type Projectile = { id: number; x: number; y: number; tx: number; ty: number; speed: number; targetId: number };
type Particle = { id: number; x: number; y: number; vx: number; vy: number; life: number; maxLife: number; text: string; color: string; size: number };

const NEEDER_TYPES = ['🐶', '🎒', '🌳'];
const GAME_DURATION = 60; // seconds
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;

const KuMeiJiIcon = ({ size = 60, className = "" }: { size?: number, className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 100 100" className={className} xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="35" cy="85" rx="10" ry="8" fill="#d97706" />
    <ellipse cx="65" cy="85" rx="10" ry="8" fill="#d97706" />
    <circle cx="50" cy="55" r="35" fill="#e2e8f0" />
    <ellipse cx="25" cy="60" rx="8" ry="5" fill="#f472b6" />
    <ellipse cx="75" cy="60" rx="8" ry="5" fill="#f472b6" />
    <ellipse cx="38" cy="48" rx="4" ry="7" fill="#1e293b" />
    <ellipse cx="62" cy="48" rx="4" ry="7" fill="#1e293b" />
    <rect x="38" y="58" width="24" height="12" rx="6" fill="#eab308" />
    <rect x="25" y="18" width="50" height="8" rx="4" fill="#0f172a" />
    <rect x="35" y="0" width="30" height="22" rx="4" fill="#0f172a" />
  </svg>
);

const drawKuMeiJi = (ctx: CanvasRenderingContext2D, x: number, y: number, size: number) => {
  const scale = size / 100;
  ctx.save();
  ctx.translate(x - 50 * scale, y - 50 * scale);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#d97706';
  ctx.beginPath(); ctx.ellipse(35, 85, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(65, 85, 10, 8, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.beginPath(); ctx.arc(50, 55, 35, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#f472b6';
  ctx.beginPath(); ctx.ellipse(25, 60, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(75, 60, 8, 5, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.ellipse(38, 48, 4, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(62, 48, 4, 7, 0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#eab308';
  ctx.beginPath(); ctx.roundRect(38, 58, 24, 12, 6); ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.roundRect(25, 18, 50, 8, 4); ctx.fill();

  ctx.beginPath(); ctx.roundRect(35, 0, 30, 22, 4); ctx.fill();

  ctx.restore();
};

export default function Day5Game2({ onBack }: { onBack: () => void }) {
  const [gameState, setGameState] = useState<'start' | 'playing' | 'ended'>('start');
  const [finalScore, setFinalScore] = useState(0);
  
  // React state for HUD (updated periodically to avoid canvas stutter)
  const [hudTime, setHudTime] = useState(GAME_DURATION);
  const [hudScore, setHudScore] = useState(0);
  const [hudCoins, setHudCoins] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  
  // Mutable game state to avoid React re-renders during the game loop
  const engine = useRef({
    player: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 80, coins: 0 },
    keys: { left: false, right: false, space: false },
    coins: [] as Coin[],
    needers: [] as Needer[],
    projectiles: [] as Projectile[],
    particles: [] as Particle[],
    score: 0,
    timeLeft: GAME_DURATION,
    lastTime: 0,
    entityIdCounter: 0,
    isSharing: false
  });

  // --- Game Loop Logic ---
  const update = (dt: number) => {
    const state = engine.current;
    
    // 1. Player Movement
    const baseSpeed = 400; // px per second
    const baseSize = 60;
    // Penalty: -10% speed per coin, max 90% reduction (min speed 10%)
    const speedMultiplier = Math.max(0.1, 1 - state.player.coins * 0.1);
    const currentSpeed = baseSpeed * speedMultiplier;
    
    if (state.keys.left) state.player.x -= currentSpeed * dt;
    if (state.keys.right) state.player.x += currentSpeed * dt;
    
    // Clamp player to screen
    const currentSize = baseSize * (1 + state.player.coins * 0.05);
    const halfSize = currentSize / 2;
    if (state.player.x < halfSize) state.player.x = halfSize;
    if (state.player.x > CANVAS_WIDTH - halfSize) state.player.x = CANVAS_WIDTH - halfSize;

    // 2. Spawn Coins
    if (Math.random() < 0.03) {
      state.coins.push({
        id: state.entityIdCounter++,
        x: Math.random() * (CANVAS_WIDTH - 100) + 50,
        y: -50,
        speed: 150 + Math.random() * 100
      });
    }

    // 3. Update Coins & Collision
    for (let i = state.coins.length - 1; i >= 0; i--) {
      const c = state.coins[i];
      c.y += c.speed * dt;
      
      // Collision with player
      const dx = c.x - state.player.x;
      const dy = c.y - state.player.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < halfSize + 20) {
        state.player.coins++;
        state.coins.splice(i, 1);
        
        // Spawn small particle
        state.particles.push({
          id: state.entityIdCounter++,
          x: state.player.x, y: state.player.y - halfSize,
          vx: (Math.random() - 0.5) * 100, vy: -150,
          life: 0, maxLife: 0.5, text: '重...', color: '#94a3b8', size: 16
        });
      } else if (c.y > CANVAS_HEIGHT + 50) {
        state.coins.splice(i, 1);
      }
    }

    // 4. Spawn Needers
    if (state.needers.length < 2 && Math.random() < 0.01) {
      const side = Math.random() > 0.5 ? 'left' : 'right';
      state.needers.push({
        id: state.entityIdCounter++,
        x: side === 'left' ? 60 : CANVAS_WIDTH - 60,
        y: Math.random() * 200 + 150,
        type: NEEDER_TYPES[Math.floor(Math.random() * NEEDER_TYPES.length)],
        side,
        life: 5 // stays for 5 seconds
      });
    }

    // 5. Update Needers
    for (let i = state.needers.length - 1; i >= 0; i--) {
      const n = state.needers[i];
      n.life -= dt;
      if (n.life <= 0) {
        state.needers.splice(i, 1);
      }
    }

    // 6. Handle Sharing (Shooting)
    if (state.keys.space || state.isSharing) {
      if (state.player.coins > 0 && state.needers.length > 0) {
        // Shoot all coins
        for (let i = 0; i < state.player.coins; i++) {
          const target = state.needers[i % state.needers.length];
          state.projectiles.push({
            id: state.entityIdCounter++,
            x: state.player.x,
            y: state.player.y,
            tx: target.x,
            ty: target.y,
            speed: 600 + Math.random() * 200,
            targetId: target.id
          });
        }
        state.player.coins = 0;
      }
      state.keys.space = false;
      state.isSharing = false;
    }

    // 7. Update Projectiles
    for (let i = state.projectiles.length - 1; i >= 0; i--) {
      const p = state.projectiles[i];
      const dx = p.tx - p.x;
      const dy = p.ty - p.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      
      if (dist < 20) {
        // Hit!
        state.score += 100;
        state.projectiles.splice(i, 1);
        
        // Spawn Heart Particles
        for(let j=0; j<5; j++) {
          state.particles.push({
            id: state.entityIdCounter++,
            x: p.tx, y: p.ty,
            vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.5) * 300,
            life: 0, maxLife: 1, text: '❤️', color: '#ef4444', size: 24
          });
        }
        // Score text
        state.particles.push({
          id: state.entityIdCounter++,
          x: p.tx, y: p.ty - 30,
          vx: 0, vy: -100,
          life: 0, maxLife: 1.5, text: '+100', color: '#fbbf24', size: 32
        });

      } else {
        // Move
        p.x += (dx / dist) * p.speed * dt;
        p.y += (dy / dist) * p.speed * dt;
      }
    }

    // 8. Update Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.life += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.life >= p.maxLife) {
        state.particles.splice(i, 1);
      }
    }
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    const state = engine.current;
    
    // Clear
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // Draw Background (Sky gradient)
    const gradient = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    gradient.addColorStop(0, '#bae6fd'); // sky-200
    gradient.addColorStop(1, '#f0f9ff'); // sky-50
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Draw Ground
    ctx.fillStyle = '#bbf7d0'; // green-200
    ctx.fillRect(0, CANVAS_HEIGHT - 60, CANVAS_WIDTH, 60);

    // Draw Needers
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    state.needers.forEach(n => {
      // Draw aura
      ctx.beginPath();
      ctx.arc(n.x, n.y, 40, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${0.5 + Math.sin(Date.now() / 200) * 0.2})`;
      ctx.fill();
      
      ctx.font = '50px Arial';
      ctx.fillText(n.type, n.x, n.y);
      
      // Help text
      ctx.font = 'bold 16px Arial';
      ctx.fillStyle = '#ef4444';
      ctx.fillText('救救我!', n.x, n.y - 40);
    });

    // Draw Coins
    ctx.font = '30px Arial';
    state.coins.forEach(c => {
      ctx.fillText('💰', c.x, c.y);
    });

    // Draw Projectiles
    ctx.font = '24px Arial';
    state.projectiles.forEach(p => {
      ctx.fillText('🪙', p.x, p.y);
    });

    // Draw Particles
    state.particles.forEach(p => {
      ctx.globalAlpha = 1 - (p.life / p.maxLife);
      ctx.font = `bold ${p.size}px Arial`;
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
      ctx.globalAlpha = 1.0;
    });

    // Draw Player
    const baseSize = 60;
    const currentSize = baseSize * (1 + state.player.coins * 0.05);
    ctx.font = `${currentSize}px Arial`;
    
    // Sweat effect if burdened
    if (state.player.coins > 5) {
      drawKuMeiJi(ctx, state.player.x, state.player.y + Math.sin(Date.now() / 100) * 5, currentSize);
      ctx.font = '24px Arial';
      ctx.fillText('💦', state.player.x + currentSize/3, state.player.y - currentSize/3);
    } else {
      drawKuMeiJi(ctx, state.player.x, state.player.y, currentSize);
    }
  };

  const loop = (time: number) => {
    if (gameState !== 'playing') return;
    
    const state = engine.current;
    if (!state.lastTime) state.lastTime = time;
    const dt = (time - state.lastTime) / 1000;
    state.lastTime = time;

    update(dt);
    
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      if (ctx) draw(ctx);
    }

    // Sync HUD state periodically (every ~100ms) to avoid React overload
    if (Math.floor(time / 100) % 2 === 0) {
      setHudScore(state.score);
      setHudCoins(state.player.coins);
    }

    requestRef.current = requestAnimationFrame(loop);
  };

  // --- Game Lifecycle ---
  useEffect(() => {
    if (gameState === 'playing') {
      engine.current.lastTime = performance.now();
      requestRef.current = requestAnimationFrame(loop);
      
      // Timer Interval
      const timer = setInterval(() => {
        engine.current.timeLeft -= 1;
        setHudTime(engine.current.timeLeft);
        
        if (engine.current.timeLeft <= 0) {
          endGame();
        }
      }, 1000);

      return () => {
        if (requestRef.current) cancelAnimationFrame(requestRef.current);
        clearInterval(timer);
      };
    }
  }, [gameState]);

  // --- Input Handling ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft') engine.current.keys.left = true;
      if (e.code === 'ArrowRight') engine.current.keys.right = true;
      if (e.code === 'Space') engine.current.keys.space = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft') engine.current.keys.left = false;
      if (e.code === 'ArrowRight') engine.current.keys.right = false;
      if (e.code === 'Space') engine.current.keys.space = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  const startGame = () => {
    engine.current = {
      player: { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 80, coins: 0 },
      keys: { left: false, right: false, space: false },
      coins: [],
      needers: [],
      projectiles: [],
      particles: [],
      score: 0,
      timeLeft: GAME_DURATION,
      lastTime: 0,
      entityIdCounter: 0,
      isSharing: false
    };
    setHudTime(GAME_DURATION);
    setHudScore(0);
    setHudCoins(0);
    setGameState('playing');
  };

  const endGame = () => {
    setGameState('ended');
    setFinalScore(engine.current.score);
    confetti({ particleCount: 150, spread: 100, origin: { y: 0.5 } });
  };

  // --- Touch Controls ---
  const handleTouchStart = (dir: 'left' | 'right' | 'share') => {
    if (dir === 'left') engine.current.keys.left = true;
    if (dir === 'right') engine.current.keys.right = true;
    if (dir === 'share') engine.current.isSharing = true;
  };
  const handleTouchEnd = (dir: 'left' | 'right' | 'share') => {
    if (dir === 'left') engine.current.keys.left = false;
    if (dir === 'right') engine.current.keys.right = false;
    if (dir === 'share') engine.current.isSharing = false;
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center font-sans relative overflow-hidden selection:bg-transparent">
      
      {/* Top Bar (Always visible during game) */}
      {gameState === 'playing' && (
        <div className="absolute top-0 left-0 w-full p-4 flex justify-between items-start z-10 max-w-4xl mx-auto right-0 pointer-events-none">
          <div className="bg-white/90 backdrop-blur-sm px-4 py-2 rounded-2xl shadow-lg border-2 border-slate-200 flex items-center gap-2">
            <Timer className={hudTime <= 10 ? 'text-rose-500 animate-pulse' : 'text-slate-500'} />
            <span className={`text-2xl font-black ${hudTime <= 10 ? 'text-rose-600' : 'text-slate-700'}`}>
              {hudTime}s
            </span>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <div className="bg-amber-100/90 backdrop-blur-sm px-6 py-2 rounded-2xl shadow-lg border-2 border-amber-300 flex items-center gap-2">
              <Heart className="text-rose-500 fill-rose-500" />
              <span className="text-2xl font-black text-amber-700">{hudScore}</span>
            </div>
            
            <div className={`px-4 py-1 rounded-xl shadow-md border-2 flex items-center gap-2 transition-colors ${
              hudCoins > 5 ? 'bg-rose-100 border-rose-300 text-rose-700' : 'bg-slate-100 border-slate-300 text-slate-600'
            }`}>
              <Coins size={16} />
              <span className="font-bold text-sm">身上金幣: {hudCoins}</span>
              {hudCoins > 5 && <span className="text-xs font-black animate-pulse">太重了！</span>}
            </div>
          </div>
        </div>
      )}

      {/* Game Canvas */}
      <div className="relative w-full max-w-4xl aspect-[4/3] md:aspect-video bg-black shadow-2xl md:rounded-3xl overflow-hidden border-4 border-slate-800">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="w-full h-full object-cover"
        />

        {/* Start Screen Modal */}
        <AnimatePresence>
          {gameState === 'start' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 z-20"
            >
              <div className="bg-white rounded-3xl p-8 max-w-md w-full text-center shadow-2xl border-4 border-sky-200">
                <button onClick={onBack} className="absolute top-4 left-4 text-slate-400 hover:text-slate-600">
                  <ArrowLeft size={24} />
                </button>
                <div className="flex justify-center items-center gap-2 mb-4">
                  <KuMeiJiIcon size={64} />
                  <span className="text-6xl">💰</span>
                </div>
                <h1 className="text-3xl font-black text-slate-800 mb-2">酷美雞的財富重量</h1>
                <p className="text-slate-600 font-bold mb-6">
                  接住天上掉下來的金幣！<br/>
                  <span className="text-rose-500">但是小心，金幣越多身體越重、走得越慢！</span>
                </p>
                <div className="bg-sky-50 rounded-2xl p-4 mb-6 text-left text-sm font-bold text-sky-800 space-y-2 border-2 border-sky-100">
                  <p>🎮 玩法：</p>
                  <p>1. 左右移動接金幣</p>
                  <p>2. 看到旁邊有人求救時，按下 <span className="bg-white px-2 py-1 rounded shadow-sm border">空白鍵</span> 或 <span className="text-rose-500">❤️分享</span></p>
                  <p>3. 把金幣分享出去，換取快樂愛心分數！</p>
                </div>
                <button 
                  onClick={startGame}
                  className="w-full bg-sky-500 hover:bg-sky-400 text-white font-black text-2xl py-4 rounded-2xl transition-all shadow-lg active:scale-95"
                >
                  開始挑戰
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* End Screen Modal */}
        <AnimatePresence>
          {gameState === 'ended' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-4 z-20"
            >
              <motion.div 
                initial={{ scale: 0.8, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white rounded-3xl p-8 max-w-lg w-full text-center shadow-2xl border-8 border-amber-400"
              >
                <div className="text-6xl mb-4">✨💖✨</div>
                <h2 className="text-3xl font-black text-slate-800 mb-2">時間到！</h2>
                
                <div className="bg-amber-50 rounded-2xl p-6 mb-6 border-2 border-amber-200">
                  <p className="text-slate-500 font-bold mb-2">你總共收集了</p>
                  <div className="text-5xl font-black text-rose-500 flex items-center justify-center gap-2">
                    <Heart className="fill-rose-500" size={40} />
                    {finalScore}
                  </div>
                  <p className="text-slate-500 font-bold mt-2">快樂愛心分數</p>
                </div>

                <div className="bg-slate-50 rounded-2xl p-4 mb-8 border-2 border-slate-100">
                  <p className="text-xl font-black text-amber-600">
                    「真正的富裕，是擁有一顆樂於分享的心！」
                  </p>
                </div>

                <div className="flex gap-4">
                  <button 
                    onClick={onBack}
                    className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black text-xl py-4 rounded-2xl transition-all shadow-md active:scale-95"
                  >
                    回地圖
                  </button>
                  <button 
                    onClick={startGame}
                    className="flex-1 bg-amber-500 hover:bg-amber-400 text-white font-black text-xl py-4 rounded-2xl transition-all shadow-md active:scale-95"
                  >
                    再玩一次
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile Touch Controls (Visible only during play) */}
      {gameState === 'playing' && (
        <div className="w-full max-w-4xl p-4 flex justify-between items-center gap-4 mt-4 select-none">
          <div className="flex gap-2">
            <button 
              onPointerDown={() => handleTouchStart('left')}
              onPointerUp={() => handleTouchEnd('left')}
              onPointerLeave={() => handleTouchEnd('left')}
              className="w-20 h-20 bg-slate-700/50 backdrop-blur-md rounded-full flex items-center justify-center text-white shadow-lg border-2 border-slate-600 active:bg-slate-600"
            >
              <ArrowLeft size={32} />
            </button>
            <button 
              onPointerDown={() => handleTouchStart('right')}
              onPointerUp={() => handleTouchEnd('right')}
              onPointerLeave={() => handleTouchEnd('right')}
              className="w-20 h-20 bg-slate-700/50 backdrop-blur-md rounded-full flex items-center justify-center text-white shadow-lg border-2 border-slate-600 active:bg-slate-600"
            >
              <ArrowLeft size={32} className="rotate-180" />
            </button>
          </div>
          
          <button 
            onPointerDown={() => handleTouchStart('share')}
            onPointerUp={() => handleTouchEnd('share')}
            onPointerLeave={() => handleTouchEnd('share')}
            className={`h-20 px-8 rounded-full flex items-center justify-center font-black text-xl shadow-lg border-4 transition-colors ${
              hudCoins > 0 
                ? 'bg-rose-500 border-rose-400 text-white active:bg-rose-600 animate-pulse' 
                : 'bg-slate-700/50 border-slate-600 text-slate-400'
            }`}
          >
            <Heart className={hudCoins > 0 ? 'fill-white mr-2' : 'mr-2'} />
            分享
          </button>
        </div>
      )}
    </div>
  );
}
