<script>
  import { onMount } from 'svelte';
  import { Line } from 'svelte-chartjs';
  import Chart from 'chart.js/auto';

  let hourlyData = [];
  let weeklyData = [];
  let allTimeData = [];

  onMount(async () => {
    const response = await fetch('/api/visitor-count/');
    const data = await response.json();
    hourlyData = data.hourly;
    weeklyData = data.weekly;
    allTimeData = data.allTime;
  });

  const createChartData = (data, label) => ({
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: 'Overall Count',
        data: data.map((d) => d.overall_count),
        borderColor: 'rgba(75, 192, 192, 1)',
        backgroundColor: 'rgba(75, 192, 192, 0.2)',
      },
      {
        label: 'New Visitors',
        data: data.map((d) => d.distinct_count),
        borderColor: 'rgba(153, 102, 255, 1)',
        backgroundColor: 'rgba(153, 102, 255, 0.2)',
      },
    ],
  });
</script>

<div>
  <h1>Traffic Statistics</h1>
  <div class="chart-container">
    <h2>Last Day's Traffic</h2>
    <Line data={createChartData(hourlyData, 'Hourly Traffic')} />
  </div>
  <div class="chart-container">
    <h2>Last Week's Traffic</h2>
    <Line data={createChartData(weeklyData, 'Weekly Traffic')} />
  </div>
  <div class="chart-container">
    <h2>All-Time Traffic</h2>
    <Line data={createChartData(allTimeData, 'All-Time Traffic')} />
  </div>
</div>

<style>
  h1,
  h2 {
    text-align: center;
  }
  div {
    margin: 20px;
  }
  .chart-container {
    max-width: 800px;
    margin: 40px auto; /* Increased margin to create more space between graphs */
  }
</style>
