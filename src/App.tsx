import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Map, BookOpen, Star, X, Play, Trophy, TreePine, Coins, Wallet, PiggyBank, TrendingUp, Gem, Presentation, Gamepad2, ArrowLeft, ChevronLeft, ChevronRight, Flag, Landmark, Waves, Palmtree, ExternalLink } from 'lucide-react';
import Day1Game from './Day1Game';
import Day1Game2 from './Day1Game2';
import Day2Game1 from './Day2Game1';
import Day2Game3 from './Day2Game3';
import Day3Game1 from './Day3Game1';
import Day3Game4 from './Day3Game4';
import Day4Game2 from './Day4Game2';
import Day5Game1 from './Day5Game1';
import Day5Game2 from './Day5Game2';

// 課程關卡資料
const courses = [
  { 
    id: 1, 
    day: 'Day 1',
    title: '小雞幣十字路口', 
    desc: '認識錢與組隊。', 
    x: 15, 
    y: 75,
    color: 'bg-amber-500',
    icon: Flag,
    ppts: [
      { id: 0, title: '1-2貨幣小博士', embedUrl: 'https://docs.google.com/presentation/d/1NOS2_K3NMX59jMpch07YTN-C51ZpRxfR/embed?start=false&loop=false&delayms=3000' },
      { id: 1, title: '1-3錢幣探險隊', embedUrl: 'https://docs.google.com/presentation/d/15XtYEJIc1a5aY55Gd6DoF19t9ub7HwOy/embed?start=false&loop=false&delayms=3000' },
      { id: 2, title: '1-4各國貨幣', embedUrl: 'https://docs.google.com/presentation/d/1UeFpQYXOrcvB2QzVSXJ0qQjrwN53EFmr/embed?start=false&loop=false&delayms=3000' },
    ],
    games: [
      { id: 0, title: '1-2以物易物', component: 'Day1Game' },
      { id: 1, title: '1-3錢幣探險隊', component: 'Day1Game2' }
    ]
  },
  { 
    id: 2, 
    day: 'Day 2',
    title: '努力叢林', 
    desc: '工作賺錢，遇見猴子爺爺。', 
    x: 45, 
    y: 65,
    color: 'bg-emerald-500',
    icon: TreePine,
    ppts: [
      { id: 0, title: '2-1大交換挑戰', embedUrl: 'https://docs.google.com/presentation/d/1sbf3Tab9o-yzcZqJt8KjZlhjmbt4vH0A/embed?start=false&loop=false&delayms=3000' },
      { id: 1, title: '2-2偵探估價王', embedUrl: 'https://docs.google.com/presentation/d/1rTZAOUTnYqSLMziNQ4hdwy2p6U4ox8pN/embed?start=false&loop=false&delayms=3000' },
    ],
    games: [
      { id: 0, title: '2-1大交換挑戰', component: 'Day2Game1' },
      { id: 1, title: '2-3薪水解密', component: 'Day2Game3' }
    ]
  },
  { 
    id: 3, 
    day: 'Day 3',
    title: '金錢島嶼-聰明用錢', 
    desc: '第一桶金。', 
    x: 30, 
    y: 40,
    color: 'bg-blue-500',
    icon: Landmark,
    ppts: [
      { id: 0, title: '3-1想要與需要', embedUrl: 'https://docs.google.com/presentation/d/1k02lDU-3M0cfrf7PH0NDiZ820PT2tC8D/embed?start=false&loop=false&delayms=3000' },
      { id: 1, title: '3-2超級比價爭霸賽', embedUrl: 'https://docs.google.com/presentation/d/1RhqZKUtePxNnUQJC0KfZYB42CvTsYRQN/embed?start=false&loop=false&delayms=3000' },
      { id: 2, title: '3-3夢想存錢筒', embedUrl: 'https://docs.google.com/presentation/d/1m1PGg2HcgPnBG34-34YHD7hq2kBw1X_O/embed?start=false&loop=false&delayms=3000' },
    ],
    games: [
      { id: 0, title: '3-1想要與需要', component: 'Day3Game1' },
      { id: 1, title: '3-4十枚代幣的挑戰', component: 'Day3Game4' }
    ]
  },
  { 
    id: 4, 
    day: 'Day 4',
    title: '時間之河與濃霧', 
    desc: '學會用保險盾牌擋風險。', 
    x: 65, 
    y: 35,
    color: 'bg-purple-500',
    icon: Waves,
    ppts: [
      { id: 0, title: '4-2蘋果樹小農', embedUrl: 'https://docs.google.com/presentation/d/1GIYk2IQQ0YvRLGwwekKQfvyoL50n9czT/embed?start=false&loop=false&delayms=3000' },
    ],
    games: [
      { id: 0, title: '4-2蘋果樹小農', component: 'Day4Game2' }
    ]
  },
  { 
    id: 5, 
    day: 'Day 5',
    title: '夢想島', 
    desc: '錢與品格', 
    x: 80, 
    y: 15,
    color: 'bg-rose-500',
    icon: Palmtree,
    ppts: [
      { id: 0, title: 'Day 5 課前導讀', embedUrl: '' },
      { id: 1, title: '核心觀念講解', embedUrl: '' },
      { id: 2, title: '案例分析與討論', embedUrl: '' },
    ],
    games: [
      { id: 0, title: '5-1錢與品格', component: 'Day5Game1' },
      { id: 1, title: '5-2酷美雞的財富重量', component: 'Day5Game2' }
    ]
  },
];

