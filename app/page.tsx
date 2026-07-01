'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Image from 'next/image';

// Simulated heartbeat data
function useHeartbeat() {
  const [bpm, setBpm] = useState(72);
  const [history, setHistory] = useState<number[]>(Array(100).fill(72));
  
  useEffect(() => {
    const interval = setInterval(() => {
      const variation = Math.random() * 20 - 10;
      const newBpm = Math.max(55, Math.min(120, 72 + variation));
      setBpm(Math.round(newBpm));
      setHistory(prev => [...prev.slice(1), newBpm]);
    }, 800);
    return () => clearInterval(interval);
  }, []);
  
  return { bpm, history };
}

// Simulated trading data with realistic BTC price
function useTradingData() {
  const [data, setData] = useState({
    position: 'LONG',
    leverage: '5x',
    asset: 'BTC-PERP',
    entry: 59124.50,
    current: 59892.40,
    pnl: 2.41,
    pnlUsd: 1247.80,
    volume24h: 847392847,
    trades: 147,
    winRate: 68.4,
    maxDrawdown: -4.2,
    sharpe: 2.34,
    size: 0.85,
  });
  
  useEffect(() => {
    const interval = setInterval(() => {
      const priceChange = (Math.random() - 0.48) * 80;
      const newCurrent = data.current + priceChange;
      const newPnl = ((newCurrent - data.entry) / data.entry) * 100 * 5; // 5x leverage
      setData(prev => ({
        ...prev,
        current: newCurrent,
        pnl: newPnl,
        pnlUsd: (newCurrent - prev.entry) * prev.size * 5,
        volume24h: prev.volume24h + Math.floor(Math.random() * 1000000),
      }));
    }, 1500);
    return () => clearInterval(interval);
  }, [data.current, data.entry, data.size]);
  
  return data;
}

