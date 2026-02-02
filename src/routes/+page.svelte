<script lang="ts">
  import { onMount } from 'svelte';
  import { getKorelasi } from '$lib/api';
  import PieChart from '$lib/components/piechart.svelte';
  import BarChart from '$lib/components/barchart.svelte';

  import {
    getDepresi, getCemas, getStress, getDepresiByGender, getCemasByGender, getStressByGender,
    getDepresiByCourse, getCemasByCourse, getStressByCourse
  } from '$lib/api';

  type Category = 'depresi' | 'cemas' | 'stress';

  let category: Category = 'depresi';

  let depresi = { ya: 0, tidak: 0 };
  let cemas = { ya: 0, tidak: 0 };
  let stress = { ya: 0, tidak: 0 };
  let total = 0;

  let genderValues: number[] = [];
  let courseLabels: string[] = [];
  let courseValues: number[] = [];

  let loading = false;

  type CorrelationItem = {
  label: string;
  value: number;
  percentage: number;
};

let correlationRanking: CorrelationItem[] = [];
let correlationBarLabels: string[] = [];
let correlationBarValues: number[] = [];

async function loadCorrelation() {
  const data = await getKorelasi();

  // Ambil korelasi ke Stress_Level (bisa diganti Depression/Anxiety)
  const target = data.Stress_Level;

  const entries = Object.entries(target)
    .filter(([key]) => key !== 'Stress_Level');

  const total = entries.reduce(
    (sum, [, v]) => sum + Math.abs(v as number),
    0
  );

  correlationRanking = entries
    .map(([key, value]) => ({
      label: key.replace('_', ' '),
      value: Math.abs(value as number),
      percentage: total
        ? Number(((Math.abs(value as number) / total) * 100).toFixed(1))
        : 0
    }))
    .sort((a, b) => b.value - a.value);

  correlationBarLabels = correlationRanking.map(i => i.label);
  correlationBarValues = correlationRanking.map(i => i.percentage);
}

  onMount(async () => {
  const d = await getDepresi();
  const c = await getCemas();
  const s = await getStress();

  depresi = { tidak: d['0'], ya: d['1'] };
  cemas   = { tidak: c['0'], ya: c['1'] };
  stress  = { tidak: s['0'], ya: s['1'] };

  total = d['0'] + d['1'];

  await loadGender();
  await loadCourse();
  await loadCorrelation();
});

 const genderFetcher = {
  depresi: getDepresiByGender,
  cemas: getCemasByGender,
  stress: getStressByGender
};

async function loadGender() {
  loading = true;

  const data = await genderFetcher[category]();

  genderValues = [
    data.Female?.['1'] ?? 0,
    data.Male?.['1'] ?? 0
  ];

  loading = false;
}

  async function loadCourse() {
    let data: Record<string, { '0': number; '1': number }> | null = null;

    if (category === 'depresi') data = await getDepresiByCourse();
    else if (category === 'cemas') data = await getCemasByCourse();
    else if (category === 'stress') data = await getStressByCourse();

    if (!data) return;

    courseLabels = Object.keys(data);
    courseValues = Object.values(data).map(v => v['1']);
}

  // reactive: ganti kategori → reload chart
  $: if (category) {
    loadGender();
    loadCourse();
  }

  
</script>

<!-- SUMMARY -->
<section class="summary">
  <div class="card">
    <p>Total Responden</p>
    <h2>{total}</h2>
  </div>

  <div class="card danger">
    <p>Depresi</p>
    <h2>{depresi.ya}</h2>
  </div>

  <div class="card warning">
    <p>Kecemasan</p>
    <h2>{cemas.ya}</h2>
  </div>

  <div class="card info">
    <p>Stress</p>
    <h2>{stress.ya}</h2>
  </div>
</section>

<!-- PIE CHART -->
<section class="charts">
  <PieChart
    title="Proporsi Mahasiswa dengan Depresi"
    labels={['Tidak', 'Ya']}
    values={[depresi.tidak, depresi.ya]}
  />

  <PieChart
    title="Proporsi Mahasiswa dengan Kecemasan"
    labels={['Tidak', 'Ya']}
    values={[cemas.tidak, cemas.ya]}
  />

  <PieChart
    title="Proporsi Mahasiswa dengan Stress"
    labels={['Tidak', 'Ya']}
    values={[stress.tidak, stress.ya]}
  />
</section>
<p class="section-desc">
  Visualisasi ini menampilkan proporsi mahasiswa yang terindikasi
  mengalami dan tidak mengalami depresi, kecemasan, dan stres.
</p>

<!-- BOTTOM -->
<section class="bottom-section">
  <!-- CATEGORY BUTTONS -->
  <div class="segment">
    <button
      class:active={category === 'depresi'}
      on:click={() => category = 'depresi'}
    >
      Depresi
    </button>

    <button
      class:active={category === 'cemas'}
      on:click={() => category = 'cemas'}
    >
      Kecemasan
    </button>

    <button
      class:active={category === 'stress'}
      on:click={() => category = 'stress'}
    >
      Stress
    </button>
  </div>


  <!-- CHARTS -->
  <div class="charts-row">
    <!-- GENDER -->
    <div class="chart-small">
      <BarChart
        title={`Distribusi ${category} berdasarkan Gender`}
        labels={['Female', 'Male']}
        values={genderValues}
      />
    </div>

    <!-- PROGRAM STUDI -->
    <div class="chart-large">
      <BarChart
        title={`Distribusi ${category} berdasarkan Program Studi`}
        labels={courseLabels}
        values={courseValues}
      />
    </div>
  </div>
  </section>
  <p class="section-desc">
    Grafik ini menunjukkan distribusi mahasiswa yang terindikasi mengalami
    <strong>{category}</strong> berdasarkan jenis kelamin dan program studi.
  </p>

  <!-- Korelasi -->
  <section class="correlation">
    <div class="chart-large">
      <h2>Ranking Kontribusi Faktor terhadap Mental Health</h2>
      <BarChart
        title="Kontribusi Relatif Faktor (%)"
        labels={correlationBarLabels}
        values={correlationBarValues}
      />
    </div>
