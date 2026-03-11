import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCw, Coins, ArrowRight, Clock, Trophy, Info } from 'lucide-react';

// ==========================================
// 遊戲資料設定區 (可在此自定義關卡、物品與商人)
// ==========================================

// 1. 定義所有物品的圖示
const itemIcons: Record<string, string> = {
  '雞蛋': '🥚', '羊毛': '🐑', '鐵斧': '🪓', '牛奶': '🥛', '木柴': '🪵',
  '蘋果': '🍎', '小麥': '🌾', '布料': '🧵', '馬': '🐴', '皮革': '🎒', '繩索': '🪢', '馬鞍': '💺',
  '藥草': '🌿', '蜂蜜': '🍯', '地契': '📜', '藥水': '🧪', '蜂蠟': '🐝', '解毒劑': '💉', '蠟燭': '🕯️', '夜明珠': '🔮', '皇家印章': '💮', 
  '貝殼': '🐚'
};

// 2. 定義關卡資料
type Merchant = { id: string; name: string; wants: string[]; has: string[]; icon: string; };
type Level = { id: number; name: string; desc: string; startItems: string[]; targetItem: string; merchants: Merchant[]; };

const levelsData: Level[] = [
  {
    id: 1,
    name: 'Level 1: 基礎整合',
    desc: '將多個基礎物品轉換為進階物品。',
    startItems: ['雞蛋', '羊毛'],
    targetItem: '鐵斧',
    merchants: [
      { id: '1-A', name: '農夫', wants: ['雞蛋'], has: ['牛奶'], icon: '🧑‍🌾' },
      { id: '1-B', name: '樵夫', wants: ['羊毛'], has: ['木柴'], icon: '🪓' },
      { id: '1-C', name: '鐵匠', wants: ['牛奶', '木柴'], has: ['鐵斧'], icon: '⚒️' },
    ]
  },
  {
    id: 2,
    name: 'Level 2: 組合判斷',
    desc: '收集三個部件，換取最終目標。',
    startItems: ['蘋果', '小麥', '布料'],
    targetItem: '馬',
    merchants: [
      { id: '2-A', name: '獵人', wants: ['蘋果'], has: ['皮革'], icon: '🏹' },
      { id: '2-B', name: '編織者', wants: ['小麥'], has: ['繩索'], icon: '🧶' },
      { id: '2-C', name: '工匠', wants: ['布料'], has: ['馬鞍'], icon: '🔨' },
      { id: '2-D', name: '馬夫', wants: ['皮革', '繩索', '馬鞍'], has: ['馬'], icon: '🤠' },
    ]
  },
  {
    id: 3,
    name: 'Level 3: 絕望的巧合',
    desc: '超長交換鏈！體驗沒有貨幣時的痛苦。',
    startItems: ['藥草', '蜂蜜'],
    targetItem: '地契',
    merchants: [
      { id: '3-A', name: '煉金術士', wants: ['藥草'], has: ['藥水'], icon: '🧙' },
      { id: '3-B', name: '養蜂人', wants: ['蜂蜜'], has: ['蜂蠟'], icon: '🐝' },
      { id: '3-C', name: '巫醫', wants: ['藥水'], has: ['解毒劑'], icon: '🦹' },
      { id: '3-D', name: '燭台匠', wants: ['蜂蠟'], has: ['蠟燭'], icon: '🕯️' },
      { id: '3-E', name: '神秘商人', wants: ['解毒劑', '蠟燭'], has: ['夜明珠'], icon: '🥷' },
      { id: '3-F', name: '國王使者', wants: ['夜明珠'], has: ['皇家印章'], icon: '🫅' },
      { id: '3-G', name: '地主', wants: ['皇家印章'], has: ['地契'], icon: '摸' }, // fallback icon
    ]
  }
];

