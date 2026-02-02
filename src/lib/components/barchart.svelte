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
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Jumlah (Ya)',
            data: values
          }
        ]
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

<div class="chart-wrapper">
  <canvas bind:this={canvas}></canvas>
</div>


<style>
.chart-wrapper {
  height: 320px;
}

</style>