// Price ticker data
function usePriceTicker() {
  const [prices, setPrices] = useState([
    { symbol: 'BTC', price: 59892.40, change: -1.2 },
    { symbol: 'ETH', price: 2847.20, change: -0.8 },
    { symbol: 'SOL', price: 142.35, change: 2.1 },
    { symbol: 'DOGE', price: 0.1842, change: -1.2 },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setPrices(prev => prev.map(p => ({
        ...p,
        price: p.price * (1 + (Math.random() - 0.5) * 0.002),
        change: p.change + (Math.random() - 0.5) * 0.5,
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return prices;
}

// ECG visualization
function ECGLine({ bpm }: { bpm: number }) {
  const [offset, setOffset] = useState(0);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setOffset(prev => (prev + 2) % 100);
    }, 50);
    return () => clearInterval(interval);
  }, []);

  const generatePath = () => {
    let d = 'M 0 50';
    for (let i = 0; i < 100; i += 5) {
      const x = i;
      if ((i + offset) % 25 < 5) {
        d += ` L ${x} 50 L ${x+1} 15 L ${x+2} 85 L ${x+3} 30 L ${x+4} 50`;
      } else {
        d += ` L ${x+5} ${50 + Math.sin((i + offset) * 0.1) * 3}`;
      }
    }
    return d;
  };

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
      <defs>
        <linearGradient id="ecgGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#00ff88" stopOpacity="0.2" />
          <stop offset="50%" stopColor="#00ff88" stopOpacity="1" />
          <stop offset="100%" stopColor="#00ff88" stopOpacity="0.2" />
        </linearGradient>
      </defs>
      <path d={generatePath()} fill="none" stroke="url(#ecgGradient)" strokeWidth="1.5" />
    </svg>
  );
}

// Heartbeat bars visualization
function HeartbeatBars({ history }: { history: number[] }) {
  const max = Math.max(...history);
  const min = Math.min(...history);
  const range = max - min || 1;
  
  return (
    <div className="h-full flex items-end gap-[1px]">
      {history.map((val, i) => {
        const height = ((val - min) / range) * 100;
        const opacity = 0.3 + (i / history.length) * 0.7;
        return (
          <div
            key={i}
            className="flex-1 rounded-t bg-[#00ff88] transition-all duration-300"
            style={{ 
              height: `${Math.max(10, height)}%`,
              opacity 
            }}
          />
        );
      })}
    </div>
  );
}

// Mini chart component
function MiniChart({ data, color = '#00ff88' }: { data: number[]; color?: string }) {
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  
  const points = data.map((val, i) => {
    const x = (i / (data.length - 1)) * 100;
    const y = 100 - ((val - min) / range) * 100;
    return `${x},${y}`;
  }).join(' ');

  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" preserveAspectRatio="none">
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// Terminal log component
function TerminalLog() {
  const [logs, setLogs] = useState<string[]>([]);
  
  useEffect(() => {
    const messages = [
      '[BIOMETRIC] Heart rate variance detected: +8 BPM',
      '[CLAUDE] Analyzing market sentiment...',
      '[SIGNAL] Bullish divergence confirmed on 4H',
      '[EXEC] Opening LONG position @ $68,124.30',
      '[RISK] Stop loss set: $66,850.00 (-1.87%)',
      '[BIOMETRIC] Activity level: ELEVATED',
      '[CLAUDE] Correlation analysis: HRV↑ + RSI oversold = HIGH CONF',
      '[SYSTEM] Position size calculated: 0.85 BTC',
      '[HYPERLIQUID] Order filled in 47ms',
      '[PNL] Unrealized: +$1,247.80 (+2.41%)',
    ];
    
    let i = 0;
    const interval = setInterval(() => {
      setLogs(prev => [...prev.slice(-8), `${new Date().toLocaleTimeString()} ${messages[i % messages.length]}`]);
      i++;
    }, 2500);
    
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="font-mono text-xs space-y-1 text-[#888899]">
      {logs.map((log, i) => (
        <motion.div 
          key={i}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className={log.includes('[EXEC]') || log.includes('[PNL]') ? 'text-[#00ff88]' : ''}
        >
          {log}
        </motion.div>
      ))}
      <span className="animate-pulse">█</span>
    </div>
  );
}

export default function Home() {
  const { bpm, history } = useHeartbeat();
  const tradingData = useTradingData();
  const prices = usePriceTicker();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);
  
  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-[#0a0a0f] text-white">
      {/* Cyber grid background */}
      <div className="fixed inset-0 cyber-grid opacity-50" />
      
      {/* Scan line */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="scan-line absolute left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00ff88]/50 to-transparent" />
      </div>

      {/* Top ticker bar */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-[#0a0a0f]/90 backdrop-blur border-b border-white/5">
        <div className="flex items-center justify-between px-6 py-2">
          <div className="flex items-center gap-8">
            {prices.map(p => (
              <div key={p.symbol} className="flex items-center gap-2 font-mono text-sm">
                <span className="text-[#888899]">{p.symbol}</span>
                <span className="text-white">${p.price.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className={p.change >= 0 ? 'text-[#00ff88]' : 'text-[#ff4444]'}>
                  {p.change >= 0 ? '+' : ''}{p.change.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <span className="text-xs text-[#888899]">LIVE</span>
            </div>
            <a href="https://twitter.com/fabldog" target="_blank" className="text-[#888899] hover:text-white">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="pt-16 min-h-screen">
        {/* Header */}
        <header className="px-6 py-8 border-b border-white/5">
          <div className="max-w-[1800px] mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Image src="/fabldog.png" alt="FABLDOG" width={56} height={56} className="rounded-xl" />
              <div>
                <h1 className="text-3xl font-bold tracking-tight">FABLDOG</h1>
                <p className="text-[#888899] text-sm">Autonomous Trading • Claude 3.5 Sonnet</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="glass rounded-xl px-6 py-3">
                <div className="text-xs text-[#888899] mb-1">TOTAL PNL (24H)</div>
                <div className="text-2xl font-mono font-bold text-[#00ff88]">+$12,847.32</div>
              </div>
              <button className="px-6 py-3 rounded-xl bg-[#00ff88] text-black font-semibold hover:bg-[#00ff88]/90 transition">
                Connect Wallet
              </button>
            </div>
          </div>
        </header>

        {/* Dashboard Grid */}
        <main className="p-6">
          <div className="max-w-[1800px] mx-auto grid grid-cols-12 gap-4">
            
            {/* Biometric Monitor - Large */}
            <motion.div 
              className="col-span-12 lg:col-span-8 glass rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-xl font-semibold mb-1">Biometric Monitor</h2>
                  <p className="text-sm text-[#888899]">FitBark 2 GPS • Real-time telemetry</p>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <div className="text-xs text-[#888899] uppercase tracking-wider mb-1">HRV</div>
                    <div className="text-xl font-mono">42<span className="text-sm text-[#888899]">ms</span></div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-[#888899] uppercase tracking-wider mb-1">Activity</div>
                    <div className="text-xl font-mono text-[#00ff88]">Active</div>
                  </div>
                  <div className="text-center">
                    <div className="text-xs text-[#888899] uppercase tracking-wider mb-1">Temp</div>
                    <div className="text-xl font-mono">38.2<span className="text-sm text-[#888899]">°C</span></div>
                  </div>
                  <div className="relative">
                    <motion.div 
                      className="w-20 h-20 rounded-full bg-[#00ff88]/10 border-2 border-[#00ff88]/30 flex items-center justify-center"
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 60/bpm, repeat: Infinity }}
                    >
                      <div className="text-center">
                        <div className="text-3xl font-bold font-mono text-[#00ff88]">{bpm}</div>
                        <div className="text-xs text-[#888899]">BPM</div>
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* ECG Display */}
              <div className="h-32 mb-6 bg-black/30 rounded-xl p-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                  {[...Array(10)].map((_, i) => (
                    <div key={i} className="absolute left-0 right-0 h-px bg-[#00ff88]/30" style={{ top: `${i * 10}%` }} />
                  ))}
                </div>
                <ECGLine bpm={bpm} />
              </div>

              {/* Heart rate history */}
              <div className="h-24 bg-black/30 rounded-xl p-4">
                <HeartbeatBars history={history} />
              </div>

              {/* Biometric stats */}
              <div className="grid grid-cols-5 gap-4 mt-6">
                {[
                  { label: 'Resting HR', value: '58', unit: 'BPM' },
                  { label: 'Peak HR', value: '142', unit: 'BPM' },
                  { label: 'Calories', value: '847', unit: 'kcal' },
                  { label: 'Steps', value: '12,847', unit: '' },
                  { label: 'Sleep', value: '7.2', unit: 'hrs' },
                ].map(stat => (
                  <div key={stat.label} className="bg-black/30 rounded-xl p-4 text-center">
                    <div className="text-xs text-[#888899] uppercase tracking-wider mb-1">{stat.label}</div>
                    <div className="text-xl font-mono">{stat.value}<span className="text-sm text-[#888899]">{stat.unit}</span></div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Position Panel */}
            <motion.div 
              className="col-span-12 lg:col-span-4 glass rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold">Active Position</h2>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-lg font-mono font-semibold ${
                    tradingData.position === 'LONG' ? 'bg-[#00ff88]/20 text-[#00ff88]' : 'bg-[#ff4444]/20 text-[#ff4444]'
                  }`}>
                    {tradingData.position}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-white/10 font-mono">{tradingData.leverage}</span>
                </div>
              </div>

              <div className="bg-black/30 rounded-xl p-4 mb-6">
                <div className="text-sm text-[#888899] mb-2">{tradingData.asset}</div>
                <div className="text-4xl font-mono font-bold mb-2">
                  ${tradingData.current.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <div className={`text-2xl font-mono font-semibold ${tradingData.pnl >= 0 ? 'text-[#00ff88]' : 'text-[#ff4444]'}`}>
                  {tradingData.pnl >= 0 ? '+' : ''}{tradingData.pnl.toFixed(2)}% (${tradingData.pnlUsd >= 0 ? '+' : ''}{tradingData.pnlUsd.toFixed(2)})
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm">
                  <span className="text-[#888899]">Entry Price</span>
                  <span className="font-mono">${tradingData.entry.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#888899]">Position Size</span>
                  <span className="font-mono">{tradingData.size} BTC</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-[#888899]">Liquidation</span>
                  <span className="font-mono text-[#ff4444]">$54,273.80</span>
                </div>
              </div>

              <div className="h-px bg-white/10 my-6" />

              <h3 className="text-sm text-[#888899] uppercase tracking-wider mb-3">Signal Logic</h3>
              <div className="bg-black/50 rounded-xl p-4 font-mono text-xs">
                <div className="text-[#00ff88]">// Claude Decision Engine</div>
                <div className="text-[#888899] mt-2">
                  <span className="text-purple-400">if</span> (bpm &gt; 75 && hrv_rising) {'{'}
                </div>
                <div className="text-[#888899] pl-4">
                  confidence = <span className="text-[#00ff88]">0.87</span>;
                </div>
                <div className="text-[#888899] pl-4">
                  action = <span className="text-yellow-400">"LONG"</span>;
                </div>
                <div className="text-[#888899]">{'}'}</div>
              </div>
            </motion.div>

            {/* Terminal */}
            <motion.div 
              className="col-span-12 lg:col-span-6 glass rounded-2xl p-6"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">System Log</h2>
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-[#ff4444]" />
                  <span className="w-3 h-3 rounded-full bg-[#ffaa00]" />
                  <span className="w-3 h-3 rounded-full bg-[#00ff88]" />
                </div>
              </div>
              <div className="bg-black/50 rounded-xl p-4 h-64 overflow-hidden">
                <TerminalLog />
              </div>
            </motion.div>

            {/* Stats Grid */}
            <motion.div 
              className="col-span-12 lg:col-span-6 grid grid-cols-2 gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              {[
                { label: '24H Volume', value: `$${(tradingData.volume24h / 1000000).toFixed(1)}M`, trend: 'up' },
                { label: 'Total Trades', value: tradingData.trades.toString(), trend: 'neutral' },
                { label: 'Win Rate', value: `${tradingData.winRate}%`, trend: 'up' },
                { label: 'Sharpe Ratio', value: tradingData.sharpe.toString(), trend: 'up' },
                { label: 'Max Drawdown', value: `${tradingData.maxDrawdown}%`, trend: 'down' },
                { label: 'Avg Hold Time', value: '4.2h', trend: 'neutral' },
              ].map(stat => (
                <div key={stat.label} className="glass rounded-xl p-4">
                  <div className="text-xs text-[#888899] uppercase tracking-wider mb-2">{stat.label}</div>
                  <div className={`text-2xl font-mono font-semibold ${
                    stat.trend === 'up' ? 'text-[#00ff88]' : 
                    stat.trend === 'down' ? 'text-[#ff4444]' : 'text-white'
                  }`}>
                    {stat.value}
                  </div>
                </div>
              ))}
            </motion.div>

            {/* Tech Stack */}
            <motion.div 
              className="col-span-12 grid grid-cols-4 gap-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              {[
                { icon: '🐕', title: 'FitBark 2', desc: 'GPS + Biometric Sensors' },
                { icon: '🧠', title: 'Claude 3.5', desc: 'Decision Engine' },
                { icon: '⚡', title: 'Hyperliquid', desc: '50x Leverage DEX' },
                { icon: '🔐', title: 'MPC Wallet', desc: 'Non-Custodial' },
              ].map(item => (
                <div key={item.title} className="glass rounded-xl p-6 text-center hover:bg-white/5 transition">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <div className="font-semibold mb-1">{item.title}</div>
                  <div className="text-sm text-[#888899]">{item.desc}</div>
                </div>
              ))}
            </motion.div>

          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-white/5 mt-8 py-6 px-6">
          <div className="max-w-[1800px] mx-auto flex items-center justify-between text-sm text-[#888899]">
            <div className="flex items-center gap-3">
              <Image src="/fabldog.png" alt="" width={24} height={24} className="rounded" />
              <span>FABLDOG © 2024</span>
            </div>
            <div className="flex items-center gap-6">
              <span>Not financial advice</span>
              <span>•</span>
              <span>Trade at your own risk</span>
              <span>•</span>
              <a href="https://twitter.com/fabldog" className="hover:text-white">@fabldog</a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
