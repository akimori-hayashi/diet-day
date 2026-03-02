export type Gender = 'male' | 'female';

export interface CalculationInput {
  currentWeight: number; // kg
  targetWeight: number; // kg
  height: number; // cm
  dailyIntake: number; // kcal
  dailyBurn: number; // kcal
  gender: Gender;
  age: number;
}

export interface CalculationResult {
  calorieBalance: number; // negative = deficit (kcal/day)
  calorieDeficit: number; // absolute value of deficit
  estimatedDays: number;
  targetDate: Date;
  dailyWeightLoss: number; // kg/day
  monthlyWeightLoss: number; // kg/month
  currentBMI: number;
  targetBMI: number;
  currentBMICategory: string;
  targetBMICategory: string;
  healthyPaceMin: number; // 0.5 kg/month
  healthyPaceMax: number; // 2.0 kg/month
  paceStatus: 'too_slow' | 'slow' | 'healthy' | 'fast' | 'too_fast';
  totalWeightToLose: number;
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return '低体重';
  if (bmi < 25.0) return '普通体重';
  if (bmi < 30.0) return '肥満（1度）';
  if (bmi < 35.0) return '肥満（2度）';
  if (bmi < 40.0) return '肥満（3度）';
  return '肥満（4度）';
}

export function calculateDiet(input: CalculationInput): CalculationResult {
  const { currentWeight, targetWeight, height, dailyIntake, dailyBurn } = input;

  const heightM = height / 100;
  const calorieBalance = dailyIntake - dailyBurn; // negative = deficit
  const calorieDeficit = Math.abs(calorieBalance);
  const totalWeightToLose = currentWeight - targetWeight;

  // 1kg of fat ≈ 7200 kcal
  const estimatedDays =
    calorieDeficit > 0
      ? Math.ceil((totalWeightToLose * 7200) / calorieDeficit)
      : Infinity;

  const targetDate = new Date();
  if (isFinite(estimatedDays)) {
    targetDate.setDate(targetDate.getDate() + estimatedDays);
  }

  const dailyWeightLoss = calorieDeficit / 7200;
  const monthlyWeightLoss = dailyWeightLoss * 30;

  const currentBMI = currentWeight / (heightM * heightM);
  const targetBMI = targetWeight / (heightM * heightM);

  let paceStatus: CalculationResult['paceStatus'];
  if (monthlyWeightLoss < 0.2) {
    paceStatus = 'too_slow';
  } else if (monthlyWeightLoss < 0.5) {
    paceStatus = 'slow';
  } else if (monthlyWeightLoss <= 2.0) {
    paceStatus = 'healthy';
  } else if (monthlyWeightLoss <= 4.0) {
    paceStatus = 'fast';
  } else {
    paceStatus = 'too_fast';
  }

  return {
    calorieBalance,
    calorieDeficit,
    estimatedDays,
    targetDate,
    dailyWeightLoss,
    monthlyWeightLoss,
    currentBMI,
    targetBMI,
    currentBMICategory: getBMICategory(currentBMI),
    targetBMICategory: getBMICategory(targetBMI),
    healthyPaceMin: 0.5,
    healthyPaceMax: 2.0,
    paceStatus,
    totalWeightToLose,
  };
}

export function validateInput(input: Partial<CalculationInput>): string | null {
  if (!input.currentWeight || input.currentWeight <= 0)
    return '現在の体重は0より大きい値を入力してください';
  if (!input.targetWeight || input.targetWeight <= 0)
    return '目標体重は0より大きい値を入力してください';
  if (input.currentWeight <= input.targetWeight)
    return '目標体重は現在の体重より小さい値を入力してください';
  if (!input.height || input.height <= 0)
    return '身長は0より大きい値を入力してください';
  if (input.height < 50 || input.height > 300)
    return '身長を正しく入力してください（50〜300cm）';
  if (!input.dailyIntake || input.dailyIntake <= 0)
    return '1日の摂取カロリーは0より大きい値を入力してください';
  if (!input.dailyBurn || input.dailyBurn <= 0)
    return '1日の消費カロリーは0より大きい値を入力してください';
  if (input.dailyIntake >= input.dailyBurn)
    return '減量には消費カロリーが摂取カロリーを上回る必要があります（カロリー赤字が必要です）';
  if (!input.age || input.age <= 0 || input.age > 120)
    return '年齢を正しく入力してください';
  return null;
}

export function formatResultText(
  input: CalculationInput,
  result: CalculationResult
): string {
  const genderLabel = input.gender === 'male' ? '男性' : '女性';
  const targetDateStr = result.targetDate.toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return `【基本情報】
性別: ${genderLabel}、年齢: ${input.age}歳、身長: ${input.height}cm
現在の体重: ${input.currentWeight}kg → 目標体重: ${input.targetWeight}kg（-${result.totalWeightToLose}kg）

【カロリー情報】
1日の摂取カロリー: ${input.dailyIntake}kcal
1日の消費カロリー: ${input.dailyBurn}kcal
カロリー収支: ${result.calorieBalance}kcal/日（赤字: ${result.calorieDeficit}kcal）

【計算結果】
目標達成予想日数: ${result.estimatedDays}日（${targetDateStr}）
1日あたりの減量ペース: ${result.dailyWeightLoss.toFixed(4)}kg/日
月間換算: ${result.monthlyWeightLoss.toFixed(2)}kg/月
推奨ペース範囲: ${result.healthyPaceMin}〜${result.healthyPaceMax}kg/月

【BMI】
現在: ${result.currentBMI.toFixed(1)}（${result.currentBMICategory}）
目標: ${result.targetBMI.toFixed(1)}（${result.targetBMICategory}）`;
}
