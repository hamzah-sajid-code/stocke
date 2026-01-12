
import React, { useEffect, useRef, memo } from 'react';

interface TradingViewChartProps {
  symbol: string;
  timezone: string;
  compact?: boolean;
}

const TradingViewChart: React.FC<TradingViewChartProps> = ({ symbol, timezone, compact = false }) => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;

    // Use a unique ID including current settings to force fresh mount on timezone/compact switch
    const chartId = `tv_${symbol.replace(/[^a-zA-Z0-9]/g, '_')}_${compact ? 'cmp' : 'std'}`;
    container.current.innerHTML = `<div id="${chartId}" class="w-full h-full"></div>`;

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/tv.js";
    script.type = "text/javascript";
    script.async = true;
    script.onload = () => {
      if (typeof (window as any).TradingView !== 'undefined' && document.getElementById(chartId)) {
        try {
          new (window as any).TradingView.widget({
            "autosize": true,
            "symbol": symbol.includes(':') ? symbol : (symbol.includes('-') ? `BINANCE:${symbol.replace('-', '')}` : `NASDAQ:${symbol}`),
            "interval": "5",
            "timezone": timezone,
            "theme": "dark",
            "style": "3", // Area style
            "locale": "en",
            "toolbar_bg": "#020617",
            "enable_publishing": false,
            "hide_top_toolbar": true,
            "hide_legend": true,
            "hide_side_toolbar": true,
            "save_image": false,
            "container_id": chartId,
            "backgroundColor": "#020617",
            "gridColor": "rgba(30, 41, 59, 0.05)",
            "withdateranges": false,
            "allow_symbol_change": false,
            "details": false,
            "hotlist": false,
            "calendar": false,
            "show_popup_button": false,
            "no_referral_id": true,
            "studies": [],
            "overrides": {
              "mainSeriesProperties.areaStyle.linecolor": "#3b82f6",
              "mainSeriesProperties.areaStyle.color1": "rgba(59, 130, 246, 0.2)",
              "mainSeriesProperties.areaStyle.color2": "rgba(59, 130, 246, 0.0)",
              "mainSeriesProperties.areaStyle.linewidth": 3,
              "paneProperties.background": "#020617",
              "paneProperties.vertGridProperties.color": "rgba(30, 41, 59, 0.05)",
              "paneProperties.horzGridProperties.color": "rgba(30, 41, 59, 0.05)",
              "scalesProperties.textColor": "#64748b",
              "scalesProperties.fontSize": compact ? 9 : 10,
              "scalesProperties.showLeftScale": false,
              "mainSeriesProperties.showPriceLine": true,
              "paneProperties.legendProperties.showLegend": false,
              "paneProperties.topMargin": 10,
              "paneProperties.bottomMargin": 10,
              "mainSeriesProperties.statusViewStyle.showText": false,
              "mainSeriesProperties.statusViewStyle.showExchange": false
            }
          });
        } catch (e) {
          console.error("TradingView init error", e);
        }
      }
    };
    
    container.current.appendChild(script);

    return () => {
      if (container.current) {
        container.current.innerHTML = '';
      }
    };
  }, [symbol, timezone, compact]);

  return (
    <div className="w-full h-full rounded-[1.5rem] overflow-hidden border border-slate-800/60 bg-[#020617] relative group/chart">
      {/* Heavy overlay to mask some interactive labels/brandings if possible via UI/pointer events */}
      <div 
        ref={container} 
        className="w-full h-full pointer-events-none" 
      />
      
      {/* Decorative corner accents to make it look proprietary */}
      <div className="absolute top-2 right-2 flex gap-1 pointer-events-none">
        <div className="w-1 h-1 rounded-full bg-blue-500/20"></div>
        <div className="w-1 h-1 rounded-full bg-blue-500/40 animate-pulse"></div>
      </div>
      
      {/* Soft vignette/gradient to focus on the line */}
      <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/5 rounded-[1.5rem] shadow-[inset_0_0_40px_rgba(0,0,0,0.5)]"></div>
    </div>
  );
};

export default memo(TradingViewChart);
