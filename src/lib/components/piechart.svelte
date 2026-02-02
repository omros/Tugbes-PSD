<script lang="ts">
  import { onDestroy } from 'svelte';
  import Chart from 'chart.js/auto';

  export let title = '';
  export let labels: string[] = [];
  export let values: number[] = [];

  let canvas: HTMLCanvasElement;
  let chart: Chart | null = null;

  $: if (canvas && values.length) {
    chart?.destroy();

    chart = new Chart(canvas, {
      type: 'pie',
      data: {
        labels,
        datasets: [{ data: values }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: title
          }
        }
      }
    });
  }

  onDestroy(() => chart?.destroy());
</script>

<div class="chart-box">
  <canvas bind:this={canvas}></canvas>
</div>

<style>
  .chart-box {
    width: 100%;
    height: 320px; /* 👈 atur tinggi chart di sini */
  }
</style>
