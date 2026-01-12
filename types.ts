
export interface PricePoint {
  time: string;
  price: number;
}

export interface StockData {
  symbol: string;
  companyName: string;
  currentPrice: number;
  change: number;
  changePercent: number;
  summary: string;
  history: PricePoint[];
  sources: { title: string; uri: string }[];
  lastUpdated: string;
}

export interface GroundingChunk {
  web?: {
    uri: string;
    title: string;
  };
}