</section>

<section class="correlation-cards">
    {#each correlationRanking as item, index}
    <div class="corr-card">
      <p class="label">{item.label}</p>
      <span class="value">{item.percentage}%</span>
    </div>
    {/each}
</section>


<section class="recommendation">
  <h2>Rekomendasi Tindak Lanjut</h2>
  <p class="subtitle">
    Rekomendasi berikut disusun berdasarkan pola distribusi depresi, kecemasan,
    dan stres yang ditampilkan pada visualisasi di atas.
  </p>

  <div class="rec-grid">
    <div class="rec-card">
      <h3>🧠 Prioritas Intervensi Berbasis Korelasi</h3>
      <p>
        Berdasarkan analisis korelasi, Depression Score (50.6%) dan Anxiety Score (41.8%) merupakan faktor dengan kontribusi terbesar terhadap kondisi kesehatan mental mahasiswa. 
        Oleh karena itu, program intervensi sebaiknya diprioritaskan pada penanganan depresi dan kecemasan, 
        dibandingkan faktor akademik seperti CGPA atau tekanan finansial yang menunjukkan kontribusi lebih kecil.
      </p>
    </div>

    <div class="rec-card">
      <h3>👥 Integrasi Hasil Korelasi dengan Distribusi Gender</h3>
      <p>
        Visualisasi distribusi berdasarkan gender menunjukkan adanya perbedaan jumlah kasus pada kategori tertentu.
        Dengan dikombinasikan hasil korelasi, pendekatan pendampingan tidak cukup bersifat umum,
        melainkan perlu disesuaikan secara demografis.
      </p>
    </div>

    <div class="rec-card">
      <h3>🎓 Pendekatan Spesifik Program Studi Berisiko Tinggi</h3>
      <p>
        Distribusi kasus berdasarkan program studi menunjukkan bahwa tidak semua prodi memiliki tingkat risiko yang sama.
        Ketika dikaitkan dengan tingginya kontribusi depresi dan kecemasan, 
        maka program studi dengan nilai kasus tertinggi perlu menjadi target utama intervensi.
      </p>
    </div>

    <div class="rec-card">
      <h3>📊 Monitoring Berkelanjutan & Evaluasi Kebijakan</h3>
      <p>
        Dashboard visualisasi dan analisis korelasi sebaiknya tidak bersifat statis,
        melainkan digunakan untuk monitoring berkala.
      </p>
    </div>
  </div>
</section>


<style>
  .summary {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 16px;
    margin-bottom: 32px;
  }

  .card {
    background: white;
    padding: 16px;
    border-radius: 12px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.05);
  }

  .card p {
    color: #64748b;
    font-size: 14px;
    margin-bottom: 6px;
  }

  .card h2 {
    font-size: 28px;
    font-weight: 700;
  }

  .danger  { border-left: 4px solid #ef4444; }
  .warning { border-left: 4px solid #f59e0b; }
  .info    { border-left: 4px solid #3b82f6; }

  .charts {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 24px;
    margin-bottom: 32px;
  }

  
.bottom-section {
  margin-top: 16px;
}

.segment {
  display: inline-flex;
  background: #f1f1f1;
  padding: 6px;
  border-radius: 999px;
  gap: 6px;
  margin-bottom: 12px;
}

.segment button {
  border: none;
  background: transparent;
  padding: 10px 22px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  color: #6b7280;
  cursor: pointer;
  transition: all 0.2s ease;
}

.segment button:hover {
  color: #111827;
}

.segment button.active {
  background: white;
  color: #111827;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}


/* CHART LAYOUT */
.charts-row {
  display: grid;
  grid-template-columns: 1fr 3fr; /* 25% : 75% */
  gap: 24px;
  align-items: start;
}

.chart-small,
.chart-large {
  background: white;
  padding: 16px;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.05);
}

.recommendation {
  margin-top: 48px;
  padding: 32px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 8px 24px rgba(0,0,0,0.06);
}

.recommendation h2 {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 8px;
}

.subtitle {
  font-size: 14px;
  color: #64748b;
  margin-bottom: 24px;
}

.rec-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
}

.rec-card {
  padding: 20px;
  border-radius: 12px;
  background: #f8fafc;
}

.rec-card h3 {
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 8px;
}

.rec-card p {
  font-size: 14px;
  line-height: 1.6;
  color: #334155;
}
.correlation-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-top: 16px;
}

.corr-card {
  background: white;
  padding: 16px;
  border-radius: 12px;
  text-align: center;
  box-shadow: 0 4px 12px rgba(0,0,0,0.06);
}

.corr-card .label {
  font-size: 15px;
  color: #64748b;
  margin-bottom: 6px;
}

.corr-card .value {
  font-size: 20px;
  color: #000000;
  margin-bottom: 6px;
}

</style>
