import Chart from 'chart.js/auto';
import { fetchPersonalityData5 } from '../utils/dataUtils';

/**
 * 初始化大五人格直方图（五个维度在同一个分箱上并列显示）
 * @param {string} containerId DOM 容器 ID
 * @param {number} bins 分箱数量（默认10 -> 每箱10分）
 */
export async function initBigFiveHistogram(containerId, bins = 10) {
  try {
    const data = await fetchPersonalityData5();
    if (!data || !data.length) return;

    // 需要的五个字段
    const fields = [
      { key: 'openness', label: '开放性 (Openness)' },
      { key: 'conscientiousness', label: '责任心 (Conscientiousness)' },
      { key: 'extraversion', label: '外向性 (Extraversion)' },
      { key: 'agreeableness', label: '宜人性 (Agreeableness)' },
      { key: 'neuroticism', label: '神经质 (Neuroticism)' }
    ];

    // 生成分箱标签（0-10, 10-20, ...）
    const step = 100 / bins;
    const labels = Array.from({ length: bins }, (_, i) => {
      const start = Math.round(i * step);
      const end = Math.round((i + 1) * step);
      return `${start}-${end}`;
    });

    // 计算每个字段的分箱计数
    const histCounts = fields.map(f => {
      const counts = Array.from({ length: bins }, () => 0);
      data.forEach(item => {
        const v = Number(item[f.key]);
        if (!isFinite(v)) return;
        let idx = Math.floor(v / step);
        if (idx < 0) idx = 0;
        if (idx >= bins) idx = bins - 1;
        counts[idx] += 1;
      });
      return counts;
    });

    // 颜色配置
    const colors = [
      'rgba(59,130,246,0.7)', // blue
      'rgba(16,185,129,0.7)', // green
      'rgba(234,88,12,0.7)',  // orange
      'rgba(168,85,247,0.7)', // purple
      'rgba(239,68,68,0.7)'   // red
    ];
    const borderColors = colors.map(c => c.replace(/0\.7\)$/, '1)'));

    // 准备 datasets
    const datasets = fields.map((f, i) => ({
      label: f.label,
      data: histCounts[i],
      backgroundColor: colors[i],
      borderColor: borderColors[i],
      borderWidth: 1
    }));

    // 渲染图表（单 canvas，分组柱状图）
    const container = document.getElementById(containerId);
    if (!container) throw new Error(`未找到ID为${containerId}的容器`);

    // 清空并创建 canvas
    container.innerHTML = '';
    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    container.appendChild(canvas);

    // 销毁已有实例
    if (container.chartInstance) {
      container.chartInstance.destroy();
    }

    container.chartInstance = new Chart(canvas, {
      type: 'bar',
      data: {
        labels,
        datasets
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          },
          tooltip: {
            callbacks: {
              label: ctx => `${ctx.dataset.label}: ${ctx.parsed.y} 个样本`
            }
          },
          title: {
            display: true,
            text: '大五人格五维度得分分布（分箱）'
          }
        },
        scales: {
          x: {
            title: {
              display: true,
              text: '得分区间'
            },
            stacked: false
          },
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: '样本数'
            }
          }
        }
      }
    });

  } catch (err) {
    console.error('初始化大五直方图失败:', err);
  }
}