import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  colorClass?: string;
}

export const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend, colorClass = "text-eco-600 bg-eco-50" }) => {
  return (
    <div className="group bg-white rounded-2xl shadow-sm hover:shadow-lg border border-gray-100 p-6 flex flex-col justify-between transition-all duration-300 relative overflow-hidden">
      {/* Decorative gradient blob */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-gray-50 to-transparent rounded-bl-full opacity-50 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start z-10">
        <div>
          <p className="text-sm font-semibold text-gray-500 mb-1 uppercase tracking-wider">{title}</p>
          <h3 className="text-3xl font-bold text-gray-800 tracking-tight">{value}</h3>
        </div>
        <div className={`p-3 rounded-xl ${colorClass} bg-opacity-20`}>
          <Icon size={24} className={colorClass.split(" ")[0]} />
        </div>
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center gap-2 z-10">
           <span className="text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full border border-emerald-100">
             {trend}
           </span>
        </div>
      )}
    </div>
  );
};