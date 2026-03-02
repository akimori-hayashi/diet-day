'use client';

import { useState } from 'react';
import { CalculationResult, CalculationInput, formatResultText } from '@/lib/calculations';

interface ResultDisplayProps {
  result: CalculationResult;
  input: CalculationInput;
}

export default function ResultDisplay({ result, input }: ResultDisplayProps) {
  const [explanation, setExplanation] = useState<string | null>(null);
  const [loadingType, setLoadingType] = useState<'haiku' | 'sonnet' | null>(null);
  const [explainError, setExplainError] = useState<string | null>(null);

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getPaceLabel = (): string => {
    switch (result.paceStatus) {
      case 'too_slow':
        return 'ペースが非常に遅いです';
      case 'slow':
        return 'ペースがやや遅めです';
      case 'healthy':
        return '健康的なペースです！';
      case 'fast':
        return 'ペースがやや速めです';
      case 'too_fast':
        return 'ペースが速すぎます。健康への影響に注意してください';
    }
  };

  const getPaceColors = (): { bg: string; text: string; border: string } => {
    switch (result.paceStatus) {
      case 'too_slow':
        return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
      case 'slow':
        return { bg: 'bg-cyan-50', text: 'text-cyan-700', border: 'border-cyan-200' };
      case 'healthy':
        return { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' };
      case 'fast':
        return { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' };
      case 'too_fast':
        return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
    }
  };

  const getBMIColor = (bmi: number): string => {
    if (bmi < 18.5) return 'text-blue-600';
    if (bmi < 25.0) return 'text-green-600';
    if (bmi < 30.0) return 'text-yellow-600';
    return 'text-red-600';
  };

  const paceColors = getPaceColors();

  const handleExplain = async (model: 'haiku' | 'sonnet') => {
    setLoadingType(model);
    setExplainError(null);
    setExplanation(null);

    try {
      const response = await fetch('/api/explain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          result: formatResultText(input, result),
          model,
        }),
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || '不明なエラーが発生しました');
      }

      setExplanation(data.explanation as string);
    } catch (err) {
      const message = err instanceof Error ? err.message : '解説の生成に失敗しました';
      setExplainError(message);
    } finally {
      setLoadingType(null);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 space-y-5">
      <h2 className="text-xl font-bold text-gray-800 border-b pb-3">計算結果</h2>

      {/* Main achievement stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Days to goal */}
        <div className="sm:col-span-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl p-5 text-white">
          <p className="text-sm font-medium opacity-90 mb-1">目標達成までの予想日数</p>
          <p className="text-5xl font-extrabold mb-1">
            {isFinite(result.estimatedDays) ? `${result.estimatedDays.toLocaleString()}日` : '—'}
          </p>
          {isFinite(result.estimatedDays) && (
            <p className="text-sm opacity-90">
              目標達成予定日：<span className="font-semibold">{formatDate(result.targetDate)}</span>
            </p>
          )}
          <p className="text-sm opacity-80 mt-1">
            目標減量：{input.currentWeight}kg → {input.targetWeight}kg（
            <span className="font-semibold">-{result.totalWeightToLose}kg</span>）
          </p>
        </div>

        {/* Calorie balance */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">カロリー収支（1日）</p>
          <p
            className={`text-3xl font-bold ${
              result.calorieBalance < 0 ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {result.calorieBalance > 0 ? '+' : ''}
            {result.calorieBalance.toLocaleString()} kcal
          </p>
          <p className="text-xs text-gray-500 mt-2">
            摂取 {input.dailyIntake.toLocaleString()} kcal
            <br />
            消費 {input.dailyBurn.toLocaleString()} kcal
          </p>
        </div>

        {/* Daily loss pace */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">1日あたりの減量ペース</p>
          <p className="text-3xl font-bold text-gray-800">
            {result.dailyWeightLoss.toFixed(3)} kg
          </p>
          <p className="text-xs text-gray-500 mt-2">
            月換算：{result.monthlyWeightLoss.toFixed(2)} kg / 月
          </p>
        </div>

        {/* Current BMI */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">現在のBMI</p>
          <p className={`text-3xl font-bold ${getBMIColor(result.currentBMI)}`}>
            {result.currentBMI.toFixed(1)}
          </p>
          <p className="text-xs text-gray-500 mt-2">{result.currentBMICategory}</p>
        </div>

        {/* Target BMI */}
        <div className="bg-gray-50 rounded-xl p-4 border border-gray-200">
          <p className="text-xs text-gray-500 mb-1">目標BMI</p>
          <p className={`text-3xl font-bold ${getBMIColor(result.targetBMI)}`}>
            {result.targetBMI.toFixed(1)}
          </p>
          <p className="text-xs text-gray-500 mt-2">{result.targetBMICategory}</p>
        </div>
      </div>

      {/* Pace comparison */}
      <div
        className={`rounded-xl p-4 border ${paceColors.bg} ${paceColors.border}`}
      >
        <p className="text-xs font-semibold uppercase tracking-wide opacity-70 mb-1">
          健康ペースとの比較
        </p>
        <p className={`text-lg font-bold ${paceColors.text}`}>{getPaceLabel()}</p>
        <div className="mt-2 text-sm">
          <span className={paceColors.text}>
            あなたのペース：
            <span className="font-semibold">{result.monthlyWeightLoss.toFixed(2)} kg / 月</span>
          </span>
          <span className="text-gray-500 ml-2">
            推奨範囲：{result.healthyPaceMin}〜{result.healthyPaceMax} kg / 月
          </span>
        </div>
      </div>

      {/* AI Explanation section */}
      <div className="border-t pt-4">
        <h3 className="text-base font-semibold text-gray-800 mb-3">AI解説</h3>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => handleExplain('haiku')}
            disabled={loadingType !== null}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors text-sm"
          >
            {loadingType === 'haiku' ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                生成中...
              </span>
            ) : (
              '詳しく解説'
            )}
          </button>
          <button
            onClick={() => handleExplain('sonnet')}
            disabled={loadingType !== null}
            className="px-5 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors text-sm"
          >
            {loadingType === 'sonnet' ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                生成中...
              </span>
            ) : (
              'AI専門解説'
            )}
          </button>
        </div>

        {explainError && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-700 text-sm">{explainError}</p>
          </div>
        )}

        {explanation && (
          <div className="mt-3 p-4 bg-gray-50 border border-gray-200 rounded-lg">
            <p className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
              {explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
