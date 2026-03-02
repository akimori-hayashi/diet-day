'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  calculateDiet,
  validateInput,
  CalculationInput,
  CalculationResult,
  Gender,
} from '@/lib/calculations';
import ResultDisplay from '@/components/ResultDisplay';

interface FormData {
  currentWeight: string;
  targetWeight: string;
  height: string;
  dailyIntake: string;
  dailyBurn: string;
  gender: Gender;
  age: string;
}

const defaultFormData: FormData = {
  currentWeight: '',
  targetWeight: '',
  height: '',
  dailyIntake: '',
  dailyBurn: '',
  gender: 'male',
  age: '',
};

function parseNumberSafe(value: string | null): number {
  if (!value) return NaN;
  const n = parseFloat(value);
  return isNaN(n) ? NaN : n;
}

function parseIntSafe(value: string | null): number {
  if (!value) return NaN;
  const n = parseInt(value, 10);
  return isNaN(n) ? NaN : n;
}

export default function Calculator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [formData, setFormData] = useState<FormData>(defaultFormData);
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [calcInput, setCalcInput] = useState<CalculationInput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // Read URL params on mount and auto-calculate if all params present
  useEffect(() => {
    const weight = searchParams.get('weight');
    const target = searchParams.get('target');
    const height = searchParams.get('height');
    const intake = searchParams.get('intake');
    const burn = searchParams.get('burn');
    const gender = searchParams.get('gender');
    const age = searchParams.get('age');

    if (!weight && !target && !height && !intake && !burn && !age) return;

    const genderValue: Gender = gender === 'female' ? 'female' : 'male';

    const newFormData: FormData = {
      currentWeight: weight || '',
      targetWeight: target || '',
      height: height || '',
      dailyIntake: intake || '',
      dailyBurn: burn || '',
      gender: genderValue,
      age: age || '',
    };

    setFormData(newFormData);

    if (weight && target && height && intake && burn && age) {
      const input: CalculationInput = {
        currentWeight: parseNumberSafe(weight),
        targetWeight: parseNumberSafe(target),
        height: parseNumberSafe(height),
        dailyIntake: parseNumberSafe(intake),
        dailyBurn: parseNumberSafe(burn),
        gender: genderValue,
        age: parseIntSafe(age),
      };
      const validationError = validateInput(input);
      if (!validationError) {
        setResult(calculateDiet(input));
        setCalcInput(input);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildQueryString = useCallback((data: FormData): string => {
    const parts: string[] = [];
    if (data.currentWeight) parts.push(`weight=${encodeURIComponent(data.currentWeight)}`);
    if (data.targetWeight) parts.push(`target=${encodeURIComponent(data.targetWeight)}`);
    if (data.height) parts.push(`height=${encodeURIComponent(data.height)}`);
    if (data.dailyIntake) parts.push(`intake=${encodeURIComponent(data.dailyIntake)}`);
    if (data.dailyBurn) parts.push(`burn=${encodeURIComponent(data.dailyBurn)}`);
    parts.push(`gender=${encodeURIComponent(data.gender)}`);
    if (data.age) parts.push(`age=${encodeURIComponent(data.age)}`);
    return parts.join('&');
  }, []);

  const handleChange = (field: keyof FormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleCalculate = () => {
    setError(null);

    const input: CalculationInput = {
      currentWeight: parseNumberSafe(formData.currentWeight),
      targetWeight: parseNumberSafe(formData.targetWeight),
      height: parseNumberSafe(formData.height),
      dailyIntake: parseNumberSafe(formData.dailyIntake),
      dailyBurn: parseNumberSafe(formData.dailyBurn),
      gender: formData.gender,
      age: parseIntSafe(formData.age),
    };

    const hasNaN = (
      isNaN(input.currentWeight) ||
      isNaN(input.targetWeight) ||
      isNaN(input.height) ||
      isNaN(input.dailyIntake) ||
      isNaN(input.dailyBurn) ||
      isNaN(input.age)
    );

    if (hasNaN) {
      setError('全ての項目を正しく入力してください');
      return;
    }

    const validationError = validateInput(input);
    if (validationError) {
      setError(validationError);
      return;
    }

    const calculationResult = calculateDiet(input);
    setResult(calculationResult);
    setCalcInput(input);

    const qs = buildQueryString(formData);
    router.replace(`/?${qs}`, { scroll: false });
  };

  const handleCopyURL = async () => {
    const qs = buildQueryString(formData);
    const url = `${window.location.origin}/?${qs}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for browsers without clipboard API
      const el = document.createElement('textarea');
      el.value = url;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const inputClass =
    'w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors text-gray-800 bg-white';
  const labelClass = 'block text-sm font-medium text-gray-700 mb-1';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Input Form */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-5">基本情報を入力</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Gender */}
          <div>
            <label className={labelClass}>性別</label>
            <select
              value={formData.gender}
              onChange={(e) => handleChange('gender', e.target.value)}
              className={inputClass}
            >
              <option value="male">男性</option>
              <option value="female">女性</option>
            </select>
          </div>

          {/* Age */}
          <div>
            <label className={labelClass}>年齢</label>
            <input
              type="number"
              value={formData.age}
              onChange={(e) => handleChange('age', e.target.value)}
              placeholder="例：30"
              min="1"
              max="120"
              className={inputClass}
            />
          </div>

          {/* Height */}
          <div>
            <label className={labelClass}>身長 (cm)</label>
            <input
              type="number"
              value={formData.height}
              onChange={(e) => handleChange('height', e.target.value)}
              placeholder="例：170"
              min="50"
              max="300"
              step="0.1"
              className={inputClass}
            />
          </div>

          {/* Current Weight */}
          <div>
            <label className={labelClass}>現在の体重 (kg)</label>
            <input
              type="number"
              value={formData.currentWeight}
              onChange={(e) => handleChange('currentWeight', e.target.value)}
              placeholder="例：70"
              min="1"
              step="0.1"
              className={inputClass}
            />
          </div>

          {/* Target Weight */}
          <div>
            <label className={labelClass}>目標体重 (kg)</label>
            <input
              type="number"
              value={formData.targetWeight}
              onChange={(e) => handleChange('targetWeight', e.target.value)}
              placeholder="例：65"
              min="1"
              step="0.1"
              className={inputClass}
            />
          </div>

          {/* Daily Intake */}
          <div>
            <label className={labelClass}>1日の摂取カロリー (kcal)</label>
            <input
              type="number"
              value={formData.dailyIntake}
              onChange={(e) => handleChange('dailyIntake', e.target.value)}
              placeholder="例：1800"
              min="1"
              className={inputClass}
            />
          </div>

          {/* Daily Burn */}
          <div className="sm:col-span-2">
            <label className={labelClass}>
              1日の消費カロリー（基礎代謝＋運動） (kcal)
            </label>
            <input
              type="number"
              value={formData.dailyBurn}
              onChange={(e) => handleChange('dailyBurn', e.target.value)}
              placeholder="例：2200"
              min="1"
              className={inputClass}
            />
            <p className="text-xs text-gray-400 mt-1">
              基礎代謝＋運動による消費カロリーの合計を入力してください
            </p>
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{error}</p>
          </div>
        )}

        <div className="mt-6 flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleCalculate}
            className="flex-1 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold py-3 px-6 rounded-lg transition-colors text-base"
          >
            計算する
          </button>
          <button
            onClick={handleCopyURL}
            className="sm:w-auto px-5 py-3 bg-gray-100 hover:bg-gray-200 active:bg-gray-300 text-gray-700 font-medium rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
          >
            {copied ? (
              <>
                <svg className="w-4 h-4 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-green-600">コピー済み</span>
              </>
            ) : (
              <>
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                URLをコピー
              </>
            )}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && calcInput && (
        <ResultDisplay result={result} input={calcInput} />
      )}
    </div>
  );
}
