import * as d3 from 'd3';
import { loadRawPersonalityData, calculateCorrelationMatrix } from '../utils/dataUtils.js';

export class CorrelationHeatmap {
  constructor(containerId) {
    this.containerId = containerId;
    this.margin = { top: 80, right: 80, bottom: 80, left: 120 };
    this.width = 600 - this.margin.left - this.margin.right;
    this.height = 400 - this.margin.top - this.margin.bottom;
  }

  async render() {
    const data = await loadRawPersonalityData();
    const { bigFive, mbti, correlations } = calculateCorrelationMatrix(data);

    const svg = d3.select(`#${this.containerId}`)
      .append('svg')
      .attr('width', this.width + this.margin.left + this.margin.right)
      .attr('height', this.height + this.margin.top + this.margin.bottom)
      .append('g')
      .attr('transform', `translate(${this.margin.left},${this.margin.top})`);

    // Color scale
    const colorScale = d3.scaleDiverging(d3.interpolateRdBu)
      .domain([1, 0, -1]);

    // X axis (MBTI traits)
    const x = d3.scaleBand()
      .range([0, this.width])
      .domain(mbti)
      .padding(0.05);

    svg.append('g')
      .attr('transform', `translate(0,${this.height})`)
      .call(d3.axisBottom(x).tickSize(0))
      .select('.domain').remove();

    // Y axis (Big Five traits)
    const y = d3.scaleBand()
      .range([this.height, 0])
      .domain(bigFive)
      .padding(0.05);

    svg.append('g')
      .call(d3.axisLeft(y).tickSize(0))
      .select('.domain').remove();

    // Create a tooltip
    const tooltip = d3.select(`#${this.containerId}`)
      .append('div')
      .style('opacity', 0)
      .attr('class', 'tooltip')
      .style('background-color', 'white')
      .style('border', 'solid')
      .style('border-width', '2px')
      .style('border-radius', '5px')
      .style('padding', '5px')
      .style('position', 'absolute');

    // Three function that change the tooltip when user hover / move / leave a cell
    const mouseover = function(event, d) {
      tooltip.style('opacity', 1);
    };

    const mousemove = function(event, d) {
      tooltip
        .html(`Correlation: ${d.value.toFixed(2)}<br>${d.bigFive} vs ${d.mbti}`)
        .style('left', (event.pageX + 10) + 'px')
        .style('top', (event.pageY - 10) + 'px');
    };

    const mouseleave = function(event, d) {
      tooltip.style('opacity', 0);
    };

    // Add the squares
    svg.selectAll()
      .data(correlations.flatMap(row =>
        mbti.map(mbtiTrait => ({
          bigFive: row.trait,
          mbti: mbtiTrait,
          value: row[mbtiTrait]
        }))
      ), d => `${d.bigFive}:${d.mbti}`)
      .join('rect')
      .attr('x', d => x(d.mbti))
      .attr('y', d => y(d.bigFive))
      .attr('rx', 4)
      .attr('ry', 4)
      .attr('width', x.bandwidth())
      .attr('height', y.bandwidth())
      .style('fill', d => colorScale(d.value))
      .style('stroke-width', 4)
      .style('stroke', 'none')
      .style('opacity', 0.8)
      .on('mouseover', mouseover)
      .on('mousemove', mousemove)
      .on('mouseleave', mouseleave);

    // Add title
    svg.append('text')
      .attr('x', this.width / 2)
      .attr('y', -this.margin.top / 2)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .text('Big Five vs MBTI Correlation Heatmap');

    // Add color legend
    const legendWidth = 200;
    const legendHeight = 20;

    const legendSvg = d3.select(`#${this.containerId}`)
      .append('svg')
      .attr('width', legendWidth + 40)
      .attr('height', legendHeight + 40)
      .style('position', 'absolute')
      .style('top', '10px')
      .style('right', '10px');

    const legendScale = d3.scaleLinear()
      .domain([-1, 1])
      .range([0, legendWidth]);

    const legendAxis = d3.axisBottom(legendScale)
      .ticks(5)
      .tickFormat(d => d.toFixed(1));

    legendSvg.append('g')
      .attr('transform', `translate(20,${legendHeight + 10})`)
      .call(legendAxis);

    const legendData = d3.range(-1, 1.01, 0.01);

    legendSvg.selectAll('rect')
      .data(legendData)
      .enter()
      .append('rect')
      .attr('x', d => 20 + legendScale(d))
      .attr('y', 10)
      .attr('width', legendWidth / legendData.length)
      .attr('height', legendHeight)
      .style('fill', d => colorScale(d));

    legendSvg.append('text')
      .attr('x', legendWidth / 2 + 20)
      .attr('y', legendHeight + 35)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .text('Correlation Coefficient');
  }
}
