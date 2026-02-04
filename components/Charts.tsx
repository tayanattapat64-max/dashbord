import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { ChartDataPoint } from '../types';

// Refined Palette
const COLORS = ['#10b981', '#34d399', '#6ee7b7', '#059669', '#047857', '#065f46'];

interface ChartProps {
  data: ChartDataPoint[];
  title: string;
}

const ChartContainer: React.FC<{ title: string, children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 h-96 flex flex-col hover:shadow-md transition-shadow duration-300">
    <h3 className="text-lg font-bold text-gray-800 mb-6 flex items-center gap-2">
      <span className="w-1 h-5 bg-eco-500 rounded-full"></span>
      {title}
    </h3>
    <div className="flex-1 w-full min-h-0">
      {children}
    </div>
  </div>
);

export const UsageBarChart: React.FC<ChartProps> = ({ data, title }) => (
  <ChartContainer title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
        <XAxis 
          dataKey="name" 
          stroke="#9ca3af" 
          fontSize={11} 
          tickLine={false} 
          axisLine={false} 
          dy={10}
        />
        <YAxis 
          stroke="#9ca3af" 
          fontSize={11} 
          tickLine={false} 
          axisLine={false} 
        />
        <Tooltip 
          cursor={{fill: '#f0fdf4'}}
          contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} 
        />
        <Bar dataKey="value" fill="#10b981" radius={[6, 6, 0, 0]} name="Sheets Used" />
      </BarChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const EfficiencyPieChart: React.FC<ChartProps> = ({ data, title }) => (
  <ChartContainer title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={70}
          outerRadius={100}
          fill="#8884d8"
          paddingAngle={4}
          dataKey="value"
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
          ))}
        </Pie>
        <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
        <Legend verticalAlign="bottom" height={36} iconType="circle" iconSize={8} />
      </PieChart>
    </ResponsiveContainer>
  </ChartContainer>
);

export const TrendLineChart: React.FC<ChartProps> = ({ data, title }) => (
  <ChartContainer title={title}>
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
        <XAxis 
          dataKey="name" 
          stroke="#9ca3af" 
          fontSize={12} 
          tickLine={false} 
          axisLine={false}
          dy={10}
        />
        <YAxis stroke="#9ca3af" fontSize={12} tickLine={false} axisLine={false} />
        <Tooltip contentStyle={{ backgroundColor: '#fff', borderRadius: '12px', border: '1px solid #e5e7eb', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
        <Line 
          type="monotone" 
          dataKey="value" 
          stroke="#059669" 
          strokeWidth={4} 
          dot={{ r: 4, fill: '#fff', strokeWidth: 2, stroke: '#059669' }}
          activeDot={{ r: 7, fill: '#059669', stroke: '#bbf7d0', strokeWidth: 4 }} 
          name="Sheets Used"
        />
      </LineChart>
    </ResponsiveContainer>
  </ChartContainer>
);