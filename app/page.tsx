'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';

// Simulated heartbeat data
function useHeartbeat() {
  const [bpm, setBpm] = useState(72);
  const [history, setHistory] = useState<number[]>(Array(60).fill(72));
  
  useEffect(() => {
    const interval = setInterval(() => {
      const variation = Math.random() * 20 - 10;
      const newBpm = Math.max(55, Math.min(120, 72 + variation));
      setBpm(Math.round(newBpm));
      setHistory(prev => [...prev.slice(1), newBpm]);
    }, 1000);
    return () => clearInterval(interval);
  }, []);
  
  return { bpm, history };
}

// Simulated trading data
function useTradingData() {
  const [data, setData] = useState({
    position: 'LONG',
    leverage: '5x',
    entry: 94521.50,
    current: 94892.30,
    pnl: 1.92,
    volume24h: 2847392,
    trades: 47,
    winRate: 68.4,
  });
  
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => ({
        ...prev,
        current: prev.current + (Math.random() - 0.48) * 50,
        pnl: prev.pnl + (Math.random() - 0.48) * 0.5,
        volume24h: prev.volume24h + Math.floor(Math.random() * 10000),
      }));
    }, 2000);
    return () => clearInterval(interval);
  }, []);
  
  return data;
}

// Heartbeat visualization component
function HeartbeatChart({ history }: { history: number[] }) {
  const max = Math.max(...history);
  const min = Math.min(...history);
  const range = max - min || 1;
  
  return (
    <div className="h-24 flex items-end gap-[2px]">
      {history.map((val, i) => {
        const height = ((val - min) / range) * 100;
        const isRecent = i > history.length - 5;
        return (
          <motion.div
            key={i}
            className={`w-1 rounded-full ${isRecent ? 'bg-[#00ff88]' : 'bg-[#00ff88]/30'}`}
            initial={{ height: 0 }}
            animate={{ height: `${Math.max(20, height)}%` }}
            transition={{ duration: 0.3 }}
          />
        );
      })}
    </div>
  );
}

// ECG-style line
function ECGLine({ bpm }: { bpm: number }) {
  const [points, setPoints] = useState<string>('');
  
  useEffect(() => {
    const generateECG = () => {
      let path = 'M 0 50';
      const segments = 20;
      const width = 100 / segments;
      
      for (let i = 0; i < segments; i++) {
        const x = i * width;
        if (i % 5 === 2) {
          // QRS complex
          path += ` L ${x} 50 L ${x + width * 0.2} 20 L ${x + width * 0.4} 80 L ${x + width * 0.6} 35 L ${x + width} 50`;
        } else {
          // Flat line with slight variation
          path += ` L ${x + width} ${50 + (Math.random() - 0.5) * 5}`;
        }
      }
      return path;
    };
    
    const interval = setInterval(() => {
      setPoints(generateECG());
    }, 1000 / (bpm / 60));
    
    setPoints(generateECG());
    return () => clearInterval(interval);
  }, [bpm]);
  
  return (
    <svg viewBox="0 0 100 100" className="w-full h-20" preserveAspectRatio="none">
      <motion.path
        d={points}
        fill="none"
        stroke="#00ff88"
        strokeWidth="2"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: "linear" }}
      />
    </svg>
  );
}

// Stat card component
function StatCard({ label, value, suffix, trend }: { label: string; value: string | number; suffix?: string; trend?: 'up' | 'down' | 'neutral' }) {
  return (
    <motion.div 
      className="glass rounded-xl p-4"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
    >
      <p className="text-[#888899] text-xs uppercase tracking-wider mb-1">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className={`text-2xl font-semibold font-mono ${
          trend === 'up' ? 'text-[#00ff88]' : 
          trend === 'down' ? 'text-[#ff4444]' : 'text-white'
        }`}>
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {suffix && <span className="text-[#888899] text-sm">{suffix}</span>}
      </div>
    </motion.div>
  );
}

