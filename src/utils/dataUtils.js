// src/utils/dataUtils.js
import axios from 'axios';

// 1. 通用数据加载函数（加载原始JSON）
export const loadRawPersonalityData = async () => {
  try {
    const response = await axios.get('/data/personalityData.json');
    return response.data; // 返回原始对象数组
  } catch (error) {
    console.error('原始数据加载失败:', error);
    return [];
  }
};

/**
 * 获取人格数据
 * @returns {Promise<Array>} 人格数据数组
 */
export async function fetchPersonalityData5() {
  try {
    const response = await fetch('/data/personalityData.json');
    if (!response.ok) {
      throw new Error('数据请求失败');
    }
    return await response.json();
  } catch (error) {
    console.error('获取人格数据失败:', error);
    return [];
  }
}

// 2. 散点图专用数据处理函数（提取thinking和agreeableness）
export const processScatterData = (rawData) => {
  return rawData.map(item => ({
    id: item.id,
    thinking: item.thinking,
    agreeableness: item.agreeableness
  }));
};

// 新增：整合“加载+处理”的函数（对应main.js导入的fetchPersonalityData）
export const fetchPersonalityData = async () => {
  const rawData = await loadRawPersonalityData(); // 加载原始数据
  const processedData = processScatterData(rawData); // 处理散点图所需数据
  return processedData; // 返回处理后的、符合散点图要求的数据
};

// 新增：计算皮尔逊相关系数
export const calculatePearsonCorrelation = (x, y) => {
  const n = x.length;
  if (n !== y.length || n === 0) return 0;

  const sumX = x.reduce((a, b) => a + b, 0);
  const sumY = y.reduce((a, b) => a + b, 0);
  const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
  const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);
  const sumY2 = y.reduce((sum, yi) => sum + yi * yi, 0);

  const numerator = n * sumXY - sumX * sumY;
  const denominator = Math.sqrt((n * sumX2 - sumX * sumX) * (n * sumY2 - sumY * sumY));

  return denominator === 0 ? 0 : numerator / denominator;
};

// 新增：计算Big Five和MBTI之间的相关矩阵
export const calculateCorrelationMatrix = (data) => {
  const bigFive = ['openness', 'conscientiousness', 'extraversion', 'agreeableness', 'neuroticism'];
  const mbti = ['extraverted', 'intuitive', 'thinking', 'judging'];

  const correlations = [];

  bigFive.forEach(bigFiveTrait => {
    const row = {};
    row.trait = bigFiveTrait;
    mbti.forEach(mbtiTrait => {
      const x = data.map(d => d[bigFiveTrait]);
      const y = data.map(d => d[mbtiTrait]);
      row[mbtiTrait] = calculatePearsonCorrelation(x, y);
    });
    correlations.push(row);
  });

  return { bigFive, mbti, correlations };
};