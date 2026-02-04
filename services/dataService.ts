import Papa from 'papaparse';
import { PaperUsageRecord, AggregatedData, ChartDataPoint } from '../types';

const CSV_URL = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vRllwVqz9szDLjQRVJsVHLyibmHn52YCtCz977DyGp4ITSPG5gcoZQeddb9LGSAqxe113CbTubaMS7H/pub?gid=0&single=true&output=csv';

// Constants for calculations
const COST_PER_SHEET = 0.50; // THB (Example rate)
const SHEETS_PER_TREE = 8333; // Standard approximation
const CO2_PER_SHEET_KG = 0.0045; // ~4.5g per sheet

// Robust header mapping
const normalizeHeader = (header: string): string => {
  const clean = header.toLowerCase().trim().replace(/[\s_]+/g, '');
  
  if (clean.includes('date') || clean === 'วันที่') return 'date';
  if (clean.includes('usertype') || clean === 'ประเภทผู้ใช้') return 'user_Type';
  if (clean.includes('department') || clean === 'แผนก') return 'department';
  if (clean.includes('pagespersheet') || clean.includes('หน้าต่อแผ่น')) return 'pages_per_sheet';
  if (clean.includes('totalpages') || clean.includes('หน้าทั้งหมด')) return 'total_pages';
  if (clean.includes('copies') || clean.includes('จำนวนชุด')) return 'copies';
  if (clean.includes('sheetused') || clean.includes('กระดาษที่ใช้') || clean.includes('sheetsused')) return 'sheet_used';
  
  return header.trim();
};

export const getYearFromDate = (dateStr: string | number): string => {
  if (!dateStr) return 'Unknown';
  const str = String(dateStr).trim();
  
  const dateObj = new Date(str);
  if (!isNaN(dateObj.getTime()) && dateObj.getFullYear() > 2000) {
    return dateObj.getFullYear().toString();
  }

  const ddmmyyyy = str.match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})/);
  if (ddmmyyyy && ddmmyyyy[3]) {
    return ddmmyyyy[3];
  }

  const yearMatch = str.match(/(20\d{2})/);
  if (yearMatch) {
    return yearMatch[1];
  }
  
  return 'Unknown';
};

// Changed return type to include rawData for client-side filtering
export const fetchPaperData = async (): Promise<{ rawData: PaperUsageRecord[], initialStats: AggregatedData }> => {
  try {
    const response = await fetch(CSV_URL);
    if (!response.ok) {
      throw new Error(`Failed to fetch CSV: ${response.statusText}`);
    }
    const csvText = await response.text();

    return new Promise((resolve, reject) => {
      Papa.parse<PaperUsageRecord>(csvText, {
        header: true,
        skipEmptyLines: 'greedy',
        dynamicTyping: true, 
        transformHeader: normalizeHeader,
        complete: (results) => {
          const validData = results.data.filter(item => 
            item.date || (item.sheet_used !== undefined && item.sheet_used !== null)
          );
          
          const initialStats = processData(validData);
          resolve({ rawData: validData, initialStats });
        },
        error: (error: Error) => {
          reject(error);
        },
      });
    });
  } catch (error) {
    console.error("Error fetching data:", error);
    throw error;
  }
};

// Exported for reuse in App.tsx for filtering
export const processData = (data: PaperUsageRecord[]): AggregatedData => {
  // 1. Calculate Header Stats
  const totalSheetsUsed = data.reduce((sum, item) => sum + (Number(item.sheet_used) || 0), 0);
  const totalPages = data.reduce((sum, item) => sum + (Number(item.total_pages) || 0), 0);
  const totalRequests = data.length;
  const ecoSavings = Math.max(0, totalPages - totalSheetsUsed);

  // New Impact Calculations
  const estimatedCost = totalSheetsUsed * COST_PER_SHEET;
  const treesSaved = ecoSavings / SHEETS_PER_TREE;
  const co2Saved = ecoSavings * CO2_PER_SHEET_KG;

  // 2. Yearly Trend
  const yearlyMap = new Map<string, number>();
  data.forEach(item => {
    const year = getYearFromDate(item.date);
    if (year !== 'Unknown') {
        const current = yearlyMap.get(year) || 0;
        yearlyMap.set(year, current + (Number(item.sheet_used) || 0));
    }
  });

  const yearlyTrend: ChartDataPoint[] = Array.from(yearlyMap.entries())
    .map(([year, value]) => ({ name: year, value }))
    .sort((a, b) => Number(a.name) - Number(b.name));

  // 3. Department Usage
  const deptMap = new Map<string, number>();
  data.forEach(item => {
    const rawDept = item.department ? String(item.department).trim() : 'Unknown';
    const dept = rawDept === '' ? 'Unknown' : rawDept;
    
    const current = deptMap.get(dept) || 0;
    deptMap.set(dept, current + (Number(item.sheet_used) || 0));
  });

  const departmentUsage: ChartDataPoint[] = Array.from(deptMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .filter(item => item.value > 0);

  // 4. Efficiency (1 vs 2 pages per sheet)
  const efficiencyMap = new Map<string, number>();
  data.forEach(item => {
    const pps = String(item.pages_per_sheet).trim();
    const key = (pps === '2' || pps === '2.0') ? '2 Pages/Sheet' : '1 Page/Sheet';
    
    const current = efficiencyMap.get(key) || 0;
    efficiencyMap.set(key, current + (Number(item.sheet_used) || 0));
  });

  const paperEfficiency: ChartDataPoint[] = Array.from(efficiencyMap.entries())
    .map(([name, value]) => ({ name, value }));

  // 5. User Type Usage
  const userTypeMap = new Map<string, number>();
  data.forEach(item => {
    const rawType = item.user_Type ? String(item.user_Type).trim() : 'Other';
    const type = rawType === '' ? 'Other' : rawType;
    
    const current = userTypeMap.get(type) || 0;
    userTypeMap.set(type, current + (Number(item.sheet_used) || 0));
  });

  const userTypeUsage: ChartDataPoint[] = Array.from(userTypeMap.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .filter(item => item.value > 0);

  return {
    stats: {
      totalSheetsUsed,
      totalRequests,
      totalPages,
      ecoSavings,
      estimatedCost,
      treesSaved,
      co2Saved
    },
    yearlyTrend,
    departmentUsage,
    paperEfficiency,
    userTypeUsage
  };
};