// Trading signal component
function TradingSignal({ position, leverage }: { position: string; leverage: string }) {
  const isLong = position === 'LONG';
  return (
    <div className="flex items-center gap-3">
      <motion.div 
        className={`px-4 py-2 rounded-lg font-mono font-semibold ${
          isLong ? 'bg-[#00ff88]/20 text-[#00ff88]' : 'bg-[#ff4444]/20 text-[#ff4444]'
        }`}
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {position}
      </motion.div>
      <div className="px-3 py-2 rounded-lg bg-white/5 font-mono text-white">
        {leverage}
      </div>
    </div>
  );
}

export default function Home() {
  const { bpm, history } = useHeartbeat();
  const tradingData = useTradingData();
  const [mounted, setMounted] = useState(false);
  
  useEffect(() => setMounted(true), []);
  
  if (!mounted) return null;

  return (
    <div className="min-h-screen cyber-grid relative">
      {/* Scan line effect */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-30">
        <div className="scan-line absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#00ff88] to-transparent" />
      </div>
      
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 glass-strong">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Image src="/fabldog.png" alt="FABLDOG" width={40} height={40} className="rounded-lg" />
            <span className="text-xl font-semibold tracking-tight">FABLDOG</span>
            <span className="px-2 py-0.5 rounded bg-[#00ff88]/20 text-[#00ff88] text-xs font-mono">LIVE</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="https://twitter.com/fabldog" target="_blank" rel="noopener noreferrer" className="text-[#888899] hover:text-white transition-colors">
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
            <a href="#" className="px-4 py-2 rounded-lg bg-[#00ff88] text-black font-semibold hover:bg-[#00ff88]/90 transition-colors">
              Connect
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-16"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-6">
              <span className="w-2 h-2 rounded-full bg-[#00ff88] animate-pulse" />
              <span className="text-sm text-[#888899]">Powered by Claude Sonnet 3.5</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
              Trading on <span className="text-[#00ff88] glow-text">Instinct</span>
            </h1>
            <p className="text-xl text-[#888899] max-w-2xl mx-auto">
              Autonomous AI agent executing leveraged positions based on real-time canine biometrics. 
              When the heart races, so does the market.
            </p>
          </motion.div>

          {/* Main Dashboard */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Heartbeat Monitor */}
            <motion.div 
              className="lg:col-span-2 glass rounded-2xl p-6"
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-semibold mb-1">Biometric Feed</h2>
                  <p className="text-sm text-[#888899]">FitBark GPS + Heart Monitor</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <motion.div 
                      className="w-16 h-16 rounded-full bg-[#00ff88]/20 flex items-center justify-center"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 60/bpm, repeat: Infinity }}
                    >
                      <span className="text-2xl font-bold font-mono text-[#00ff88]">{bpm}</span>
                    </motion.div>
                    <motion.div 
                      className="absolute inset-0 rounded-full border-2 border-[#00ff88] pulse-ring"
                    />
                  </div>
                  <div className="text-right">
                    <p className="text-2xl font-mono text-white">BPM</p>
                    <p className="text-xs text-[#888899]">Normal Range</p>
                  </div>
                </div>
              </div>
              
              <ECGLine bpm={bpm} />
              
              <div className="mt-6 pt-6 border-t border-white/5">
                <HeartbeatChart history={history} />
              </div>
              
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-xs text-[#888899] uppercase tracking-wider">HRV</p>
                  <p className="text-lg font-mono text-white">42ms</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-[#888899] uppercase tracking-wider">Activity</p>
                  <p className="text-lg font-mono text-[#00ff88]">Resting</p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-[#888899] uppercase tracking-wider">Stress</p>
                  <p className="text-lg font-mono text-white">Low</p>
                </div>
              </div>
            </motion.div>

            {/* Trading Panel */}
            <motion.div 
              className="glass rounded-2xl p-6"
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">Active Position</h2>
                <TradingSignal position={tradingData.position} leverage={tradingData.leverage} />
              </div>
              
              <div className="space-y-4 mb-6">
                <div className="flex justify-between">
                  <span className="text-[#888899]">Entry</span>
                  <span className="font-mono">${tradingData.entry.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888899]">Current</span>
                  <span className="font-mono">${tradingData.current.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#888899]">PnL</span>
                  <span className={`font-mono font-semibold ${tradingData.pnl >= 0 ? 'text-[#00ff88]' : 'text-[#ff4444]'}`}>
                    {tradingData.pnl >= 0 ? '+' : ''}{tradingData.pnl.toFixed(2)}%
                  </span>
                </div>
              </div>

              <div className="h-px bg-white/10 my-6" />

              <div className="space-y-3">
                <h3 className="text-sm text-[#888899] uppercase tracking-wider">Signal Logic</h3>
                <div className="text-xs font-mono text-[#888899] bg-black/30 rounded-lg p-3">
                  <p className="text-[#00ff88]">// Claude Analysis</p>
                  <p>if (bpm &gt; 85 && hrv_trend == "rising")</p>
                  <p className="pl-4">execute_long(leverage: 5x)</p>
                  <p>else if (bpm &lt; 60 && activity == "sleep")</p>
                  <p className="pl-4">reduce_exposure(50%)</p>
                </div>
              </div>
            </motion.div>
          </div>

          {/* Stats Grid */}
          <motion.div 
            className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <StatCard label="24h Volume" value={tradingData.volume24h} suffix="USD" />
            <StatCard label="Total Trades" value={tradingData.trades} />
            <StatCard label="Win Rate" value={tradingData.winRate} suffix="%" trend="up" />
            <StatCard label="Sharpe Ratio" value="2.34" trend="up" />
          </motion.div>
        </div>
      </section>

      {/* Tech Stack Section */}
      <section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl font-bold mb-4">Built on Proven Technology</h2>
            <p className="text-[#888899]">Enterprise-grade infrastructure for autonomous trading</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { 
                title: 'FitBark 2', 
                desc: 'GPS-enabled biometric monitoring with 24/7 heart rate tracking, FDA-cleared medical-grade sensors.',
                icon: '🐕'
              },
              { 
                title: 'Claude 3.5 Sonnet', 
                desc: 'Advanced reasoning for market analysis and signal generation. Real-time sentiment processing.',
                icon: '🧠'
              },
              { 
                title: 'Hyperliquid L1', 
                desc: 'Sub-second execution on decentralized perpetuals. Up to 50x leverage with deep liquidity.',
                icon: '⚡'
              },
            ].map((item, i) => (
              <motion.div 
                key={item.title}
                className="glass rounded-xl p-6"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ scale: 1.02 }}
              >
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-sm text-[#888899]">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <motion.div 
          className="max-w-4xl mx-auto glass rounded-3xl p-12 text-center relative overflow-hidden"
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#00ff88]/10 via-transparent to-[#00ff88]/10" />
          <div className="relative z-10">
            <h2 className="text-4xl font-bold mb-4">Follow the Alpha</h2>
            <p className="text-[#888899] mb-8 max-w-lg mx-auto">
              Get real-time trade alerts and market insights from FABLDOG. 
              When instinct meets intelligence.
            </p>
            <a 
              href="https://twitter.com/fabldog" 
              target="_blank" 
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-[#00ff88] text-black font-semibold hover:bg-[#00ff88]/90 transition-all hover:scale-105"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              Follow @fabldog
            </a>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image src="/fabldog.png" alt="FABLDOG" width={24} height={24} className="rounded" />
            <span className="text-sm text-[#888899]">© 2024 FABLDOG. Powered by instinct.</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-[#888899]">
            <span>Not financial advice</span>
            <span>•</span>
            <span>Trade responsibly</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
