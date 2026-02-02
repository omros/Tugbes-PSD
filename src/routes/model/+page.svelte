<script lang="ts">
  import { predictMentalHealth } from '$lib/api';

  let form = {
    CGPA: 4,
    Financial_Stress: 3,
    Gender: 'Male',
    Sleep_Quality: 'Good',
    Physical_Activity: 'Moderate',
    Diet_Quality: 'Average'
  };

  let loading = false;
  let error = '';
  let result: null | {
    prediction: string;
    probability: string;
  } = null;

  async function handlePredict() {
    loading = true;
    error = '';
    result = null;

    try {
      result = await predictMentalHealth(form);
    } catch (e) {
      error = 'Prediksi gagal. Coba lagi.';
    } finally {
      loading = false;
    }
  }
</script>

<section class="model-page">
  <h1>Prediksi Kondisi Mental Mahasiswa</h1>
  <p class="desc">
    Masukkan data mahasiswa untuk memprediksi tingkat stres mental menggunakan model machine learning.
  </p>

  <!-- FORM -->
  <div class="form-card">
    <label>
      CGPA
      <input type="number" step="0.01" bind:value={form.CGPA} />
    </label>

    <label>
      Financial Stress (1–5)
      <input type="number" min="1" max="5" bind:value={form.Financial_Stress} />
    </label>

    <label>
      Gender
      <select bind:value={form.Gender}>
        <option>Male</option>
        <option>Female</option>
      </select>
    </label>

    <label>
      Sleep Quality
      <select bind:value={form.Sleep_Quality}>
        <option>Good</option>
        <option>Average</option>
        <option>Poor</option>
      </select>
    </label>

    <label>
      Physical Activity
      <select bind:value={form.Physical_Activity}>
        <option>Low</option>
        <option>Moderate</option>
        <option>High</option>
      </select>
    </label>

    <label>
      Diet Quality
      <select bind:value={form.Diet_Quality}>
        <option>Poor</option>
        <option>Average</option>
        <option>Good</option>
      </select>
    </label>

    <button on:click={handlePredict} disabled={loading}>
      {loading ? 'Memproses...' : 'Prediksi'}
    </button>
  </div>

  <!-- RESULT -->
  {#if result}
    <div class="result-card">
      <h2>Hasil Prediksi</h2>
      <p class="label">{result.prediction}</p>
      <p class="prob">Probabilitas: {result.probability}</p>

      <p class="note">
        Hasil ini merupakan estimasi berbasis model dan tidak menggantikan diagnosis profesional.
      </p>
    </div>
  {/if}

  {#if error}
    <p class="error">{error}</p>
  {/if}
</section>

<style>
  .model-page {
    max-width: 720px;
    margin: 0 auto;
    padding: 32px;
  }

  h1 {
    font-size: 24px;
    font-weight: 700;
    margin-bottom: 6px;
  }

  .desc {
    color: #64748b;
    margin-bottom: 24px;
  }

  .form-card {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 16px;
    background: white;
    padding: 24px;
    border-radius: 14px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.05);
  }

  label {
    display: flex;
    flex-direction: column;
    font-size: 14px;
    gap: 4px;
  }

  input, select {
    padding: 8px 10px;
    border-radius: 8px;
    border: 1px solid #cbd5f5;
  }

  button {
    grid-column: span 2;
    margin-top: 12px;
    padding: 12px;
    border-radius: 10px;
    background: #2563eb;
    color: white;
    font-weight: 600;
    border: none;
    cursor: pointer;
  }

  button:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }

  .result-card {
    margin-top: 24px;
    padding: 20px;
    border-radius: 14px;
    background: #f8fafc;
    border-left: 5px solid #3b82f6;
  }

  .label {
    font-size: 20px;
    font-weight: 700;
    margin: 6px 0;
  }

  .prob {
    font-size: 14px;
    color: #334155;
  }

  .note {
    margin-top: 12px;
    font-size: 12px;
    color: #64748b;
  }

  .error {
    margin-top: 16px;
    color: #dc2626;
  }
</style>
