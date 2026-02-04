import React, { useEffect, useState, useMemo } from 'react';
import Papa from 'papaparse';
import { fetchPaperData, processData, getYearFromDate } from './services/dataService';
import { AggregatedData, PaperUsageRecord } from './types';
import { StatsCard } from './components/StatsCard';
import { UsageBarChart, EfficiencyPieChart, TrendLineChart } from './components/Charts';
import { 
  Printer, 
  FileText, 
  TreeDeciduous, 
  TrendingUp, 
  AlertCircle, 
  Filter, 
  X,
  Coins,
  Leaf,
  CloudRain,
  Award,
  Download
} from 'lucide-react';

const App: React.FC = () => {
  const [rawData, setRawData] = useState<PaperUsageRecord[]>([]);
  const [fullyFilteredStats, setFullyFilteredStats] = useState<AggregatedData | null>(null);
  const [trendStats, setTrendStats] = useState<AggregatedData | null>(null);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters State
  const [filters, setFilters] = useState({
    year: '',
    department: '',
    userType: ''
  });

  // Load Initial Data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const { rawData, initialStats } = await fetchPaperData();
        setRawData(rawData);
        setFullyFilteredStats(initialStats);
        setTrendStats(initialStats);
        setError(null);
      } catch (err) {
        setError("Failed to load dashboard data. Please check your internet connection.");
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // Compute Options for Dropdowns
  const options = useMemo(() => {
    const years = new Set<string>();
    const departments = new Set<string>();
    const userTypes = new Set<string>();

    rawData.forEach(item => {
      const y = getYearFromDate(item.date);
      if (y !== 'Unknown') years.add(y);
      if (item.department) departments.add(item.department.trim());
      if (item.user_Type) userTypes.add(item.user_Type.trim());
    });

    return {
      years: Array.from(years).sort().reverse(),
      departments: Array.from(departments).sort(),
      userTypes: Array.from(userTypes).sort()
    };
  }, [rawData]);

  // Handle Filtering
  useEffect(() => {
    if (rawData.length === 0) return;

    // 1. Strict Filtering
    const strictData = rawData.filter(item => {
      const itemYear = getYearFromDate(item.date);
      const matchYear = filters.year ? itemYear === filters.year : true;
      const matchDept = filters.department ? (item.department?.trim() === filters.department) : true;
      const matchType = filters.userType ? (item.user_Type?.trim() === filters.userType) : true;
      return matchYear && matchDept && matchType;
    });

    // 2. Trend Filtering (Ignore Year)
    const trendData = rawData.filter(item => {
      const matchDept = filters.department ? (item.department?.trim() === filters.department) : true;
      const matchType = filters.userType ? (item.user_Type?.trim() === filters.userType) : true;
      return matchDept && matchType;
    });

    setFullyFilteredStats(processData(strictData));
    setTrendStats(processData(trendData));

  }, [filters, rawData]);

  const resetFilters = () => {
    setFilters({ year: '', department: '', userType: '' });
  };

  const handleExportCSV = () => {
    if (rawData.length === 0) return;

    // Filter data based on current filters to match what user sees
    const dataToExport = rawData.filter(item => {
      const itemYear = getYearFromDate(item.date);
      const matchYear = filters.year ? itemYear === filters.year : true;
      const matchDept = filters.department ? (item.department?.trim() === filters.department) : true;
      const matchType = filters.userType ? (item.user_Type?.trim() === filters.userType) : true;
      return matchYear && matchDept && matchType;
    });

    if (dataToExport.length === 0) {
      alert("No data available to export with current filters.");
      return;
    }

    const csv = Papa.unparse(dataToExport);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ecoprint_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasActiveFilters = filters.year || filters.department || filters.userType;

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-eco-200 border-t-eco-600 rounded-full animate-spin"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
            <TreeDeciduous className="text-eco-600" size={24} />
          </div>
        </div>
        <p className="text-gray-500 font-medium mt-6 animate-pulse">Analyzing Paper Usage...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-red-100 max-w-md w-full text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="w-8 h-8 text-red-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Error Loading Data</h2>
          <p className="text-gray-500 mb-6">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="bg-eco-600 hover:bg-eco-700 text-white px-8 py-3 rounded-xl font-medium transition-all shadow-lg hover:shadow-eco-200/50"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  // Helper for top departments
  const topDepartments = fullyFilteredStats?.departmentUsage.slice(0, 3) || [];

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans text-gray-900 pb-12">
      {/* Modern Glassy Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-eco-400 to-eco-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-eco-200">
              <TreeDeciduous size={22} strokeWidth={2.5} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight leading-none">EcoPrint</h1>
              <span className="text-xs font-medium text-eco-600 tracking-wider uppercase">Analytics Dashboard</span>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-xs font-medium px-3 py-1 bg-gray-100 rounded-full text-gray-500">
              Last Updated: {new Date().toLocaleDateString()}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Intro & Filter Bar */}
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Overview</h2>
            <p className="text-gray-500">Track paper consumption, analyze trends, and monitor environmental impact across the organization.</p>
          </div>
          
          {/* Filter Component */}
          <div className="bg-white p-2 rounded-2xl shadow-sm border border-gray-200 flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-2 text-gray-400 border-r border-gray-100">
              <Filter size={18} />
              <span className="text-sm font-medium">Filter</span>
            </div>
            
            <select 
              className="bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm rounded-lg px-3 py-2 border-transparent focus:ring-2 focus:ring-eco-500 focus:outline-none transition-colors cursor-pointer"
              value={filters.year}
              onChange={(e) => setFilters({...filters, year: e.target.value})}
            >
              <option value="">All Years</option>
              {options.years.map(y => <option key={y} value={y}>{y}</option>)}
            </select>

            <select 
              className="bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm rounded-lg px-3 py-2 border-transparent focus:ring-2 focus:ring-eco-500 focus:outline-none transition-colors cursor-pointer max-w-[150px]"
              value={filters.department}
              onChange={(e) => setFilters({...filters, department: e.target.value})}
            >
              <option value="">All Departments</option>
              {options.departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>

            <select 
              className="bg-gray-50 hover:bg-gray-100 text-gray-700 text-sm rounded-lg px-3 py-2 border-transparent focus:ring-2 focus:ring-eco-500 focus:outline-none transition-colors cursor-pointer"
              value={filters.userType}
              onChange={(e) => setFilters({...filters, userType: e.target.value})}
            >
              <option value="">All Users</option>
              {options.userTypes.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
            
            <div className="flex items-center gap-2 ml-auto md:ml-0">
               {hasActiveFilters && (
                <button 
                  onClick={resetFilters}
                  className="flex items-center gap-1 text-xs font-medium text-red-500 hover:text-red-600 bg-red-50 hover:bg-red-100 px-3 py-2 rounded-lg transition-colors"
                >
                  <X size={14} />
                  Clear Filter
                </button>
              )}
              
              <button
                onClick={handleExportCSV}
                className="flex items-center gap-1 text-xs font-medium text-eco-600 hover:text-eco-700 bg-eco-50 hover:bg-eco-100 px-3 py-2 rounded-lg transition-colors border border-eco-100"
                title="Export filtered data to CSV"
              >
                <Download size={14} />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Primary Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="Total Sheets Used" 
            value={fullyFilteredStats?.stats.totalSheetsUsed.toLocaleString() || '0'} 
            icon={Printer} 
            colorClass="text-emerald-600 bg-emerald-50"
          />
          <StatsCard 
            title="Estimated Cost (THB)" 
            value={`฿${(fullyFilteredStats?.stats.estimatedCost || 0).toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`} 
            icon={Coins} 
            colorClass="text-amber-600 bg-amber-50"
          />
          <StatsCard 
            title="Eco Sheets Saved" 
            value={fullyFilteredStats?.stats.ecoSavings.toLocaleString() || '0'} 
            icon={TreeDeciduous} 
            trend="Impact"
            colorClass="text-teal-600 bg-teal-50"
          />
           <StatsCard 
            title="Total Content Pages" 
            value={fullyFilteredStats?.stats.totalPages.toLocaleString() || '0'} 
            icon={TrendingUp} 
            colorClass="text-violet-600 bg-violet-50"
          />
        </div>

        {/* Environmental Impact Details Section */}
        <div className="bg-gradient-to-r from-eco-600 to-emerald-700 rounded-3xl p-8 text-white shadow-xl overflow-hidden relative">
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div>
              <h3 className="text-2xl font-bold mb-2">Environmental Contribution</h3>
              <p className="text-eco-100 max-w-md">By using 2-sided printing (Duplex), your organization has achieved these tangible savings.</p>
            </div>
            <div className="flex gap-8 md:gap-12 text-center">
              <div className="flex flex-col items-center gap-2">
                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
                  <Leaf size={32} className="text-white" />
                </div>
                <div>
                  <div className="text-3xl font-bold">{(fullyFilteredStats?.stats.treesSaved || 0).toFixed(2)}</div>
                  <div className="text-xs text-eco-100 uppercase tracking-wider font-semibold">Trees Saved</div>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm">
                  <CloudRain size={32} className="text-white" />
                </div>
                <div>
                  <div className="text-3xl font-bold">{(fullyFilteredStats?.stats.co2Saved || 0).toFixed(1)} <span className="text-lg">kg</span></div>
                  <div className="text-xs text-eco-100 uppercase tracking-wider font-semibold">CO2 Avoided</div>
                </div>
              </div>
            </div>
          </div>
          {/* Decorative background circles */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-white opacity-5 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 bg-emerald-400 opacity-10 rounded-full blur-3xl"></div>
        </div>

        {/* Charts & Top Usage Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Main Trend Chart */}
          <div className="lg:col-span-8">
            <TrendLineChart 
              data={trendStats?.yearlyTrend || []} 
              title={filters.year ? "Usage Trend (Global History)" : "Usage Trend Over Time"} 
            />
          </div>
          
          {/* Top Spenders Widget + Pie Chart */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            {/* Top Spenders Widget */}
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Award className="text-amber-500" size={20} />
                Top Usage Departments
              </h3>
              <div className="space-y-4">
                {topDepartments.map((dept, index) => (
                  <div key={dept.name} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                     <div className="flex items-center gap-3">
                       <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                         index === 0 ? 'bg-amber-100 text-amber-700' : 
                         index === 1 ? 'bg-gray-200 text-gray-600' : 
                         'bg-orange-100 text-orange-700'
                       }`}>
                         {index + 1}
                       </div>
                       <span className="font-medium text-gray-700 truncate max-w-[120px]">{dept.name}</span>
                     </div>
                     <span className="font-bold text-gray-900">{dept.value.toLocaleString()} <span className="text-xs text-gray-500 font-normal">sheets</span></span>
                  </div>
                ))}
                {topDepartments.length === 0 && <p className="text-gray-400 text-sm">No data available</p>}
              </div>
            </div>

            {/* Pie Chart */}
            <div className="h-64">
              <EfficiencyPieChart 
                data={fullyFilteredStats?.paperEfficiency || []} 
                title="Efficiency (2-Sided)" 
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <UsageBarChart 
            data={fullyFilteredStats?.departmentUsage || []} 
            title="Usage by Department" 
          />
          <UsageBarChart 
            data={fullyFilteredStats?.userTypeUsage || []} 
            title="Usage by User Type" 
          />
        </div>
      </main>
    </div>
  );
};

export default App;