// src/main.js
import { fetchPersonalityData } from './utils/dataUtils';
import { drawScatterPlot } from './charts/ScatterPlot';
import { CorrelationHeatmap } from './charts/CorrelationHeatmap';
import { initBigFiveHistogram } from './charts/BigFiveHistogram';

async function initPage() {
  try {
    const personalityData = await fetchPersonalityData();
    console.log("处理后的散点图数据：", personalityData);

    // 直接执行：无需额外判断DOM状态，module脚本已在DOM解析后执行
    const scatterContainer = document.getElementById('scatter-plot-container');
    if (scatterContainer) {
      console.log("散点图容器已找到，开始绘制图表"); // 新增日志
      drawScatterPlot('#scatter-plot-container', personalityData);
    } else {
      console.error("未找到散点图容器！");
    }

    // 渲染相关性热力图
    const heatmapContainer = document.getElementById('correlationHeatmap');
    if (heatmapContainer) {
      console.log("热力图容器已找到，开始绘制热力图");
      const heatmap = new CorrelationHeatmap('correlationHeatmap');
      await heatmap.render();
    } else {
      console.error("未找到热力图容器！");
    }

    // 渲染大五人格直方图
    const histogramContainer = document.getElementById('bigFiveHistogram');
    if (histogramContainer) {
      console.log("直方图容器已找到，开始绘制直方图");
      await initBigFiveHistogram('bigFiveHistogram');
    } else {
      console.error("未找到直方图容器！");
    }
  } catch (error) {
    console.error("页面初始化失败：", error);
    const scatterContainer = document.getElementById('scatter-plot-container');
    if (scatterContainer) {
      scatterContainer.innerHTML = "<div style='color: #f56565; padding: 20px;'>数据加载失败，请刷新重试</div>";
    }
    const heatmapContainer = document.getElementById('correlationHeatmap');
    if (heatmapContainer) {
      heatmapContainer.innerHTML = "<div style='color: #f56565; padding: 20px;'>数据加载失败，请刷新重试</div>";
    }
    const histogramContainer = document.getElementById('bigFiveHistogram');
    if (histogramContainer) {
      histogramContainer.innerHTML = "<div style='color: #f56565; padding: 20px;'>数据加载失败，请刷新重试</div>";
    }
  }
}

initPage();