import React, { useState, useMemo } from 'react';
import { AppData } from '../types';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Card } from './UI';
import { PieChart as PieIcon, BarChart as BarIcon, Info } from 'lucide-react';

interface ReportsProps {
  data: AppData;
}

const COLORS = ['#EF4444', '#F59E0B', '#10B981', '#3B82F6', '#8B5CF6'];

export const Reports: React.FC<ReportsProps> = ({ data }) => {
  const [reportType, setReportType] = useState<'status' | 'category' | 'personnel' | 'time'>('status');

  const chartData = useMemo(() => {
    switch (reportType) {
      case 'status': {
        const counts = data.tickets.reduce(
          (acc, t) => {
            if (t.status === 'open') acc.Open++;
            else if (t.status === 'completed' || t.status === 'closed') acc.Completed++;
            else acc.InProgress++;
            return acc;
          },
          { Open: 0, InProgress: 0, Completed: 0 }
        );
        return [
          { name: 'Açık', value: counts.Open },
          { name: 'İşlemde', value: counts.InProgress },
          { name: 'Tamamlandı', value: counts.Completed },
        ];
      }
      case 'category': {
        const counts: Record<string, number> = {};
        data.tickets.forEach(t => {
          counts[t.category] = (counts[t.category] || 0) + 1;
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
      }
      case 'personnel': {
        const counts: Record<string, number> = {};
        // Explicitly type the Map to prevent inference errors
        const staffMap = new Map<string, string>();
        data.staff.forEach(s => staffMap.set(s.id, s.fullName));

        data.tickets.forEach(t => {
          if ((t.status === 'completed' || t.status === 'closed') && t.assignedTo) {
            const name = staffMap.get(t.assignedTo) || 'Bilinmiyor';
            counts[name] = (counts[name] || 0) + 1;
          }
        });
        return Object.entries(counts).map(([name, value]) => ({ name, value }));
      }
      case 'time': {
        const now = new Date();
        const startOfWeek = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay() + 1);
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        
        let weekCount = 0;
        let monthCount = 0;

        data.tickets.forEach(t => {
          if ((t.status === 'completed' || t.status === 'closed') && t.completedAt) {
            const d = new Date(t.completedAt);
            if (d >= startOfWeek) weekCount++;
            if (d >= startOfMonth) monthCount++;
          }
        });

        return [
            { name: 'Bu Hafta', value: weekCount },
            { name: 'Bu Ay', value: monthCount }
        ];
      }
      default:
        return [];
    }
  }, [data, reportType]);

  const explanations = {
    'status': 'Arızaların anlık durum dağılımı. Bekleyen ve biten işleri gösterir.',
    'category': 'Hangi kategoride ne kadar arıza oluştuğunu gösterir.',
    'personnel': 'Teknisyenlerin tamamladığı iş sayıları (Performans).',
    'time': 'Bu hafta ve bu ay tamamlanan toplam iş sayıları.'
  };

  return (
    <div className="h-full flex flex-col space-y-4 animate-in fade-in duration-500">
      <Card className="flex-1 p-6 flex flex-col min-h-[500px]">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              {reportType === 'status' || reportType === 'category' ? <PieIcon className="text-blue-500" /> : <BarIcon className="text-purple-500" />}
              Analiz Raporları
            </h3>
            <p className="text-sm text-gray-500 mt-1 flex items-center gap-1">
               <Info size={14} /> {explanations[reportType]}
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Rapor Türü:</span>
            <select 
              value={reportType} 
              onChange={(e) => setReportType(e.target.value as any)}
              className="block w-48 border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 text-sm"
            >
              <option value="status">Durum Dağılımı</option>
              <option value="category">Kategori Analizi</option>
              <option value="personnel">Personel Performansı</option>
              <option value="time">Dönemsel Performans</option>
            </select>
          </div>
        </div>

        <div className="flex-1 w-full min-h-[350px]">
          <ResponsiveContainer width="100%" height="100%">
            {reportType === 'status' || reportType === 'category' ? (
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            ) : (
              <BarChart
                data={chartData}
                layout={reportType === 'personnel' ? 'vertical' : 'horizontal'}
                margin={{ top: 20, right: 30, left: 40, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                {reportType === 'personnel' ? <XAxis type="number" /> : <XAxis dataKey="name" />}
                {reportType === 'personnel' ? <YAxis dataKey="name" type="category" width={100} /> : <YAxis />}
                <Tooltip cursor={{fill: 'transparent'}} />
                <Legend />
                <Bar dataKey="value" name="Sayı" fill="#8B5CF6" radius={[4, 4, 0, 0]} barSize={50}>
                    {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
};