// 酷美雞 CSS 元件 (根據您的描述繪製的純 CSS 版本)
const KuMeiChicken = () => (
  <div className="relative w-16 h-16 bg-white rounded-full shadow-[0_4px_15px_rgba(0,0,0,0.2)] border-2 border-gray-100 flex flex-col items-center justify-center z-20">
    {/* 黑色小禮帽 */}
    <div className="absolute -top-5 w-7 h-6 bg-zinc-900 rounded-t-md">
       <div className="absolute bottom-0 -left-2 w-11 h-1.5 bg-zinc-900 rounded-full"></div>
    </div>
    {/* 眼睛 */}
    <div className="flex gap-3 mt-2">
      <div className="w-1.5 h-2.5 bg-zinc-800 rounded-full"></div>
      <div className="w-1.5 h-2.5 bg-zinc-800 rounded-full"></div>
    </div>
    {/* 粉紅臉頰 */}
    <div className="absolute top-8 flex gap-7">
      <div className="w-3.5 h-2 bg-pink-400 rounded-full opacity-80"></div>
      <div className="w-3.5 h-2 bg-pink-400 rounded-full opacity-80"></div>
    </div>
    {/* 黃色嘴巴 */}
    <div className="w-5 h-2.5 bg-yellow-400 rounded-full mt-1"></div>
    {/* 黃色腳丫 */}
    <div className="absolute -bottom-2 flex gap-3 z-[-1]">
      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
    </div>
  </div>
);

