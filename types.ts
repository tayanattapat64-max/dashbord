export interface PaperUsageRecord {
  date: string;
  user_Type: string;
  department: string;
  pages_per_sheet: number | string;
  total_pages: number;
  copies: number;
  sheet_used: number;
}

export interface DashboardStats {
  totalSheetsUsed: number;
  totalRequests: number;
  totalPages: number;
  ecoSavings: number; // Calculated field for saved sheets (theoretical)
  estimatedCost: number; // New: Cost in local currency
  treesSaved: number;    // New: Environmental impact
  co2Saved: number;      // New: kg of CO2 avoided
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface AggregatedData {
  stats: DashboardStats;
  yearlyTrend: ChartDataPoint[];
  departmentUsage: ChartDataPoint[];
  paperEfficiency: ChartDataPoint[]; // 1 vs 2 pages per sheet
  userTypeUsage: ChartDataPoint[];
}