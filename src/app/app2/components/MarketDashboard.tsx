'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ChevronDown, ChevronUp, Filter, Download } from 'lucide-react';

// ============== 类型定义 ==============
interface Property {
  id: number;
  square_footage: number;
  bedrooms: number;
  bathrooms: number;
  year_built: number;
  lot_size: number;
  distance_to_city_center: number;
  school_rating: number;
  price: number;
}

interface Stats {
  totalListings: number;
  averagePrice: number;
  medianPrice: number;
  priceDistribution: { range: string; count: number }[];
  properties: Property[]; // 用于表格展示
}

interface Filters {
  minBedrooms: number;
  maxBedrooms: number;
  minYear: number;
  maxYear: number;
  minSqft: number;
  maxSqft: number;
  minPrice?: number;
  maxPrice?: number;
}

interface MarketDashboardProps {
  initialStats: Stats | null;
}

// ============== 子组件 ==============

/** 统计卡片 */
const StatsCards = ({ stats }: { stats: Stats }) => (
  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
    <div className="bg-white p-4 rounded-lg shadow">
      <p className="text-sm text-gray-500">Total Listings</p>
      <p className="text-2xl font-bold">{stats.totalListings}</p>
    </div>
    <div className="bg-white p-4 rounded-lg shadow">
      <p className="text-sm text-gray-500">Average Price</p>
      <p className="text-2xl font-bold">${stats.averagePrice.toLocaleString()}</p>
    </div>
    <div className="bg-white p-4 rounded-lg shadow">
      <p className="text-sm text-gray-500">Median Price</p>
      <p className="text-2xl font-bold">${stats.medianPrice.toLocaleString()}</p>
    </div>
  </div>
);

/** 过滤器栏 */
const FilterBar = ({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (newFilters: Partial<Filters>) => void;
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    onChange({ [name]: Number(value) });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow flex flex-wrap gap-4 items-end">
      <div>
        <label className="block text-sm text-gray-600">Bedrooms</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="minBedrooms"
            value={filters.minBedrooms}
            onChange={handleChange}
            className="w-16 border rounded p-1"
            min={0}
          />
          <span>–</span>
          <input
            type="number"
            name="maxBedrooms"
            value={filters.maxBedrooms}
            onChange={handleChange}
            className="w-16 border rounded p-1"
            min={0}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-600">Year Built</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="minYear"
            value={filters.minYear}
            onChange={handleChange}
            className="w-20 border rounded p-1"
            min={1900}
          />
          <span>–</span>
          <input
            type="number"
            name="maxYear"
            value={filters.maxYear}
            onChange={handleChange}
            className="w-20 border rounded p-1"
            max={new Date().getFullYear()}
          />
        </div>
      </div>

      <div>
        <label className="block text-sm text-gray-600">Square Footage</label>
        <div className="flex items-center gap-2">
          <input
            type="number"
            name="minSqft"
            value={filters.minSqft}
            onChange={handleChange}
            className="w-20 border rounded p-1"
            min={0}
          />
          <span>–</span>
          <input
            type="number"
            name="maxSqft"
            value={filters.maxSqft}
            onChange={handleChange}
            className="w-20 border rounded p-1"
            min={0}
          />
        </div>
      </div>

      <button
        onClick={() =>
          onChange({
            minBedrooms: 0,
            maxBedrooms: 5,
            minYear: 1900,
            maxYear: new Date().getFullYear(),
            minSqft: 0,
            maxSqft: 10000,
          })
        }
        className="bg-gray-200 px-3 py-1 rounded hover:bg-gray-300"
      >
        Reset
      </button>
    </div>
  );
};

