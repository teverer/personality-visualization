// 引入Chart.js库（需先通过npm安装：npm install chart.js）
import Chart from 'chart.js/auto';
// 引入数据工具函数
import { fetchPersonalityData } from '../utils/dataUtils';

/**
 * 初始化MBTI雷达图
 * @param {string} containerId - 图表容器DOM元素ID
 * @param {number} [sampleId=1] - 要展示的样本ID（默认展示第一个样本）
 */
export async function initMbtiRadar(containerId, sampleId = 1) {
  try {
    // 1. 获取数据
    const personalityData = await fetchPersonalityData();
    
    // 2. 筛选指定ID的样本数据
    const targetData = personalityData.find(item => item.id === sampleId);
    if (!targetData) {
      throw new Error(`未找到ID为${sampleId}的样本数据`);
    }

    // 3. 准备雷达图数据
    const radarData = {
      // MBTI四个维度标签
      labels: [
        '外向性 (Extraverted)',
        '直觉性 (Intuitive)',
        '思考性 (Thinking)',
        '判断性 (Judging)'
      ],
      // 维度数值（对应四个维度）
      datasets: [{
        label: `MBTI维度得分 (准确率: ${targetData.mbtiAccuracy}/10)`,
        data: [
          targetData.extraverted,
          targetData.intuitive,
          targetData.thinking,
          targetData.judging
        ],
        // 样式配置
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        borderColor: 'rgba(54, 162, 235, 1)',
        pointBackgroundColor: 'rgba(54, 162, 235, 1)',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: 'rgba(54, 162, 235, 1)'
      }]
    };

    // 4. 配置雷达图选项
    const radarOptions = {
      scales: {
        r: {
          beginAtZero: true,
          max: 100, // 因为MBTI维度得分范围是0-100
          ticks: {
            stepSize: 20
          },
          pointLabels: {
            font: {
              size: 12
            }
          }
        }
      },
      plugins: {
        legend: {
          position: 'bottom'
        },
        tooltip: {
          callbacks: {
            label: function(context) {
              return `${context.label}: ${context.raw}分`;
            }
          }
        }
      },
      responsive: true,
      maintainAspectRatio: false
    };

    // 5. 渲染雷达图
    const container = document.getElementById(containerId);
    if (container) {
      // 销毁已存在的图表实例（避免重复渲染）
      if (container.chartInstance) {
        container.chartInstance.destroy();
      }
      // 创建新图表实例
      container.chartInstance = new Chart(container, {
        type: 'radar',
        data: radarData,
        options: radarOptions
      });
    } else {
      throw new Error(`未找到ID为${containerId}的图表容器`);
    }

  } catch (error) {
    console.error('MBTI雷达图初始化失败:', error);
  }
}