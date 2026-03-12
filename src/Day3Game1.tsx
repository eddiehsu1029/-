import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, ChevronRight, RotateCcw } from 'lucide-react';

type Question = {
  id: number;
  scenario: string;
  item: string;
  emoji: string;
  answer?: 'need' | 'want';
  feedback: string;
  isBoss?: boolean;
  bossOptions?: { a: string; b: string };
};

const QUESTIONS: Question[] = [
  {
    id: 1,
    scenario: '🏕️ 去露營兩天一夜',
    item: '帳篷',
    emoji: '⛺',
    answer: 'need',
    feedback: '答對了！帳篷是露營時不可或缺的物品，沒有它會影響基本生存與睡眠喔！',
  },
  {
    id: 2,
    scenario: '❄️ 寒流來襲的冬天',
    item: '電風扇',
    emoji: '🌀',
    answer: 'want',
    feedback: '逼逼！冬天吹電風扇可能會感冒喔！同一個物品在不同情境下，價值是會改變的！',
  },
  {
    id: 3,
    scenario: '🏫 去上學',
    item: '很酷的自動鉛筆',
    emoji: '✏️',
    answer: 'want',
    feedback: '普通的鉛筆是「需要」，但為了看起來「很酷」而買，那就是虛榮心的「想要」囉！',
  },
  {
    id: 4,
    scenario: '🛒 幫媽媽去超市買晚餐',
    item: '放在結帳櫃檯旁的巧克力',
    emoji: '🍫',
    answer: 'want',
    feedback: '小心！這是經典的「衝動消費」陷阱，老闆故意放在那裡誘惑你的！',
  },
  {
    id: 5,
    scenario: '🛒 幫媽媽去超市買晚餐',
    item: '特價但家裡還有的醬油',
    emoji: '🍶',
    answer: 'want',
    feedback: '囤貨常造成浪費，家裡還有就不「需要」，不要因為便宜就亂買！',
  },
  {
    id: 6,
    scenario: '🏠 佈置家裡的書桌',
    item: '檯燈',
    emoji: '💡',
    answer: 'need',
    feedback: '為了保護眼睛不近視，充足的光線絕對是必要的投資！',
  },
  {
    id: 7,
    scenario: '📱 爸媽答應買第一支手機',
    item: '手機防摔殼',
    emoji: '📱',
    answer: 'need',
    feedback: '這叫做「風險管理」！花一點小錢保護昂貴的手機不摔壞，是非常聰明的「需要」！',
  },
  {
    id: 8,
    scenario: '🧧 過年領到 $2000 壓歲錢',
    item: '把錢全部儲值進遊戲',
    emoji: '🎮',
    answer: 'want',
    feedback: '虛擬寶物很難在真實世界變現。為了未來的緊急狀況，儲蓄才是財務的空氣與水喔！',
  },
  {
    id: 9,
    scenario: '🛍️ 文具店的特價活動',
    item: '為了湊滿額贈品多買的橡皮擦',
    emoji: '🧽',
    answer: 'want',
    feedback: '為了贈品多花錢是本末倒置！記住口訣：不需要的東西，就算免費送你都是垃圾！',
  },
  {
    id: 10,
    scenario: '📉 球鞋破了一個大洞，走路都會進水',
    item: '選擇你的新鞋',
    emoji: '👟',
    isBoss: true,
    bossOptions: {
      a: '390元的便宜球鞋 (穿一個月磨平)',
      b: '1500元的品牌運動鞋 (保證穿兩年)'
    },
    feedback: '這題沒有標準答案！買便宜的鞋一年可能要換四雙，總共花 1560 元；買貴的鞋一年平均只要 750 元。要考慮隱形成本喔！但如果你現在身上只有 500 元，那 1500 元的鞋子就變成買不起的奢侈品了。',
  }
];

