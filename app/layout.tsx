import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ダイエット目標達成日数計算ツール',
  description:
    '現在の体重・目標体重・カロリー情報を入力して、目標体重達成までの期間を科学的に計算するツールです。',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className="antialiased">{children}</body>
    </html>
  );
}
