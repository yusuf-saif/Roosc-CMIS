import React from 'react';
import ReactECharts from 'echarts-for-react';

interface SCurveProps {
  months: string[];
  planned_physical: (number | null)[];
  actual_physical: (number | null)[];
  financial_disbursed: (number | null)[];
}

export const PortfolioSCurveChart: React.FC<{ data: SCurveProps }> = ({ data }) => {
  const option = {
    tooltip: {
      trigger: 'axis',
      valueFormatter: (value: number | null) => (value !== null && value !== undefined ? `${value}%` : 'Pending'),
    },
    legend: {
      data: ['Planned Physical (%)', 'Actual Physical (%)', 'Financial Disbursed (%)'],
      bottom: 0,
      textStyle: { fontSize: 12 },
    },
    grid: {
      top: 24,
      left: 42,
      right: 20,
      bottom: 42,
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: data.months,
      axisLabel: { fontSize: 11 },
    },
    yAxis: {
      type: 'value',
      max: 100,
      axisLabel: { formatter: '{value}%', fontSize: 11 },
      splitLine: { lineStyle: { type: 'dashed', opacity: 0.4 } },
    },
    series: [
      {
        name: 'Planned Physical (%)',
        type: 'line',
        smooth: true,
        lineStyle: { width: 2, type: 'dashed', color: '#64748b' },
        itemStyle: { color: '#64748b' },
        data: data.planned_physical,
      },
      {
        name: 'Actual Physical (%)',
        type: 'line',
        smooth: true,
        lineStyle: { width: 3, color: '#0284c7' },
        itemStyle: { color: '#0284c7' },
        areaStyle: { color: 'rgba(2, 132, 199, 0.12)' },
        data: data.actual_physical,
      },
      {
        name: 'Financial Disbursed (%)',
        type: 'line',
        smooth: true,
        lineStyle: { width: 3, color: '#16a34a' },
        itemStyle: { color: '#16a34a' },
        data: data.financial_disbursed,
      },
    ],
  };

  return <ReactECharts option={option} style={{ height: '320px', width: '100%' }} />;
};
