'use client';

import { useState, useCallback, useEffect } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LabelList,
} from 'recharts';
import { Plus, Trash2 } from 'lucide-react';

// ---------- 类型定义 ----------
interface FeatureSet {
  squareFootage: number;
  bedrooms: number;
  bathrooms: number;
  yearBuilt: number;
  lotSize: number;
  distanceToCityCenter: number;
  schoolRating: number;
}

interface Scenario {
  id: string;
  name: string;
  features: FeatureSet;
  predictedPrice?: number; // 来自后端
  isLoading?: boolean;
  error?: string;
}

// 默认特征值（从数据集中取典型值）
const DEFAULT_FEATURES: FeatureSet = {
  squareFootage: 1800,
  bedrooms: 3,
  bathrooms: 2,
  yearBuilt: 2000,
  lotSize: 7500,
  distanceToCityCenter: 5.0,
  schoolRating: 7.5,
};

// ---------- 子组件：单个场景表单（滑块+数字输入） ----------
const ScenarioForm = ({
  scenario,
  onChange,
  onRemove,
}: {
  scenario: Scenario;
  onChange: (id: string, features: Partial<FeatureSet>) => void;
  onRemove: (id: string) => void;
}) => {
  const { features, id, name, predictedPrice, isLoading, error } = scenario;

  const handleChange = (field: keyof FeatureSet, value: number | string) => {
    if (value === '' || value === null || value === undefined) {
      return;
    }
    const numValue = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(numValue)) return;
    
    let min = 0, max = 10000;
    switch (field) {
      case 'squareFootage': min = 500; max = 3500; break;
      case 'bedrooms': min = 1; max = 6; break;
      case 'bathrooms': min = 1; max = 4; break;
      case 'yearBuilt': min = 1900; max = 2025; break;
      case 'lotSize': min = 1000; max = 15000; break;
      case 'distanceToCityCenter': min = 0; max = 20; break;
      case 'schoolRating': min = 1; max = 10; break;
    }
    const clampedValue = Math.max(min, Math.min(max, numValue));
    onChange(id, { [field]: clampedValue });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow border border-gray-200">
      <div className="flex justify-between items-center mb-2">
        <input
          type="text"
          value={name}
          onChange={(e) => onChange(id, { name: e.target.value } as any)}
          className="font-medium text-gray-800 border-b border-dashed border-gray-300 focus:border-blue-500 outline-none"
          placeholder="Scenario name"
        />
        <button
          onClick={() => onRemove(id)}
          className="text-red-500 hover:text-red-700"
          aria-label="Remove scenario"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="space-y-2">
        {Object.entries(features).map(([key, value]) => {
          const field = key as keyof FeatureSet;
          let min = 0,
            max = 10000,
            step = 1;
          // 自定义每个字段的范围
          switch (field) {
            case 'squareFootage':
              min = 500;
              max = 3500;
              step = 50;
              break;
            case 'bedrooms':
              min = 1;
              max = 6;
              step = 1;
              break;
            case 'bathrooms':
              min = 1;
              max = 4;
              step = 0.5;
              break;
            case 'yearBuilt':
              min = 1900;
              max = 2025;
              step = 1;
              break;
            case 'lotSize':
              min = 1000;
              max = 15000;
              step = 100;
              break;
            case 'distanceToCityCenter':
              min = 0;
              max = 20;
              step = 0.5;
              break;
            case 'schoolRating':
              min = 1;
              max = 10;
              step = 0.5;
              break;
          }
          return (
            <div key={field} className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-600 w-32 capitalize">
                {field.replace(/([A-Z])/g, ' $1').trim()}
              </label>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={value}
                onChange={(e) => handleChange(field, parseFloat(e.target.value))}
                className="flex-1 h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <input
                type="number"
                value={value}
                onChange={(e) => handleChange(field, e.target.value)}
                className="w-20 border rounded px-1 py-0.5 text-sm text-right"
              />
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex justify-between items-center">
        <div>
          {isLoading && <span className="text-sm text-blue-500">Predicting...</span>}
          {error && <span className="text-sm text-red-500">{error}</span>}
          {predictedPrice !== undefined && !isLoading && !error && (
            <span className="text-lg font-bold text-green-600">
              ${predictedPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

// ---------- 主组件 ----------
export default function WhatIfTool() {
  const [scenarios, setScenarios] = useState<Scenario[]>([
    {
      id: crypto.randomUUID(),
      name: 'Baseline',
      features: { ...DEFAULT_FEATURES },
    },
  ]);
  const [error, setError] = useState<string | null>(null);

  // 添加场景
  const addScenario = () => {
    const newScenario: Scenario = {
      id: crypto.randomUUID(),
      name: `Scenario ${scenarios.length + 1}`,
      features: { ...DEFAULT_FEATURES },
    };
    setScenarios([...scenarios, newScenario]);
  };

  // 删除场景
  const removeScenario = (id: string) => {
    if (scenarios.length <= 1) {
      alert('At least one scenario is required.');
      return;
    }
    setScenarios(scenarios.filter((s) => s.id !== id));
  };

  // 更新场景特征
  const updateScenario = (id: string, updates: Partial<FeatureSet>) => {
    setScenarios((prev) =>
      prev.map((s) =>
        s.id === id
          ? { ...s, features: { ...s.features, ...updates } }
          : s
      )
    );
  };

  // 批量预测所有场景
  const predictAll = async () => {
    setError(null);

    // 提取所有特征
    const featuresList = scenarios.map((s) => s.features);
    // 标记加载
    setScenarios((prev) =>
      prev.map((s) => ({ ...s, isLoading: true, error: undefined }))
    );

    try {
      const results = await callBatchPredict(featuresList);
      setScenarios((prev) =>
        prev.map((s, idx) => ({
          ...s,
          predictedPrice: results[idx] ?? undefined,
          isLoading: false,
        }))
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Batch prediction failed');
      setScenarios((prev) =>
        prev.map((s) => ({ ...s, isLoading: false }))
      );
    }
  };

  // 调用后端批量预测 API
  const callBatchPredict = async (featuresList: FeatureSet[]): Promise<number[]> => {
    const payload = { scenarios: featuresList };
    console.log('Sending to API:', JSON.stringify(payload));
    const res = await fetch('/api/app2/whatif', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(text || 'Failed to predict');
    }
    const data = await res.json();
    // 后端返回数组： [price1, price2, ...]
    return data;
  };

  // 自动预测所有场景（当场景数量或特征变化时触发，带防抖）
  // 使用 useEffect 和防抖
  useEffect(() => {
    const timer = setTimeout(() => {
      // 如果所有场景都有预测且特征未变化，可跳过，但简单起见直接重新预测
      predictAll();
    }, 500); // 防抖 500ms

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenarios.map(s => JSON.stringify(s.features)).join(',')]);

  // 准备图表数据
  const chartData = scenarios
    .filter((s) => s.predictedPrice !== undefined && !s.isLoading)
    .map((s) => ({
      name: s.name,
      price: s.predictedPrice,
      id: s.id,
    }));

  return (
    <div className="space-y-6">
      {/* 场景列表 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {scenarios.map((scenario) => (
          <ScenarioForm
            key={scenario.id}
            scenario={scenario}
            onChange={updateScenario}
            onRemove={removeScenario}
          />
        ))}
      </div>

      {/* 操作按钮 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={addScenario}
          className="flex items-center gap-1 bg-gray-200 hover:bg-gray-300 px-3 py-1 rounded"
        >
          <Plus size={16} /> Add Scenario
        </button>
      </div>

      {error && <div className="text-red-500 bg-red-50 p-2 rounded">{error}</div>}

      {/* 图表对比 */}
      {chartData.length > 0 ? (
        <div className="bg-white p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-2">Scenario Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              <Legend />
              <Bar dataKey="price" fill="#3b82f6" name="Predicted Price">
                <LabelList dataKey="price" position="top" formatter={(v) => `$${Number(v).toLocaleString()}`} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-2 text-sm text-gray-500">
            {chartData.length} scenario{chartData.length > 1 ? 's' : ''} displayed.
          </div>
        </div>
      ) : (
        <div className="bg-white p-4 rounded-lg shadow text-gray-500">
          No predictions available. Adjust features or click "Predict All".
        </div>
      )}
    </div>
  );
}