
import React from 'react';
import { StockData } from '../types';
import TradingViewChart from './TradingViewChart';
import { RefreshCw, Trash2, ExternalLink, Activity, BookOpen } from 'lucide-react';

interface StockCardProps {
  stock: StockData;
  isCompact: boolean;
  timezone: string;
  onRemove: (symbol: string) => void;
  onRefresh: (symbol: string) => void;
  isLoading: boolean;
}

const StockCard: React.FC<StockCardProps> = ({ 
  stock, 
  isCompact, 
  timezone, 
  onRemove, 
  onRefresh, 
  isLoading 
}) => {
  const yahooFinanceUrl = `https://finance.yahoo.com/quote/${stock.symbol}`;
  const changePercent = stock.changePercent ?? 0;
  const isPositive = changePercent >= 0;
  const currentPrice = stock.currentPrice ?? 0;

  return (
    <div className={`bg-slate-900/40 backdrop-blur-3xl border border-slate-800/60 rounded-[2.5rem] p-5 shadow-2xl transition-all hover:border-blue-500/40 hover:bg-slate-900/60 group flex flex-col h-full ring-1 ring-inset ring-white/5 ${isCompact ? 'p-4 gap-3' : 'gap-5'}`}>
      
      {/* Header Info */}
      <div className="flex justify-between items-start">
        <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <h3 className={`font-black text-white group-hover:text-blue-400 transition-colors uppercase tracking-tighter leading-none ${isCompact ? 'text-lg' : 'text-2xl'}`}>
              {stock.symbol}
            </h3>
            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${isPositive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
              {isPositive ? '+' : ''}{changePercent.toFixed(2)}%
            </span>
          </div>
          {!isCompact && (
            <p className="text-slate-500 text-xs font-bold mt-1 truncate max-w-[140px] uppercase tracking-wide">
              {stock.companyName || 'Market Instrument'}
            </p>
          )}
        </div>
        
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onRefresh(stock.symbol)}
            disabled={isLoading}
            className="p-1.5 bg-slate-800/80 hover:bg-blue-600 rounded-lg text-slate-400 hover:text-white transition-all active:scale-90"
          >
            <RefreshCw size={12} className={isLoading ? 'animate-spin' : ''} />
          </button>
          <button 
            onClick={() => onRemove(stock.symbol)}
            className="p-1.5 bg-slate-800/80 hover:bg-red-600 rounded-lg text-slate-400 hover:text-white transition-all active:scale-90"
          >
            <Trash2 size={12} />
          </button>
        </div>
      </div>

      {/* Chart Section */}
      <div className={`flex-shrink-0 ${isCompact ? 'h-[140px]' : 'h-[220px]'}`}>
        <TradingViewChart symbol={stock.symbol} timezone={timezone} compact={isCompact} />
      </div>

      {/* Price Data */}
      <div className="flex items-baseline gap-2">
        <span className={`font-black text-white tracking-tighter ${isCompact ? 'text-xl' : 'text-3xl'}`}>
          ${currentPrice > 0 ? currentPrice.toLocaleString(undefined, { minimumFractionDigits: 2 }) : '---'}
        </span>
        {!isCompact && <span className="text-[10px] text-slate-600 font-black tracking-[0.2em] uppercase">USD</span>}
      </div>

      {/* Analysis Section (Hidden in Compact) */}
      {!isCompact && (
        <div className="flex-grow flex flex-col gap-3">
          <div className="bg-slate-950/40 border border-slate-800/50 rounded-2xl p-4 group/insight transition-colors hover:bg-blue-500/5 hover:border-blue-500/10">
            <div className="flex items-center gap-1.5 mb-2">
              <Activity size={12} className="text-blue-400" />
              <span className="text-[9px] font-black text-blue-500/60 uppercase tracking-widest">Market Intel</span>
            </div>
            <p className="text-slate-400 text-[11px] leading-relaxed line-clamp-3 font-semibold">
              {stock.summary || 'Fetching market data...'}
            </p>
          </div>

          {/* GUIDELINE: List web grounding source URLs in the app */}
          {stock.sources && stock.sources.length > 0 && (
            <div className="px-1">
              <div className="flex items-center gap-1.5 mb-2">
                <BookOpen size={10} className="text-slate-500" />
                <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Market Citations</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {stock.sources.slice(0, 3).map((source, idx) => (
                  <a 
                    key={idx}
                    href={source.uri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[9px] text-blue-400/70 hover:text-blue-400 truncate max-w-[140px] transition-colors flex items-center gap-1"
                  >
                    <ExternalLink size={8} />
                    {source.title}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Footer Link */}
      {!isCompact && (
        <div className="pt-2 flex items-center justify-between border-t border-slate-800/50 mt-auto">
          <a 
            href={yahooFinanceUrl} 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-[10px] font-black text-slate-600 hover:text-blue-400 transition-all uppercase tracking-tight"
          >
            <img src="https://s.yimg.com/cv/apiv2/default/201012/yfin_2x.png" className="w-3.5 h-3.5 object-contain grayscale opacity-30 group-hover:grayscale-0 group-hover:opacity-100 transition-all" alt="Y!" />
            Yahoo Finance
            <ExternalLink size={10} />
          </a>
          <span className="text-[9px] font-mono text-slate-800 font-black">SAJID_TERM_01</span>
        </div>
      )}
    </div>
  );
};

export default StockCard;
