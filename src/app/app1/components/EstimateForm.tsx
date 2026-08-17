'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    LineChart,
    Line,
} from 'recharts';

// ---------- 表单校验 Schema ----------
const schema = z.object({
    square_footage: z.number().positive('Must be positive'),
    bedrooms: z.number().int().positive(),
    bathrooms: z.number().positive(),
    year_built: z.number().int().min(1900).max(new Date().getFullYear()),
    lot_size: z.number().positive(),
    distance_to_city_center: z.number().nonnegative(),
    school_rating: z.number().min(0).max(10),
});

type FormData = z.infer<typeof schema>;

// ---------- 类型定义 ----------
interface PredictionResult {
    id: string; // 用于 key
    features: FormData;
    price: number;
    timestamp: string;
}

interface EstimateFormProps {
    initialHistory?: PredictionResult[];
}

// ---------- 子组件：预测结果展示（表格 + 图表） ----------
const ResultDisplay = ({ result, history }: { result: PredictionResult | null; history: PredictionResult[] }) => {
    if (!result) return null;

    const priceData = [
        { name: 'Current', price: result.price },
        ...history.slice(1, 9).map((item, idx) => ({
            name: `#${idx + 1}`,
            price: item.price,
        })),
    ];

    // 表格数据（包含特征）
    const tableData = [
        { field: 'Square Footage', value: `${result.features.square_footage.toLocaleString()} sqft` },
        { field: 'Bedrooms', value: result.features.bedrooms },
        { field: 'Bathrooms', value: result.features.bathrooms },
        { field: 'Year Built', value: result.features.year_built },
        { field: 'Lot Size', value: `${result.features.lot_size.toLocaleString()} acres` },
        { field: 'Distance to City Center', value: `${result.features.distance_to_city_center} miles` },
        { field: 'School Rating', value: `${result.features.school_rating}/10` },
        { field: 'Estimated Price', value: `$${result.price.toLocaleString()}` },
    ];

    return (
        <div className="mt-6 space-y-4">
            <h3 className="text-lg font-semibold">Prediction Result</h3>

            {/* 表格展示特征与价格 */}
            <div className="overflow-x-auto bg-white rounded-lg shadow">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th style={{ textAlign: 'left' }} className="px-4 py-2 text-xs font-medium text-gray-500 uppercase">Feature</th>
                            <th style={{ textAlign: 'left' }} className="px-4 py-2 text-xs font-medium text-gray-500 uppercase">Value</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {tableData.map((row) => (
                            <tr key={row.field}>
                                <td style={{ textAlign: 'left' }} className="px-4 py-2 text-sm font-medium text-gray-900">{row.field}</td>
                                <td style={{ textAlign: 'left' }} className="px-4 py-2 text-sm text-gray-700">{row.value}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 图表展示：当前价格 vs 历史价格 */}
            <div className="bg-white p-4 rounded-lg shadow">
                <h4 className="text-md font-medium mb-2">Price Comparison (Current vs Recent)</h4>
                <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={priceData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
                        <Legend />
                        <Bar dataKey="price" fill="#f43f5e" name="Price ($)" />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

// ---------- 子组件：属性对比表格 ----------
const PropertyComparison = ({ history }: { history: PredictionResult[] }) => {
    const [hiddenIds, setHiddenIds] = useState<string[]>([]);
    const visibleHistory = history.filter(item => !hiddenIds.includes(item.id));
    const compareItems = visibleHistory.slice(0, 5);

    const featureRows = [
        { key: 'square_footage', label: 'Square Footage', format: (v: number) => `${v.toLocaleString()} sqft`, higher: true },
        { key: 'bedrooms', label: 'Bedrooms', format: (v: number) => String(v), higher: true },
        { key: 'bathrooms', label: 'Bathrooms', format: (v: number) => String(v), higher: true },
        { key: 'year_built', label: 'Year Built', format: (v: number) => String(v), higher: true },
        { key: 'lot_size', label: 'Lot Size', format: (v: number) => `${v.toLocaleString()} acres`, higher: true },
        { key: 'distance_to_city_center', label: 'Distance to City', format: (v: number) => `${v} miles`, higher: false },
        { key: 'school_rating', label: 'School Rating', format: (v: number) => `${v}/10`, higher: true },
        { key: 'price', label: 'Price', format: (v: number) => `$${v.toLocaleString()}`, higher: false, isPrice: true },
    ];

    const getBestValue = (key: string, higher: boolean) => {
        if (key === 'price') {
            const prices = compareItems.map(item => item.price);
            return higher ? Math.max(...prices) : Math.min(...prices);
        }
        const values = compareItems.map(item => item.features[key as keyof FormData]);
        return higher ? Math.max(...values) : Math.min(...values);
    };

    if (history.length === 0) {
        return (
            <div className="mt-6 bg-white p-4 rounded-lg shadow">
                <h4 className="text-md font-medium mb-2">Compare Properties</h4>
                <p className="text-gray-500 text-sm">No properties to compare yet.</p>
            </div>
        );
    }

    return (
        <div className="mt-6 bg-white p-4 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
                <h4 className="text-md font-medium">Compare Properties</h4>
                <div className="flex gap-2 flex-wrap">
                    {history.slice(0, 8).map((item, idx) => {
                        const isHidden = hiddenIds.includes(item.id);
                        return (
                        <button
                            key={item.id}
                            onClick={() => {
                                setHiddenIds(prev =>
                                    prev.includes(item.id)
                                        ? prev.filter(id => id !== item.id)
                                        : [...prev, item.id]
                                );
                            }}
                            style={{ backgroundColor: isHidden ? '#f3f4f6' : '#3b82f6', color: isHidden ? '#9ca3af' : '#ffffff', borderColor: isHidden ? '#d1d5db' : '#2563eb' }}
                        >
                            {idx === 0 ? 'Current' : `#${idx}`}
                        </button>
                        );
                    })}
                </div>
            </div>
            {compareItems.length === 0 ? (
                <p className="text-gray-500 text-sm text-center py-4">Select properties above to compare.</p>
            ) : (
                <>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-gray-50">
                                <th className="px-3 py-2 font-medium text-gray-700 border"></th>
                                {compareItems.map((item) => {
                                    const historyIdx = history.findIndex(h => h.id === item.id);
                                    return (
                                    <th key={item.id} style={{ textAlign: 'left' }} className="px-3 py-2 font-medium text-gray-600 border min-w-[120px]">
                                        {historyIdx === 0 ? 'Current' : `#${historyIdx}`}
                                       
                                    </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {featureRows.map(row => {
                                const bestVal = getBestValue(row.key, row.higher);
                                return (
                                    <tr key={row.key} className="hover:bg-gray-50">
                                        <td className="px-3 py-2 font-medium text-gray-700 border">{row.label}</td>
                                        {compareItems.map(item => {
                                            const value = row.key === 'price' ? item.price : item.features[row.key as keyof FormData];
                                            const isBest = value === bestVal && compareItems.length > 1;
                                            return (
                                                <td
                                                    key={item.id}
                                                    style={{ textAlign: 'left' }}
                                                    className={`px-3 py-2 border ${
                                                        isBest ? 'bg-green-50 font-bold text-green-700' : 'text-gray-700'
                                                    }`}
                                                >
                                                    {row.format(value)}
                                                    {isBest && <span className="ml-1 text-green-500">✓</span>}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            })}
                            <tr className="hover:bg-gray-50">
                                <td className="px-3 py-2 font-medium text-gray-700 border">Estimated At</td>
                                {compareItems.map(item => {
                                    const date = new Date(item.timestamp);
                                    const formatted = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
                                    return (
                                        <td
                                            key={item.id}
                                            style={{ textAlign: 'left' }}
                                            className="px-3 py-2 border text-gray-700"
                                        >
                                            {formatted}
                                        </td>
                                    );
                                })}
                            </tr>
                        </tbody>
                    </table>
                </div>
                <p className="text-xs text-gray-400 mt-2">✓ indicates best value (highest for ↑ features, lowest for ↓ features)</p>
                </>
            )}
        </div>
    );
};

// ---------- 主组件 ----------
export default function EstimateForm({ initialHistory = [] }: EstimateFormProps) {
    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
        reset,
    } = useForm<FormData>({
        resolver: zodResolver(schema),
    });

    const [currentResult, setCurrentResult] = useState<PredictionResult | null>(null);
    const [history, setHistory] = useState<PredictionResult[]>(initialHistory);

    // 提交表单
    const onSubmit = async (data: FormData) => {
        try {
            const res = await fetch('/api/app1/predict', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });
            if (!res.ok) throw new Error('Prediction failed');
            const json = await res.json();
            const price = json.price;

            const newEntry: PredictionResult = {
                id: crypto.randomUUID(),
                features: data,
                price,
                timestamp: new Date().toISOString(),
            };

            setCurrentResult(newEntry);
            setHistory((prev) => [newEntry, ...prev.slice(0, 19)]); // 保留最近20条

            // 可选：清空表单
            // reset();
        } catch (err) {
            console.error(err);
            alert('Failed to get prediction. Please try again.');
        }
    };

    // 加载时，如果有初始历史，取最新一条作为当前显示（可选）
    useEffect(() => {
        if (initialHistory.length > 0 && !currentResult) {
            setCurrentResult(initialHistory[0]);
        }
    }, [initialHistory]);

    return (
        <div className="grid md:grid-cols-2 gap-8">
            {/* ---------- 左侧：表单 ---------- */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 bg-white p-6 rounded-lg shadow">
                <h2 className="text-xl font-bold mb-4">Enter Property Details</h2>

                {Object.keys(schema.shape).map((field) => {
                    const units: Record<string, string> = {
                        square_footage: 'sqft',
                        bedrooms: '',
                        bathrooms: '',
                        year_built: '',
                        lot_size: 'acres',
                        distance_to_city_center: 'miles',
                        school_rating: '/10',
                    };
                    const unit = units[field] || '';
                    return (
                    <div key={field} style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '12px' }}>
                        <label style={{ minWidth: '180px' }} className="text-sm font-medium text-gray-700 capitalize">
                            {field.replace(/_/g, ' ')}
                        </label>
                        <div style={{ display: 'flex', flex: 1, alignItems: 'center', gap: '8px', maxWidth: '200px' }}>
                            <input
                                {...register(field as keyof FormData, { valueAsNumber: true })}
                                type="number"
                                step="any"
                                style={{ width: '100%', padding: '8px', borderWidth: '1px', borderColor: '#d1d5db', borderRadius: '4px' }}
                            />
                            {unit && <span className="text-sm text-gray-500 whitespace-nowrap">{unit}</span>}
                        </div>
                        {errors[field as keyof FormData] && (
                            <p className="text-red-500 text-sm">
                                {errors[field as keyof FormData]?.message}
                            </p>
                        )}
                    </div>
                    );
                })}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 transition"
                >
                    {isSubmitting ? 'Estimating...' : 'Estimate Price'}
                </button>
            </form>

            {/* ---------- 右侧：结果展示（表格 + 图表） ---------- */}
            <div>
                <ResultDisplay result={currentResult} history={history} />

                {/* 属性对比表格 */}
                <PropertyComparison history={history} />
            </div>
        </div>
    );
}