// src/charts/ScatterPlot.js
import * as d3 from 'd3';

// 散点图绘制函数
export const drawScatterPlot = (containerSelector, data) => {

console.log("散点图绘图函数已执行！");
  console.log("传入绘图的数据：", data); // 确认数据有thinking和agreeableness字段


    // 新增：数据合法性校验（防止无数据/非数组导致报错）
  if (!Array.isArray(data) || data.length === 0) {
    console.error("散点图数据异常：必须是非空数组");
    d3.select(containerSelector).html("<div style='color: #999; padding: 20px;'>暂无有效数据展示</div>");
    return;
  }

  // 1. 清除容器内容（防止重复绘制）
  d3.select(containerSelector).html('');

  // 2. 设置图表尺寸和边距
  const margin = { top: 20, right: 20, bottom: 30, left: 40 };
  const width = 800 - margin.left - margin.right;
  const height = 500 - margin.top - margin.bottom;

  // 3. 创建SVG容器
  const svg = d3.select(containerSelector)
    .append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g')
    .attr('transform', `translate(${margin.left}, ${margin.top})`);

  // 4. 定义比例尺（将数据映射到画布坐标）
  // x轴：thinking属性
  const xScale = d3.scaleLinear()
    .domain([d3.min(data, d => d.thinking) - 0.5, d3.max(data, d => d.thinking) + 0.5])
    .range([0, width]);

  // y轴：agreeableness属性
  const yScale = d3.scaleLinear()
    .domain([d3.min(data, d => d.agreeableness) - 0.5, d3.max(data, d => d.agreeableness) + 0.5])
    .range([height, 0]);

  // 5. 绘制坐标轴
  // x轴
  svg.append('g')
    .attr('transform', `translate(0, ${height})`)
    .call(d3.axisBottom(xScale).tickFormat(d => d))
    .append('text')
    .attr('class', 'axis-label')
    .attr('x', width / 2)
    .attr('y', 30)
    .style('text-anchor', 'middle')
    .text('Thinking');

  // y轴
  svg.append('g')
    .call(d3.axisLeft(yScale).tickFormat(d => d))
    .append('text')
    .attr('class', 'axis-label')
    .attr('transform', 'rotate(-90)')
    .attr('x', -height / 2)
    .attr('y', -30)
    .style('text-anchor', 'middle')
    .text('Agreeableness');

  // 6. 绘制散点
  svg.selectAll('circle')
    .data(data)
    .enter()
    .append('circle')
    .attr('cx', d => xScale(d.thinking))  // x坐标映射
    .attr('cy', d => yScale(d.agreeableness))  // y坐标映射
    .attr('r', 6)  // 点半径
    .attr('fill', '#3b82f6')  // 点颜色（可自定义）
    .attr('opacity', 0.7)  // 透明度
    .attr('stroke', '#1e40af')  // 边框颜色
    .attr('stroke-width', 1);

  // 7. 可选：添加交互效果（鼠标悬停显示ID）
  svg.selectAll('circle')
    .on('mouseover', function(event, d) {
      // 显示提示框
      d3.select(this)
        .attr('r', 8)
        .attr('opacity', 1);

      svg.append('text')
        .attr('id', 'tooltip')
        .attr('x', xScale(d.thinking) + 10)
        .attr('y', yScale(d.agreeableness))
        .text(`ID: ${d.id}`)
        .style('font-size', '12px')
        .style('fill', '#333');
    })
    .on('mouseout', function() {
      // 隐藏提示框
      d3.select(this)
        .attr('r', 6)
        .attr('opacity', 0.7);

      d3.select('#tooltip').remove();
    });
};