export default function Day1Game() {
  // 狀態管理
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [inventory, setInventory] = useState<string[]>([]);
  const [providedItems, setProvidedItems] = useState<Record<string, string[]>>({}); // 記錄每個商人目前收到的物品
  
  const [steps, setSteps] = useState(0);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [isWon, setIsWon] = useState(false);
  const [currencyEnabled, setCurrencyEnabled] = useState(false);
  
  // 視覺提示：目前選中或懸停的物品
  const [highlightedItem, setHighlightedItem] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  const currentLevel = levelsData[currentLevelIndex];

  // 載入關卡
  const loadLevel = (index: number) => {
    const level = levelsData[index];
    setCurrentLevelIndex(index);
    setInventory([...level.startItems]);
    setProvidedItems({});
    setSteps(0);
    setTimeElapsed(0);
    setIsTimerRunning(true);
    setIsWon(false);
    setCurrencyEnabled(false);
    setHighlightedItem(null);
    setMessage(`關卡開始！目標：${level.targetItem}`);
  };

  // 初始化載入第一關
  useEffect(() => {
    loadLevel(0);
  }, []);

  // 計時器
  useEffect(() => {
    let interval: any;
    if (isTimerRunning && !isWon) {
      interval = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, isWon]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // 拖曳開始
  const handleDragStart = (e: React.DragEvent, item: string, index: number) => {
    if (isWon) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('application/json', JSON.stringify({ item, index }));
    setHighlightedItem(item);
  };

  const handleDragEnd = () => {
    setHighlightedItem(null);
  };

  // 允許放置
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // 處理物品放置到商人身上
  const handleDrop = (e: React.DragEvent, merchant: Merchant) => {
    e.preventDefault();
    setHighlightedItem(null);
    if (isWon) return;

    try {
      const data = JSON.parse(e.dataTransfer.getData('application/json'));
      const { item, index } = data;

      // 1. 貨幣模式：如果啟用貝殼，且丟入的是貝殼，直接完成該商人的所有需求
      if (currencyEnabled && item === '貝殼') {
        executeTrade(merchant, index, true);
        return;
      }

      // 2. 正常模式：檢查商人是否需要該物品
      const wantsItem = merchant.wants.includes(item);
      const currentMerchantProvided = providedItems[merchant.id] || [];
      const alreadyProvided = currentMerchantProvided.includes(item);

      if (wantsItem && !alreadyProvided) {
        // 更新商人已收到的物品
        const newProvided = [...currentMerchantProvided, item];
        setProvidedItems(prev => ({ ...prev, [merchant.id]: newProvided }));
        
        // 從背包移除物品
        setInventory(prev => {
          const newInv = [...prev];
          newInv.splice(index, 1);
          return newInv;
        });

        setMessage(`✅ 成功給予 ${merchant.name} 一個 ${item}！`);

        // 檢查是否滿足所有需求
        const isTradeComplete = merchant.wants.every(w => newProvided.includes(w));
        if (isTradeComplete) {
          // 延遲一下讓玩家看到動畫
          setTimeout(() => {
            executeTrade(merchant, -1, false);
          }, 400);
        }
      } else if (alreadyProvided) {
        setMessage(`⚠️ ${merchant.name} 已經有 ${item} 了！`);
      } else {
        setMessage(`❌ ${merchant.name} 不需要 ${item}！`);
      }
    } catch (err) {
      console.error("Drop error", err);
    }
  };

  // 執行交易 (給予玩家商人的物品)
  const executeTrade = (merchant: Merchant, shellIndex: number, usedShell: boolean) => {
    setSteps(s => s + 1);
    
    setInventory(prev => {
      const newInv = [...prev];
      if (usedShell && shellIndex >= 0) {
        newInv.splice(shellIndex, 1); // 扣除一個貝殼
      }
      newInv.push(...merchant.has); // 獲得新物品
      return newInv;
    });

    // 清空該商人的需求槽
    setProvidedItems(prev => ({ ...prev, [merchant.id]: [] }));
    setMessage(`🎉 交易成功！獲得了 ${merchant.has.join('、')}！`);

    // 檢查是否達成關卡目標
    if (merchant.has.includes(currentLevel.targetItem)) {
      setIsWon(true);
      setIsTimerRunning(false);
      setMessage(`🏆 太棒了！你成功換到了 ${currentLevel.targetItem}！`);
    }
  };

  // 玩家點擊已放置的物品，可以將其收回背包
  const handleRemoveProvided = (merchantId: string, item: string) => {
    if (isWon) return;
    setProvidedItems(prev => {
      const current = prev[merchantId] || [];
      return { ...prev, [merchantId]: current.filter(i => i !== item) };
    });
    setInventory(prev => [...prev, item]);
    setMessage(`已收回 ${item}`);
  };

  // 引入貨幣 (Level 3 專屬)
  const enableCurrency = () => {
    setCurrencyEnabled(true);
    // 給予玩家大量貝殼
    setInventory(['貝殼', '貝殼', '貝殼', '貝殼', '貝殼', '貝殼', '貝殼', '貝殼']);
    // 退回所有已放置的物品 (簡化處理：直接清空)
    setProvidedItems({});
    setSteps(0);
    setMessage('✨ 引入了貨幣「貝殼」！現在所有商人都願意收貝殼了！試試看交易速度是不是變快了？');
  };

  return (
    <div className="flex flex-col w-full max-w-6xl mx-auto bg-amber-50/90 rounded-3xl border border-amber-200 shadow-xl overflow-hidden">
      
      {/* 頂部關卡切換 */}
      <div className="flex bg-amber-800 text-amber-100">
        {levelsData.map((lvl, idx) => (
          <button
            key={lvl.id}
            onClick={() => loadLevel(idx)}
            className={`flex-1 py-3 font-bold text-lg transition-colors ${
              currentLevelIndex === idx ? 'bg-amber-600 text-white shadow-inner' : 'hover:bg-amber-700'
            }`}
          >
            {lvl.name}
          </button>
        ))}
      </div>

      <div className="p-6 flex flex-col h-full">
        {/* 狀態列 */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-amber-100 mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-black text-amber-900 flex items-center gap-2">
              目標：獲得 <span className="bg-amber-100 px-3 py-1 rounded-lg text-amber-800 ml-2">{currentLevel.targetItem} {itemIcons[currentLevel.targetItem]}</span>
            </h2>
            <p className="text-amber-600 text-sm mt-1">{currentLevel.desc}</p>
          </div>
          
          <div className="flex gap-6 items-center">
            <div className="flex items-center gap-2 text-amber-800 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200">
              <Clock className="w-5 h-5" />
              <span className="font-mono text-xl font-bold">{formatTime(timeElapsed)}</span>
            </div>
            <div className="flex items-center gap-2 text-amber-800 bg-amber-50 px-4 py-2 rounded-xl border border-amber-200">
              <RefreshCw className="w-5 h-5" />
              <span className="font-mono text-xl font-bold">{steps} 步</span>
            </div>
            <button 
              onClick={() => loadLevel(currentLevelIndex)}
              className="p-3 bg-amber-100 hover:bg-amber-200 rounded-xl transition-colors text-amber-800"
              title="重新開始本關"
            >
              <RefreshCw className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* 訊息提示 */}
        <AnimatePresence mode="wait">
          <motion.div 
            key={message}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={`w-full p-4 mb-6 rounded-xl text-center font-bold text-lg shadow-sm border ${
              isWon ? 'bg-green-100 text-green-800 border-green-300' : 
              message.includes('失敗') || message.includes('不需要') ? 'bg-red-100 text-red-800 border-red-300' :
              'bg-blue-50 text-blue-800 border-blue-200'
            }`}
          >
            {message}
          </motion.div>
        </AnimatePresence>

        {/* 商人區域 (網格排列) */}
        <div className="flex-1 overflow-y-auto mb-6 pr-2">
          <div className={`grid gap-4 ${currentLevel.merchants.length > 4 ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2'}`}>
            {currentLevel.merchants.map((merchant) => {
              // 判斷是否高亮 (玩家正拿著他要的東西)
              const isHighlighted = highlightedItem && (merchant.wants.includes(highlightedItem) || (currencyEnabled && highlightedItem === '貝殼'));
              const currentProvided = providedItems[merchant.id] || [];

              return (
                <motion.div 
                  key={merchant.id}
                  onDrop={(e: any) => handleDrop(e, merchant)}
                  onDragOver={handleDragOver}
                  className={`bg-white p-5 rounded-2xl shadow-sm border-2 transition-all relative ${
                    isHighlighted ? 'border-amber-400 shadow-md scale-[1.02] bg-amber-50/50' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-3xl border-2 border-white shadow-sm">
                      {merchant.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-xl text-gray-800">{merchant.name}</h4>
                      <div className="text-sm text-gray-500 flex items-center gap-1">
                        提供: <span className="font-bold text-gray-700">{merchant.has.join(', ')} {itemIcons[merchant.has[0]]}</span>
                      </div>
                    </div>
                  </div>

                  {/* 需求槽 */}
                  <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                    <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">需要物品 (拖曳至此)</div>
                    <div className="flex flex-wrap gap-2">
                      {currencyEnabled ? (
                        <div className="w-full h-12 border-2 border-dashed border-amber-300 rounded-lg flex items-center justify-center bg-amber-50 text-amber-700 font-bold">
                          任何物品皆可使用 🐚 貝殼 交易
                        </div>
                      ) : (
                        merchant.wants.map((wantItem, idx) => {
                          const isProvided = currentProvided.includes(wantItem);
                          return (
                            <div 
                              key={idx}
                              onClick={() => isProvided && handleRemoveProvided(merchant.id, wantItem)}
                              className={`flex-1 min-w-[80px] h-14 rounded-lg flex items-center justify-center border-2 transition-all ${
                                isProvided 
                                  ? 'bg-green-100 border-green-400 cursor-pointer hover:bg-red-100 hover:border-red-400 group' 
                                  : 'border-dashed border-gray-300 bg-white text-gray-400'
                              }`}
                              title={isProvided ? "點擊收回" : `需要 ${wantItem}`}
                            >
                              {isProvided ? (
                                <div className="flex items-center gap-1">
                                  <span className="text-2xl group-hover:hidden">{itemIcons[wantItem]}</span>
                                  <span className="hidden group-hover:block text-red-500 font-bold text-sm">收回</span>
                                </div>
                              ) : (
                                <div className="flex flex-col items-center opacity-50">
                                  <span className="text-xl">{itemIcons[wantItem]}</span>
                                  <span className="text-[10px]">{wantItem}</span>
                                </div>
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 底部背包系統 */}
        <div className="bg-white p-6 rounded-2xl shadow-md border-t-4 border-amber-400 relative">
          <h3 className="text-lg font-black text-amber-900 mb-4 flex items-center gap-2">
            🎒 你的背包 
            <span className="text-sm font-normal text-gray-500 ml-2">(拖曳物品給商人)</span>
          </h3>
          
          <div className="flex flex-wrap gap-4 min-h-[80px]">
            <AnimatePresence>
              {inventory.length === 0 && !isWon && (
                <div className="text-gray-400 italic flex items-center justify-center w-full h-20 border-2 border-dashed border-gray-200 rounded-xl">
                  背包空空如也...
                </div>
              )}
              {inventory.map((item, index) => (
                <motion.div
                  key={`${item}-${index}`}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  draggable={!isWon}
                  onDragStart={(e: any) => handleDragStart(e, item, index)}
                  onDragEnd={handleDragEnd}
                  onMouseEnter={() => !isWon && setHighlightedItem(item)}
                  onMouseLeave={() => setHighlightedItem(null)}
                  className={`w-20 h-20 bg-gradient-to-br from-amber-50 to-amber-100 border-2 border-amber-300 rounded-xl flex flex-col items-center justify-center cursor-grab active:cursor-grabbing hover:shadow-lg hover:-translate-y-1 transition-transform ${isWon ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <span className="text-3xl drop-shadow-sm mb-1">{itemIcons[item] || '❓'}</span>
                  <span className="text-xs font-bold text-amber-900">{item}</span>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {/* Level 3 專屬：引入貨幣按鈕 */}
          {currentLevelIndex === 2 && !currencyEnabled && !isWon && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-16 right-4"
            >
              <button
                onClick={enableCurrency}
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-yellow-400 to-amber-500 hover:from-yellow-500 hover:to-amber-600 text-white font-black rounded-full shadow-lg transform transition hover:scale-105 border-2 border-white"
              >
                <Coins className="w-5 h-5" />
                引入貝殼（貨幣）
              </button>
            </motion.div>
          )}
        </div>

      </div>
    </div>
  );
}