export default function App() {
  const [activeCourse, setActiveCourse] = useState<number | null>(null);
  const [currentIslandId, setCurrentIslandId] = useState(1);
  const [viewState, setViewState] = useState<'map' | 'ppt' | 'game'>('map');
  const [activePptIndex, setActivePptIndex] = useState(0);
  const [activeGameIndex, setActiveGameIndex] = useState(0);

  const handleNodeClick = (course: typeof courses[0]) => {
    setCurrentIslandId(course.id);
    setActiveCourse(course.id);
    setActivePptIndex(0); // 重置 PPT 索引
    setActiveGameIndex(0); // 重置 Game 索引
  };

  const selectedCourseData = courses.find(c => c.id === activeCourse);

  if (viewState === 'ppt' && selectedCourseData) {
    const pptList = selectedCourseData.ppts;
    const activePpt = pptList.find(p => p.id === activePptIndex) || pptList[0];

    return (
      <div className="min-h-screen bg-green-950 text-white flex flex-col font-sans selection:bg-emerald-500/30">
        <header className="p-4 flex items-center gap-4 bg-green-900/80 border-b border-green-500/30 shadow-md">
          <button onClick={() => setViewState('map')} className="p-2 bg-green-800 hover:bg-green-700 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-green-100" />
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${selectedCourseData.color} rounded-lg flex items-center justify-center shadow-lg`}>
              <selectedCourseData.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-yellow-400">{selectedCourseData.day} - {selectedCourseData.title}</h1>
              <p className="text-green-200 text-sm">故事繪本區</p>
            </div>
          </div>
        </header>
        <main className="flex-1 flex gap-6 p-6 relative overflow-hidden">
          {/* 背景裝飾 */}
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #4ade80 0%, transparent 70%)' }}></div>
          
          {/* 左側：PPT 列表 */}
          <div className="w-80 flex flex-col gap-4 z-10 overflow-y-auto pr-2 pb-4 relative">
            <h2 className="text-xl font-bold text-yellow-300 mb-2 flex items-center gap-2 drop-shadow-md">
              <BookOpen className="w-6 h-6" />
              簡報列表
            </h2>
            {pptList.map((ppt) => (
              <button
                key={ppt.id}
                onClick={() => setActivePptIndex(ppt.id)}
                className={`w-full p-4 rounded-2xl text-left transition-all duration-300 flex items-center gap-4 group ${
                  activePptIndex === ppt.id 
                    ? 'bg-yellow-500/20 border-2 border-yellow-400 shadow-[0_0_15px_rgba(250,204,21,0.3)]' 
                    : 'bg-green-900/60 border-2 border-green-500/30 hover:bg-green-800/80 hover:border-green-400/50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-black text-lg shadow-inner ${
                  activePptIndex === ppt.id ? 'bg-yellow-400 text-yellow-950' : 'bg-green-800 text-green-300 group-hover:bg-green-700'
                }`}>
                  {ppt.id + 1}
                </div>
                <div>
                  <div className={`font-bold text-lg tracking-wide ${activePptIndex === ppt.id ? 'text-yellow-200' : 'text-green-100'}`}>
                    {ppt.title}
                  </div>
                  <div className="text-sm text-green-300/70 mt-0.5">點擊觀看</div>
                </div>
              </button>
            ))}

            {/* 前往互動遊戲區按鈕 */}
            {selectedCourseData.games && selectedCourseData.games.length > 0 && (
              <div className="mt-auto pt-8">
                <button
                  onClick={() => setViewState('game')}
                  className="w-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-lg py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] hover:shadow-[0_0_30px_rgba(16,185,129,0.6)] active:scale-95 flex items-center justify-center gap-3 border-2 border-emerald-300/50"
                >
                  <Gamepad2 className="w-6 h-6" />
                  前往互動遊戲區
                </button>
              </div>
            )}
          </div>

          {/* 右側：PPT 播放區 */}
          <div className="flex-1 bg-green-900/60 backdrop-blur-md border-4 border-yellow-600/50 rounded-3xl shadow-[0_0_40px_rgba(202,138,4,0.3)] flex flex-col items-center justify-center relative z-10 overflow-hidden">
            {activePpt.embedUrl ? (
              <iframe 
                src={activePpt.embedUrl} 
                frameBorder="0" 
                width="100%" 
                height="100%" 
                allowFullScreen 
                title={activePpt.title}
                className="w-full h-full"
              ></iframe>
            ) : (
              <>
                <Presentation className="w-24 h-24 text-yellow-500/50 mb-4" />
                <h2 className="text-4xl font-extrabold text-yellow-200 mb-4 drop-shadow-lg">{activePpt.title}</h2>
                <p className="text-green-200 text-lg">未來這裡將嵌入您的 Google Slides 或 PDF</p>
                
                <div className="mt-8 px-6 py-3 bg-black/30 rounded-full border border-white/10 text-green-300 text-sm flex items-center gap-2">
                  <Star className="w-4 h-4 text-yellow-500" />
                  提示：您可以隨時從左側切換不同的簡報
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  if (viewState === 'game' && selectedCourseData) {
    const gameList = selectedCourseData.games || [];
    const activeGame = gameList.find(g => g.id === activeGameIndex) || gameList[0];

    return (
      <div className="min-h-screen bg-green-950 text-white flex flex-col font-sans selection:bg-emerald-500/30">
        <header className="p-4 flex items-center gap-4 bg-green-900/80 border-b border-green-500/30 shadow-md">
          <button onClick={() => setViewState('map')} className="p-2 bg-green-800 hover:bg-green-700 rounded-full transition-colors">
            <ArrowLeft className="w-6 h-6 text-green-100" />
          </button>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 ${selectedCourseData.color} rounded-lg flex items-center justify-center shadow-lg`}>
              <selectedCourseData.icon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-emerald-400">{selectedCourseData.day} - {selectedCourseData.title}</h1>
              <p className="text-green-200 text-sm">互動遊戲區</p>
            </div>
          </div>
        </header>
        <main className="flex-1 flex gap-6 p-6 relative overflow-hidden">
          {/* 背景裝飾 */}
          <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at center, #10b981 0%, transparent 70%)' }}></div>

          {/* 左側：遊戲列表 */}
          <div className="w-80 flex flex-col gap-4 z-10 overflow-y-auto pr-2 pb-32 relative">
            <h2 className="text-xl font-bold text-emerald-300 mb-2 flex items-center gap-2 drop-shadow-md">
              <Gamepad2 className="w-6 h-6" />
              遊戲列表
            </h2>
            {gameList.length > 0 ? gameList.map((game) => (
              <button
                key={game.id}
                onClick={() => setActiveGameIndex(game.id)}
                className={`w-full p-4 rounded-2xl text-left transition-all duration-300 flex items-center gap-4 group ${
                  activeGameIndex === game.id 
                    ? 'bg-emerald-500/20 border-2 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]' 
                    : 'bg-green-900/60 border-2 border-green-500/30 hover:bg-green-800/80 hover:border-green-400/50'
                }`}
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-black text-lg shadow-inner ${
                  activeGameIndex === game.id ? 'bg-emerald-400 text-emerald-950' : 'bg-green-800 text-green-300 group-hover:bg-green-700'
                }`}>
                  {game.id + 1}
                </div>
                <div>
                  <div className={`font-bold text-lg tracking-wide ${activeGameIndex === game.id ? 'text-emerald-200' : 'text-green-100'}`}>
                    {game.title}
                  </div>
                  <div className="text-sm text-green-300/70 mt-0.5">點擊遊玩</div>
                </div>
              </button>
            )) : (
              <div className="text-green-300/70 italic p-4 bg-green-900/40 rounded-xl border border-green-800/50">
                目前沒有可用的遊戲
              </div>
            )}
            
            {/* 酷美雞在旁邊加油 (移至側邊欄底部) */}
            <div className="mt-auto pt-8 flex flex-col items-center gap-2 pointer-events-none opacity-80 hover:opacity-100 transition-opacity">
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white text-zinc-800 px-4 py-2 rounded-2xl rounded-bl-none font-bold shadow-xl relative text-sm"
              >
                加油！發揮理財智慧！
                <div className="absolute -bottom-2 left-4 w-3 h-3 bg-white transform rotate-45"></div>
              </motion.div>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                className="scale-75 origin-top"
              >
                <KuMeiChicken />
              </motion.div>
            </div>

            {/* 前往故事繪本區按鈕 */}
            {selectedCourseData.ppts && selectedCourseData.ppts.length > 0 && (
              <div className="mt-4 pb-4">
                <button
                  onClick={() => setViewState('ppt')}
                  className="w-full bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-400 hover:to-amber-500 text-white font-black text-lg py-4 rounded-2xl transition-all shadow-[0_0_20px_rgba(250,204,21,0.4)] hover:shadow-[0_0_30px_rgba(250,204,21,0.6)] active:scale-95 flex items-center justify-center gap-3 border-2 border-yellow-300/50"
                >
                  <BookOpen className="w-6 h-6" />
                  前往故事繪本區
                </button>
              </div>
            )}
          </div>

          {/* 右側：遊戲播放區 */}
          <div className="flex-1 bg-green-900/60 backdrop-blur-md border-4 border-emerald-500/50 rounded-3xl shadow-[0_0_40px_rgba(16,185,129,0.3)] flex flex-col items-center justify-center relative z-10 overflow-hidden">
            {activeGame ? (
              <div className="w-full h-full overflow-y-auto p-4">
                {activeGame.component === 'Day1Game' && <Day1Game />}
                {activeGame.component === 'Day1Game2' && <Day1Game2 />}
                {activeGame.component === 'Day2Game1' && <Day2Game1 />}
                {activeGame.component === 'Day2Game3' && <Day2Game3 />}
                {activeGame.component === 'Day3Game1' && <Day3Game1 />}
                {activeGame.component === 'Day3Game4' && <Day3Game4 onBack={() => setViewState('map')} />}
                {activeGame.component === 'Day4Game2' && <Day4Game2 onBack={() => setViewState('map')} />}
                {activeGame.component === 'Day5Game1' && <Day5Game1 onBack={() => setViewState('map')} />}
                {activeGame.component === 'Day5Game2' && <Day5Game2 onBack={() => setViewState('map')} />}
                {/* 可以擴充其他遊戲元件 */}
              </div>
            ) : (
              <>
                <Gamepad2 className="w-24 h-24 text-emerald-500/50 mb-4" />
                <h2 className="text-3xl font-bold text-emerald-200 mb-2">遊戲挑戰區</h2>
                <p className="text-green-200">這裡將放置專屬的理財小遊戲</p>
              </>
            )}
          </div>
        </main>
      </div>
    );
  }

  const islandShapes = [
    "rounded-[40%_60%_70%_30%/40%_50%_60%_50%]",
    "rounded-[60%_40%_30%_70%/60%_30%_70%_40%]",
    "rounded-[50%_50%_60%_40%/40%_60%_50%_50%]",
    "rounded-[30%_70%_70%_30%/30%_30%_70%_70%]",
    "rounded-[70%_30%_50%_50%/50%_50%_30%_70%]"
  ];

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-cyan-950 font-sans selection:bg-cyan-500/30 flex flex-col">
      {/* 海洋背景 */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-blue-900 to-cyan-900" />
      <div className="absolute inset-0 z-0 opacity-30" style={{ backgroundImage: 'radial-gradient(circle at center, #ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
      <div className="absolute inset-0 z-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10 mix-blend-overlay" />

      {/* 頂部標題 */}
      <header className="relative z-10 p-6 flex flex-col items-center justify-center shrink-0 mt-4">
        {/* 教學資源按鈕 */}
        <a 
          href="https://drive.google.com/drive/folders/1bJ_atzgIk00TwtHtmnBWgEKzW4KCsV0Q?usp=drive_link"
          target="_blank"
          rel="noopener noreferrer"
          className="absolute top-0 right-4 md:top-4 md:right-8 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white px-4 py-2 rounded-full flex items-center gap-2 transition-all shadow-lg hover:shadow-xl hover:-translate-y-1 z-20"
        >
          <ExternalLink className="w-4 h-4" />
          <span className="font-bold text-sm">教學資源</span>
        </a>

        <div className="flex items-center gap-4 mb-2">
          <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-600 rounded-2xl flex items-center justify-center border-2 border-yellow-300 shadow-[0_0_15px_rgba(250,204,21,0.5)]">
            <Map className="w-7 h-7 text-white" />
          </div>
          <div>
            <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-yellow-400 to-yellow-600 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] tracking-wide" style={{ WebkitTextStroke: '1px rgba(20,83,45,0.8)' }}>
              魅奇學院
            </h1>
            <p className="text-cyan-100 text-lg font-bold tracking-wider drop-shadow-md mt-1 text-center">理財探索營</p>
          </div>
        </div>
      </header>

      {/* 島嶼區塊 */}
      <main className="relative z-10 flex-1 flex flex-col gap-8 md:gap-12 max-w-7xl mx-auto w-full justify-center pb-12 px-6">
        {/* 上排：3個島嶼 */}
        <div className="flex flex-col md:flex-row justify-center gap-8 md:gap-12 items-stretch">
          {courses.slice(0, 3).map((course, index) => (
            <button 
              key={course.id}
              onClick={() => handleNodeClick(course)}
              className="relative group w-full md:w-1/3 min-h-[250px] flex flex-col items-center justify-center transition-transform duration-500 hover:-translate-y-6 hover:scale-105"
            >
              {/* 島嶼基底 */}
              <div className={`absolute inset-0 bg-gradient-to-br from-emerald-400 to-green-600 shadow-[0_15px_0_#064e3b,0_25px_20px_rgba(0,0,0,0.4)] ${islandShapes[index]} transition-all duration-500 group-hover:shadow-[0_20px_0_#064e3b,0_35px_30px_rgba(0,0,0,0.5)] group-hover:from-emerald-300 group-hover:to-green-500`}>
                <div className={`absolute inset-4 bg-gradient-to-br from-green-300 to-emerald-500 opacity-50 ${islandShapes[(index + 1) % 5]}`}></div>
              </div>
              
              {/* 酷美雞 (當前選擇的島嶼) */}
              {currentIslandId === course.id && (
                <motion.div
                  layoutId="chicken"
                  className="absolute -top-12 left-1/2 transform -translate-x-1/2 z-20 pointer-events-none"
                  transition={{ type: "spring", stiffness: 60, damping: 15 }}
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  >
                    <KuMeiChicken />
                  </motion.div>
                </motion.div>
              )}

              {/* 內容 */}
              <div className="relative z-10 flex flex-col items-center p-6 text-center">
                <div className={`w-20 h-20 ${course.color} rounded-2xl flex items-center justify-center shadow-xl mb-4 transform group-hover:rotate-12 transition-transform duration-300 border-4 border-white/20`}>
                  <course.icon className="w-10 h-10 text-white" />
                </div>
                <div className="bg-black/40 backdrop-blur-sm px-4 py-1 rounded-full text-yellow-300 font-bold text-sm mb-3 border border-white/10 shadow-inner">
                  {course.day}
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white drop-shadow-md mb-3">{course.title.split('：')[1] || course.title}</h3>
                <p className="text-green-50 font-medium text-sm md:text-base drop-shadow-sm opacity-90 group-hover:opacity-100 transition-opacity line-clamp-2 max-w-[90%]">
                  {course.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
        
        {/* 下排：2個島嶼 */}
        <div className="flex flex-col md:flex-row justify-center gap-8 md:gap-16 items-stretch">
          {courses.slice(3, 5).map((course, index) => (
            <button 
              key={course.id}
              onClick={() => handleNodeClick(course)}
              className="relative group w-full md:w-[40%] min-h-[250px] flex flex-col items-center justify-center transition-transform duration-500 hover:-translate-y-6 hover:scale-105"
            >
              {/* 島嶼基底 */}
              <div className={`absolute inset-0 bg-gradient-to-br from-emerald-400 to-green-600 shadow-[0_15px_0_#064e3b,0_25px_20px_rgba(0,0,0,0.4)] ${islandShapes[index + 3]} transition-all duration-500 group-hover:shadow-[0_20px_0_#064e3b,0_35px_30px_rgba(0,0,0,0.5)] group-hover:from-emerald-300 group-hover:to-green-500`}>
                <div className={`absolute inset-4 bg-gradient-to-br from-green-300 to-emerald-500 opacity-50 ${islandShapes[(index + 4) % 5]}`}></div>
              </div>
              
              {/* 酷美雞 (當前選擇的島嶼) */}
              {currentIslandId === course.id && (
                <motion.div
                  layoutId="chicken"
                  className="absolute -top-12 left-1/2 transform -translate-x-1/2 z-20 pointer-events-none"
                  transition={{ type: "spring", stiffness: 60, damping: 15 }}
                >
                  <motion.div
                    animate={{ y: [0, -8, 0] }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                  >
                    <KuMeiChicken />
                  </motion.div>
                </motion.div>
              )}

              {/* 內容 */}
              <div className="relative z-10 flex flex-col items-center p-6 text-center">
                <div className={`w-20 h-20 ${course.color} rounded-2xl flex items-center justify-center shadow-xl mb-4 transform group-hover:rotate-12 transition-transform duration-300 border-4 border-white/20`}>
                  <course.icon className="w-10 h-10 text-white" />
                </div>
                <div className="bg-black/40 backdrop-blur-sm px-4 py-1 rounded-full text-yellow-300 font-bold text-sm mb-3 border border-white/10 shadow-inner">
                  {course.day}
                </div>
                <h3 className="text-2xl md:text-3xl font-black text-white drop-shadow-md mb-3">{course.title.split('：')[1] || course.title}</h3>
                <p className="text-green-50 font-medium text-sm md:text-base drop-shadow-sm opacity-90 group-hover:opacity-100 transition-opacity line-clamp-2 max-w-[90%]">
                  {course.desc}
                </p>
              </div>
            </button>
          ))}
        </div>
      </main>

      {/* 課程詳情彈出視窗 */}
      <AnimatePresence>
        {activeCourse && selectedCourseData && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            onClick={() => setActiveCourse(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative w-full max-w-lg bg-cyan-950 border-2 border-cyan-500/30 rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* 彈窗頂部裝飾 */}
              <div className={`h-32 ${selectedCourseData.color} relative overflow-hidden`}>
                <div className="absolute inset-0 bg-black/20 mix-blend-overlay"></div>
                <button 
                  onClick={() => setActiveCourse(null)}
                  className="absolute top-4 right-4 w-8 h-8 bg-black/20 hover:bg-black/40 rounded-full flex items-center justify-center text-white transition-colors z-10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* 彈窗內容 */}
              <div className="p-8 relative">
                {/* 浮動的圖標 */}
                <div className={`absolute -top-10 left-8 w-20 h-20 ${selectedCourseData.color} rounded-2xl rotate-3 border-4 border-zinc-900 flex items-center justify-center shadow-xl`}>
                  <BookOpen className="w-10 h-10 text-white" />
                </div>

                <div className="mt-12">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
                    <span className="text-cyan-400 font-medium tracking-wider text-sm">{selectedCourseData.day}</span>
                  </div>
                  <h2 className="text-3xl font-bold text-white mb-4">{selectedCourseData.title}</h2>
                  <p className="text-cyan-100/70 leading-relaxed mb-8">
                    {selectedCourseData.desc}
                  </p>

                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setViewState('ppt')}
                      className="w-full py-4 bg-amber-500/20 hover:bg-amber-500/40 border-2 border-amber-500/50 text-amber-100 rounded-2xl font-bold text-lg flex flex-col items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg group"
                    >
                      <div className="p-3 bg-amber-500/30 rounded-full group-hover:scale-110 transition-transform">
                        <Presentation className="w-8 h-8 text-amber-400" />
                      </div>
                      故事繪本 (PPT)
                    </button>
                    
                    <button 
                      onClick={() => setViewState('game')}
                      className="w-full py-4 bg-emerald-500/20 hover:bg-emerald-500/40 border-2 border-emerald-500/50 text-emerald-100 rounded-2xl font-bold text-lg flex flex-col items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-lg group"
                    >
                      <div className="p-3 bg-emerald-500/30 rounded-full group-hover:scale-110 transition-transform">
                        <Gamepad2 className="w-8 h-8 text-emerald-400" />
                      </div>
                      互動遊戲區
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
