import { Suspense } from 'react';
import Calculator from '@/components/Calculator';

function LoadingFallback() {
  return (
    <div className="max-w-2xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6 animate-pulse">
        <div className="h-7 bg-gray-200 rounded w-1/2 mb-5" />
        <div className="grid grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-10 bg-gray-200 rounded" />
            </div>
          ))}
        </div>
        <div className="mt-6 h-12 bg-gray-200 rounded-lg" />
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 py-8 px-4">
      <div className="container mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
            ダイエット目標達成日数計算ツール
          </h1>
          <p className="text-gray-500 max-w-md mx-auto text-sm">
            体重・カロリー情報を入力するだけで、目標体重達成までの期間を科学的に計算します
          </p>
        </div>

        {/* Calculator (needs Suspense for useSearchParams) */}
        <Suspense fallback={<LoadingFallback />}>
          <Calculator />
        </Suspense>

        {/* Footer */}
        <footer className="text-center mt-10 text-xs text-gray-400 space-y-1">
          <p>※ 計算結果は目安であり、個人差があります。医療的なアドバイスを代替するものではありません。</p>
          <p>脂肪1kg ≈ 7,200 kcal として計算しています</p>
        </footer>
      </div>
    </main>
  );
}