export default function Day3Game1() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [sliderValue, setSliderValue] = useState(50);

  const currentQ = QUESTIONS[currentIndex];

  const handleAnswer = (choice: 'need' | 'want') => {
    if (showFeedback) return;
    
    const correct = choice === currentQ.answer;
    setIsCorrect(correct);
    if (correct) {
      setScore(prev => prev + 10);
    }
    setShowFeedback(true);
  };

  const handleBossSubmit = () => {
    if (showFeedback) return;
    setIsCorrect(true); // Boss question has no wrong answer
    setScore(prev => prev + 10); // Give points for completing
    setShowFeedback(true);
  };

  const handleNext = () => {
    setShowFeedback(false);
    if (currentIndex < QUESTIONS.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSliderValue(50); // Reset slider for boss level
    } else {
      setIsCompleted(true);
    }
  };

  const handleRestart = () => {
    setCurrentIndex(0);
    setScore(0);
    setShowFeedback(false);
    setIsCompleted(false);
    setSliderValue(50);
  };

  if (isCompleted) {
    return (
      <div className="flex flex-col items-center justify-center w-full max-w-4xl mx-auto min-h-[600px] bg-sky-50 rounded-3xl border-4 border-sky-300 p-8 text-center shadow-xl font-sans">
        <div className="text-8xl mb-6 drop-shadow-md">🎉</div>
        <h2 className="text-5xl font-black text-sky-800 mb-6">挑戰完成！</h2>
        <div className="bg-white p-8 rounded-3xl shadow-md border-2 border-sky-200 mb-8 w-full max-w-md">
          <div className="text-2xl text-sky-600 font-bold mb-2">你的總得分</div>
          <div className="text-7xl font-black text-amber-500">{score}</div>
          <div className="text-lg text-slate-500 mt-2">滿分 100 分</div>
        </div>
        <p className="text-xl text-sky-700 mb-8 leading-relaxed max-w-2xl font-bold">
          記住，想要的東西很多，但需要的東西有限。<br/>
          在花錢之前，先停下來問自己：「這是需要，還是想要？」
        </p>
        <button 
          onClick={handleRestart}
          className="px-10 py-4 bg-amber-400 hover:bg-amber-500 text-amber-900 font-black text-2xl rounded-full transition-transform hover:scale-105 shadow-lg flex items-center gap-3"
        >
          <RotateCcw className="w-8 h-8" />
          重新挑戰
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col w-full max-w-4xl mx-auto bg-sky-50 rounded-3xl border-4 border-sky-300 shadow-xl overflow-hidden min-h-[600px] font-sans relative">
      {/* Header */}
      <div className="bg-sky-400 p-4 flex justify-between items-center shadow-md z-10">
        <h2 className="text-2xl font-black text-white flex items-center gap-2 drop-shadow-sm">
          <span>⚖️</span> 3-1 想要與需要
        </h2>
        <div className="flex items-center gap-2 bg-white px-5 py-2 rounded-full border-2 border-sky-200 shadow-inner">
          <span className="text-xl">⭐</span>
          <span className="font-black text-sky-600 text-xl">得分: {score}</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col p-6 relative">
        
        {/* Progress */}
        <div className="w-full bg-sky-200 h-3 rounded-full mb-6 overflow-hidden">
          <motion.div 
            className="h-full bg-amber-400"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex) / QUESTIONS.length) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>

        {/* Scenario Area */}
        <div className="bg-white rounded-2xl border-2 border-sky-200 p-4 mb-6 shadow-sm text-center relative">
          <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-sky-500 text-white px-4 py-1 rounded-full text-sm font-bold shadow-sm">
            第 {currentIndex + 1} 題 {currentQ.isBoss && '👑 魔王關'}
          </div>
          <h3 className="text-2xl font-bold text-sky-800 mt-2">{currentQ.scenario}</h3>
        </div>

        {/* Item Display Area */}
        <div className="flex-1 flex flex-col items-center justify-center mb-8">
          <div className="w-48 h-48 bg-emerald-100 border-4 border-emerald-300 rounded-3xl flex items-center justify-center mb-6 shadow-inner relative overflow-hidden">
            <span className="text-8xl">{currentQ.emoji}</span>
          </div>
          <h2 className="text-4xl font-black text-slate-700 text-center px-4">
            {currentQ.item}
          </h2>
        </div>

        {/* Interaction Area */}
        <div className="mt-auto">
          {!currentQ.isBoss ? (
            <div className="flex gap-6 justify-center">
              <button 
                onClick={() => handleAnswer('need')}
                disabled={showFeedback}
                className="flex-1 max-w-[200px] py-6 bg-emerald-400 hover:bg-emerald-500 text-white rounded-3xl shadow-lg transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex flex-col items-center gap-2 border-b-8 border-emerald-600 active:border-b-0 active:translate-y-2"
              >
                <CheckCircle2 className="w-12 h-12" />
                <span className="text-3xl font-black">需要</span>
                <span className="text-sm font-bold opacity-80">Need</span>
              </button>
              
              <button 
                onClick={() => handleAnswer('want')}
                disabled={showFeedback}
                className="flex-1 max-w-[200px] py-6 bg-rose-400 hover:bg-rose-500 text-white rounded-3xl shadow-lg transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 flex flex-col items-center gap-2 border-b-8 border-rose-600 active:border-b-0 active:translate-y-2"
              >
                <XCircle className="w-12 h-12" />
                <span className="text-3xl font-black">想要</span>
                <span className="text-sm font-bold opacity-80">Want</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center w-full max-w-2xl mx-auto bg-white p-6 rounded-3xl border-2 border-sky-200 shadow-sm">
              <div className="flex justify-between w-full text-lg font-bold text-slate-700 mb-4 px-2">
                <div className="w-1/2 pr-4 text-left text-rose-600">{currentQ.bossOptions?.a}</div>
                <div className="w-1/2 pl-4 text-right text-emerald-600">{currentQ.bossOptions?.b}</div>
              </div>
              <input 
                type="range" 
                min="0" max="100" 
                value={sliderValue}
                onChange={(e) => setSliderValue(parseInt(e.target.value))}
                disabled={showFeedback}
                className="w-full h-4 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-sky-500 mb-8"
              />
              <button 
                onClick={handleBossSubmit}
                disabled={showFeedback}
                className="px-12 py-4 bg-sky-500 hover:bg-sky-600 text-white font-black text-2xl rounded-full shadow-lg transition-transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              >
                確認選擇
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Feedback Modal */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-slate-900/40 z-40 flex items-center justify-center p-6 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.8, y: 50 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl border-4 border-sky-300 overflow-hidden flex flex-col"
            >
              <div className={`p-4 text-center ${currentQ.isBoss ? 'bg-sky-100' : isCorrect ? 'bg-emerald-100' : 'bg-rose-100'}`}>
                <h3 className={`text-3xl font-black ${currentQ.isBoss ? 'text-sky-700' : isCorrect ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {currentQ.isBoss ? '博士狗的分析' : isCorrect ? '答對了！ +10分' : '哎呀！再想想看'}
                </h3>
              </div>
              
              <div className="p-8 flex items-start gap-6">
                <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center text-5xl shrink-0 border-4 border-sky-200 shadow-inner">
                  🐶
                </div>
                <div className="flex-1">
                  <p className="text-xl font-bold text-slate-700 leading-relaxed">
                    {currentQ.feedback}
                  </p>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={handleNext}
                  className="px-8 py-3 bg-sky-500 hover:bg-sky-600 text-white font-bold text-xl rounded-xl shadow-md transition-colors flex items-center gap-2"
                >
                  {currentIndex < QUESTIONS.length - 1 ? '下一題' : '查看成績'}
                  <ChevronRight className="w-6 h-6" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
