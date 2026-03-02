import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

// ANTHROPIC_API_KEY is always loaded from environment variables
// Never expose this key to the frontend
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(request: NextRequest) {
  try {
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'APIキーが設定されていません。環境変数 ANTHROPIC_API_KEY を設定してください。' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { result, model } = body as { result: string; model: 'haiku' | 'sonnet' };

    if (!result || !model) {
      return NextResponse.json(
        { error: 'result と model は必須パラメータです' },
        { status: 400 }
      );
    }

    if (model !== 'haiku' && model !== 'sonnet') {
      return NextResponse.json(
        { error: '無効なモデルが指定されました' },
        { status: 400 }
      );
    }

    // Model IDs as specified
    const modelId =
      model === 'haiku'
        ? 'claude-haiku-4-20250122'
        : 'claude-sonnet-4-20250514';

    const maxChars = model === 'haiku' ? 200 : 400;
    const style =
      model === 'haiku'
        ? '要点を絞って簡潔に（約200文字）'
        : '専門的な観点から詳しく（最大400文字）';

    const prompt = `あなたはダイエットと健康の専門家です。以下のダイエット計算結果を分析し、${style}で日本語で解説とアドバイスをしてください。

${result}

解説のポイント:
- 計算結果の意味を分かりやすく説明する
- ペースが適切かどうかを評価する
- 健康的なダイエットのための具体的なアドバイスを含める
- ポジティブで励みになるトーンで書く`;

    const message = await anthropic.messages.create({
      model: modelId,
      max_tokens: 700,
      messages: [{ role: 'user', content: prompt }],
    });

    const text =
      message.content[0]?.type === 'text' ? message.content[0].text : '';

    return NextResponse.json({ explanation: text });
  } catch (error) {
    console.error('API error:', error);

    if (error instanceof Anthropic.APIError) {
      return NextResponse.json(
        {
          error: `APIエラーが発生しました: ${error.message}`,
        },
        { status: error.status || 500 }
      );
    }

    return NextResponse.json(
      { error: '解説の生成中にエラーが発生しました。しばらく後にお試しください。' },
      { status: 500 }
    );
  }
}
