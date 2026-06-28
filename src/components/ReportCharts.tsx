import React from 'react';
import { Dimensions, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { LineChart, BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Dimensions.get('window').width;

interface ReportChartsProps {
  type: 'line' | 'bar' | 'pie';
  data: any;
}

export const ReportCharts: React.FC<ReportChartsProps> = ({ type, data }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';

  const chartConfig = {
    backgroundGradientFrom: isDark ? '#1E2024' : '#FFFFFF',
    backgroundGradientTo: isDark ? '#1E2024' : '#FFFFFF',
    color: (opacity = 1) => (isDark ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`),
    labelColor: (opacity = 1) => (isDark ? `rgba(255, 255, 255, ${opacity})` : `rgba(0, 0, 0, ${opacity})`),
    strokeWidth: 2,
    barPercentage: 0.6,
    useShadowColorFromDataset: false,
    decimalPlaces: 0,
  };

  if (type === 'line') {
    const lineData = {
      labels: data.labels || [],
      datasets: [
        {
          data: data.income || [],
          color: (opacity = 1) => `rgba(46, 196, 182, ${opacity})`, // Teal for Income
          strokeWidth: 3,
        },
        {
          data: data.expense || [],
          color: (opacity = 1) => `rgba(255, 107, 107, ${opacity})`, // Red for Expense
          strokeWidth: 3,
        },
      ],
      legend: ['Income', 'Expense'],
    };

    return (
      <View style={styles.chartContainer}>
        <LineChart
          data={lineData}
          width={screenWidth - 48}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chartStyle}
        />
      </View>
    );
  }

  if (type === 'bar') {
    const barData = {
      labels: data.labels || [],
      datasets: [
        {
          data: data.expense || [],
        },
      ],
    };

    return (
      <View style={styles.chartContainer}>
        <BarChart
          data={barData}
          width={screenWidth - 48}
          height={220}
          chartConfig={{
            ...chartConfig,
            fillShadowGradient: '#FF6B6B',
            fillShadowGradientOpacity: 1,
          }}
          yAxisLabel="$"
          yAxisSuffix=""
          style={styles.chartStyle}
        />
      </View>
    );
  }

  if (type === 'pie') {
    return (
      <View style={styles.chartContainer}>
        <PieChart
          data={data || []}
          width={screenWidth - 48}
          height={200}
          chartConfig={chartConfig}
          accessor="amount"
          backgroundColor="transparent"
          paddingLeft="15"
          absolute
          style={styles.chartStyle}
        />
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  chartContainer: {
    alignItems: 'center',
    marginVertical: 8,
    borderRadius: 24,
    overflow: 'hidden',
  },
  chartStyle: {
    borderRadius: 24,
    paddingRight: 16,
  },
});

export default ReportCharts;