/** 可排序/过滤的数据表格 */
const DataTable = ({ properties }: { properties: Property[] }) => {
  const [sortField, setSortField] = useState<keyof Property | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [filterText, setFilterText] = useState('');

  const sortedData = useMemo(() => {
    let data = [...properties];
    if (filterText) {
      data = data.filter((p) =>
        Object.values(p).some((val) =>
          String(val).toLowerCase().includes(filterText.toLowerCase())
        )
      );
    }
    if (sortField) {
      data.sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    return data;
  }, [properties, sortField, sortDirection, filterText]);

  const handleSort = (field: keyof Property) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const columns: { key: keyof Property; label: string }[] = [
    { key: 'price', label: 'Price' },
    { key: 'square_footage', label: 'Sq Ft' },
    { key: 'bedrooms', label: 'Beds' },
    { key: 'bathrooms', label: 'Baths' },
    { key: 'year_built', label: 'Year Built' },
    { key: 'school_rating', label: 'School Rating' },
    { key: 'distance_to_city_center', label: 'Distance' },
  ];

  return (
    <div>
      <div className="mb-2">
        <input
          type="text"
          placeholder="Filter any field..."
          value={filterText}
          onChange={(e) => setFilterText(e.target.value)}
          className="border rounded p-1 w-full"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => handleSort(col.key)}
                  className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                >
                  <div className="flex items-center gap-1">
                    {col.label}
                    {sortField === col.key &&
                      (sortDirection === 'asc' ? <ChevronUp size={14} /> : <ChevronDown size={14} />)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedData.map((property) => (
              <tr key={property.id} className="hover:bg-gray-50">
                <td className="px-4 py-2 text-sm">${property.price.toLocaleString()}</td>
                <td className="px-4 py-2 text-sm">{property.square_footage}</td>
                <td className="px-4 py-2 text-sm">{property.bedrooms}</td>
                <td className="px-4 py-2 text-sm">{property.bathrooms}</td>
                <td className="px-4 py-2 text-sm">{property.year_built}</td>
                <td className="px-4 py-2 text-sm">{property.school_rating}</td>
                <td className="px-4 py-2 text-sm">{property.distance_to_city_center}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// ============== 主组件 ==============
export default function MarketDashboard({ initialStats }: MarketDashboardProps) {
  const [stats, setStats] = useState<Stats | null>(initialStats);
  const [filters, setFilters] = useState<Filters>({
    minBedrooms: 0,
    maxBedrooms: 5,
    minYear: 1900,
    maxYear: new Date().getFullYear(),
    minSqft: 0,
    maxSqft: 10000,
  });
  const [loading, setLoading] = useState(false);
  const initialMounted = useRef(false);

  // 当过滤器变化时，重新获取数据（仅在用户交互后触发，不在初始渲染时触发）
  useEffect(() => {
    // 跳过初始挂载时的空条件场景
    if (!initialMounted.current) {
      initialMounted.current = true;
      return;
    }

    const fetchFilteredStats = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams({
          minBedrooms: filters.minBedrooms.toString(),
          maxBedrooms: filters.maxBedrooms.toString(),
          minYear: filters.minYear.toString(),
          maxYear: filters.maxYear.toString(),
          minSqft: filters.minSqft.toString(),
          maxSqft: filters.maxSqft.toString(),
        });

        const response = await fetch(`/api/app2/stats?${params.toString()}`);
        
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        } else {
          const errorText = await response.text();
          console.error('Failed to fetch filtered stats:', response.status, errorText);
        }
      } catch (err) {
        console.error('Failed to update stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredStats();
  }, [filters]);

  const handleFilterChange = (newFilters: Partial<Filters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  // 颜色
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF'];

  if (!stats) {
    return (
      <div className="flex justify-center items-center py-12">
        <p className="text-gray-500">Unable to load market statistics. Please check if the backend server is running.</p>
      </div>
    );
  }

  const handleExport = async (format: 'csv' | 'pdf') => {
    try {
      // 调用 Next.js API 代理（或直接调用 Java 后端）
      const res = await fetch(`/api/app2/export/${format}`, {
        method: 'GET',
      });
      if (!res.ok) throw new Error('Export failed');

      // 获取二进制数据
      const blob = await res.blob();
      // 创建下载链接
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `properties.${format}`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export error:', err);
      alert('Failed to export data');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-end gap-2 mb-4">
        <button
          onClick={() => handleExport('csv')}
          className="flex items-center gap-1 bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700"
        >
          <Download size={16} /> CSV
        </button>
        <button
          onClick={() => handleExport('pdf')}
          className="flex items-center gap-1 bg-red-600 text-white px-3 py-1 rounded hover:bg-red-700"
        >
          <Download size={16} /> PDF
        </button>
      </div>
      <br/>
      <FilterBar filters={filters} onChange={handleFilterChange} />

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500" />
        </div>
      ) : (
        <>
          <StatsCards stats={stats} />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 价格分布图 */}
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-2">Price Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.priceDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="range" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* 饼图（示例：按卧室数分布） */}
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-medium mb-2">Bedroom Distribution</h3>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    dataKey="count"
                    data={Object.entries(
                      stats.properties.reduce<Record<number, number>>((acc, p) => {
                        acc[p.bedrooms] = (acc[p.bedrooms] || 0) + 1;
                        return acc;
                      }, {})
                    ).map(([bed, count]) => ({ name: `${bed} beds`, count }))}
                    label
                    cx="50%"
                    cy="50%"
                  >
                    {stats.properties.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* 数据表格 */}
          <div className="bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-medium mb-2">Property Listings</h3>
            <DataTable properties={stats.properties} />
          </div>
        </>
      )}
    </div>
  );

}