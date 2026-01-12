
import React, { useState, useEffect } from 'react';
import { fetchStockInfo } from './services/geminiService';
import { StockData } from './types';
import StockCard from './components/StockCard';
import { 
  Search, Plus, Loader2, 
  AlertCircle, BarChart3, Maximize2, Minimize2, 
  Clock, Globe, Zap, Settings2, Grid, LayoutGrid
} from 'lucide-react';

const App: React.FC = () => {
  const [stocks, setStocks] = useState<StockData[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<string | null>(null);
  
  // Global Settings
  const [isCompact, setIsCompact] = useState(false);
  const [timezone, setTimezone] = useState<'local' | 'America/New_York'>('local');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const localTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

  useEffect(() => {
    const initialSymbols = ['AAPL', 'NVDA', 'TSLA', 'MSFT', 'AMD', 'COIN'];
    const loadInitial = async () => {
      setLoading(true);
      try {
        const results = await Promise.all(initialSymbols.map(sym => fetchStockInfo(sym)));
        setStocks(results);
      } catch (err) {
        console.error(err);
        setError("Market sync delay. Live charts remain active.");
      } finally {
        setLoading(false);
      }
    };
    loadInitial();
  }, []);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(e => console.error(e));
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const handleAddStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const symbol = searchQuery.toUpperCase().trim();
    if (stocks.find(s => s.symbol === symbol)) {
      setError(`Stock ${symbol} is already in your terminal.`);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const data = await fetchStockInfo(symbol);
      setStocks(prev => [data, ...prev]);
      setSearchQuery('');
    } catch (err) {
      const fallbackData: StockData = {
        symbol,
        companyName: "Live Instrument",
        currentPrice: 0,
        change: 0,
        changePercent: 0,
        summary: "Fetching live market context...",
        history: [],
        sources: [],
        lastUpdated: new Date().toLocaleTimeString()
      };
      setStocks(prev => [fallbackData, ...prev]);
      setSearchQuery('');
    } finally {
      setLoading(false);
    }
  };

  const removeStock = (symbol: string) => {
    setStocks(prev => prev.filter(s => s.symbol !== symbol));
  };

  const refreshStock = async (symbol: string) => {
    setRefreshing(symbol);
    try {
      const updatedData = await fetchStockInfo(symbol);
      setStocks(prev => prev.map(s => s.symbol === symbol ? updatedData : s));
    } catch (err) {
      console.error(`Error refreshing ${symbol}:`, err);
    } finally {
      setRefreshing(null);
    }
  };

  return (
    <div className={`min-h-screen bg-[#020617] text-slate-100 flex flex-col transition-all selection:bg-blue-500/30`}>
      {/* Sajid's Pro Navbar */}
      <nav className="border-b border-slate-800/60 bg-slate-950/90 backdrop-blur-3xl sticky top-0 z-50">
        <div className="max-w-[1920px] mx-auto px-4 lg:px-8">
          <div className="flex justify-between items-center h-20 gap-8">
            <div className="flex items-center gap-4 shrink-0">
              <div className="bg-gradient-to-tr from-blue-600 via-blue-500 to-indigo-600 shadow-2xl shadow-blue-500/40 p-2.5 rounded-2xl transform hover:rotate-6 transition-transform">
                <Zap className="text-white fill-current" size={24} />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-black tracking-tighter text-white leading-none">
                  SAJID'S TERMINAL
                </span>
                <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.3em] mt-1.5 opacity-80">
                  Elite Trading Suite
                </span>
              </div>
            </div>

            <form onSubmit={handleAddStock} className="flex-1 max-w-2xl">
              <div className="relative group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-blue-400 transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Ticker Search (e.g., NVDA, BTC-USD, TSLA)..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-900/60 border border-slate-800/80 rounded-[1.25rem] py-3.5 pl-14 pr-14 focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500/40 transition-all text-base font-bold placeholder:text-slate-600 shadow-inner"
                />
                <button 
                  type="submit"
                  disabled={loading || !searchQuery.trim()}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 bg-blue-600 hover:bg-blue-500 text-white p-2 rounded-xl transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-blue-600/20"
                >
                  {loading ? <Loader2 size={20} className="animate-spin" /> : <Plus size={20} />}
                </button>
              </div>
            </form>

            <div className="flex items-center gap-4 shrink-0">
              <button 
                onClick={toggleFullscreen}
                className={`p-3 bg-slate-900 border border-slate-800 rounded-2xl transition-all active:scale-95 group ${isFullscreen ? 'text-blue-400 border-blue-500/30' : 'text-slate-400 hover:text-white hover:border-slate-700'}`}
                title="Toggle Workspace Fullscreen"
              >
                {isFullscreen ? <Minimize2 size={20} /> : <Maximize2 size={20} />}
              </button>
              <div className="h-10 w-px bg-slate-800 mx-1"></div>
              <div className="flex items-center gap-1.5 bg-slate-900/80 border border-slate-800/50 rounded-2xl p-1.5">
                <button 
                  onClick={() => setIsCompact(false)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase transition-all ${!isCompact ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <LayoutGrid size={14} />
                  Grid
                </button>
                <button 
                  onClick={() => setIsCompact(true)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-black uppercase transition-all ${isCompact ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <Grid size={14} />
                  Dense
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Global Dashboard Control Center */}
      <div className="bg-[#020617]/80 backdrop-blur-xl border-b border-slate-900/80 px-8 py-3 sticky top-20 z-40">
        <div className="max-w-[1920px] mx-auto flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <div className="p-1.5 bg-blue-500/10 rounded-lg">
                <Settings2 size={14} className="text-blue-400" />
              </div>
              <span className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">Live Control Panel</span>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-[10px] font-black text-slate-600 uppercase">Sync Clock:</span>
              <div className="flex bg-slate-900/80 rounded-xl p-1 border border-slate-800 shadow-inner">
                <button 
                  onClick={() => setTimezone('local')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${timezone === 'local' ? 'bg-slate-700 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <Clock size={12} /> {localTimezone.split('/').pop()?.replace('_', ' ')}
                </button>
                <button 
                  onClick={() => setTimezone('America/New_York')}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[10px] font-black transition-all ${timezone === 'America/New_York' ? 'bg-slate-700 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  <Globe size={12} /> Wall St (ET)
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="flex flex-col items-end">
              <span className="text-[10px] font-black text-slate-600 uppercase">Active Feeds</span>
              <span className="text-sm font-black text-blue-400 tracking-tighter">{stocks.length} Instruments</span>
            </div>
            <div className="h-8 w-px bg-slate-900"></div>
            <div className="flex items-center gap-3 bg-green-500/5 border border-green-500/10 px-4 py-1.5 rounded-full">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_12px_rgba(34,197,94,0.6)]"></div>
              <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">Market Link: Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Trading Floor */}
      <main className="max-w-[1920px] mx-auto w-full flex-grow p-6 lg:p-10">
        {error && (
          <div className="mb-8 flex items-center justify-between bg-red-500/10 border border-red-500/20 text-red-400 px-6 py-4 rounded-2xl text-sm font-bold shadow-2xl animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-center gap-3">
              <AlertCircle size={18} />
              {error}
            </div>
            <button onClick={() => setError(null)} className="p-1 hover:bg-white/10 rounded-lg transition-colors">✕</button>
          </div>
        )}

        {stocks.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center py-48 bg-slate-900/10 border-2 border-dashed border-slate-800/40 rounded-[4rem] text-center shadow-inner group">
            <div className="bg-slate-900/80 p-10 rounded-[2.5rem] mb-8 border border-slate-800 shadow-2xl transform group-hover:scale-110 transition-transform duration-500">
              <BarChart3 className="text-blue-500/40" size={80} />
            </div>
            <h3 className="text-4xl font-black text-white tracking-tighter mb-4">Command Center Empty</h3>
            <p className="text-slate-500 max-w-lg text-lg font-medium leading-relaxed px-6">
              Welcome back, <span className="text-blue-400 font-black">Sajid</span>. Initialize your market terminal by searching for a ticker above.
            </p>
            <div className="mt-8 flex gap-3">
              {['NVDA', 'AAPL', 'BTC-USD'].map(tag => (
                <button 
                  key={tag}
                  onClick={() => { setSearchQuery(tag); }}
                  className="px-4 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs font-black text-slate-500 hover:text-blue-400 hover:border-blue-400/30 transition-all"
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className={`grid gap-8 transition-all duration-700 ${
            isCompact 
            ? 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-8' 
            : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5'
          }`}>
            {stocks.map((stock) => (
              <div key={stock.symbol} className="animate-in fade-in zoom-in-95 duration-500">
                <StockCard 
                  stock={stock} 
                  isCompact={isCompact}
                  timezone={timezone === 'local' ? localTimezone : timezone}
                  onRemove={removeStock}
                  onRefresh={refreshStock}
                  isLoading={refreshing === stock.symbol}
                />
              </div>
            ))}
            
            {loading && (
              Array.from({ length: isCompact ? 8 : 4 }).map((_, i) => (
                <div key={i} className={`bg-slate-900/10 border border-slate-800 rounded-[2.5rem] animate-pulse flex flex-col p-6 gap-6 ${isCompact ? 'h-[280px]' : 'h-[500px]'}`}>
                  <div className="flex justify-between">
                    <div className="h-8 w-1/3 bg-slate-800/60 rounded-xl"></div>
                    <div className="h-8 w-8 bg-slate-800/60 rounded-xl"></div>
                  </div>
                  <div className="flex-grow bg-slate-800/20 rounded-3xl border border-slate-800/30"></div>
                  <div className="h-10 w-1/2 bg-slate-800/60 rounded-xl"></div>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      {/* Sajid's Power Footer */}
      <footer className="border-t border-slate-900/80 bg-slate-950/80 backdrop-blur-3xl px-10 py-10 mt-auto">
        <div className="max-w-[1920px] mx-auto flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-12">
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] mb-1">Terminal Master</span>
              <span className="text-lg font-black text-blue-400">SAJID</span>
            </div>
            <div className="h-12 w-px bg-slate-900"></div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] mb-1">Architecture</span>
              <span className="text-sm font-black text-slate-300">HFT Optimized</span>
            </div>
            <div className="h-12 w-px bg-slate-900"></div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-slate-600 uppercase tracking-[0.4em] mb-1">Data Engine</span>
              <span className="text-sm font-black text-slate-300 italic">Yahoo Finance Insight</span>
            </div>
          </div>
          
          <div className="text-center">
            <p className="text-slate-600 text-[11px] font-black tracking-[0.2em] mb-3 uppercase">
              Private Trading Infrastructure • Authorized Access Only
            </p>
            <div className="flex justify-center gap-1.5">
              {[1, 2, 3, 4, 5].map(i => <div key={i} className={`w-1 h-1 rounded-full ${i === 1 ? 'bg-blue-500 animate-pulse' : 'bg-slate-800'}`}></div>)}
            </div>
          </div>
          
          <div className="flex flex-col items-end gap-2">
            <div className="flex gap-2">
               <span className="px-3 py-1 bg-slate-900 border border-slate-800 rounded-lg text-[10px] font-black text-slate-500 uppercase tracking-widest">Ver 4.1.0</span>
               <span className="px-3 py-1 bg-blue-600/10 border border-blue-600/20 rounded-lg text-[10px] font-black text-blue-400 uppercase tracking-widest">Stable</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
