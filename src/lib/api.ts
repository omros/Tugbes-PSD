const BASE_URL = 'https://auxesia.fun';

async function fetchJSON(path: string) {
  const res = await fetch(`${BASE_URL}${path}`);

  if (!res.ok) {
    const text = await res.text();
    console.error(text);
    throw new Error(`API error ${res.status} di ${path}`);
  }
  return res.json();
}

export async function predictMentalHealth(payload: {
  CGPA: number;
  Financial_Stress: number;
  Gender: string;
  Sleep_Quality: string;
  Physical_Activity: string;
  Diet_Quality: string;
}) {
  const res = await fetch(`${BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error('Gagal melakukan prediksi');
  }

  return res.json();
}

// summary
export const getDepresi = () => fetchJSON('/depresi');
export const getCemas = () => fetchJSON('/cemas');
export const getStress = () => fetchJSON('/stress');

// by jenis kelamin
export const getDepresiByGender = () => fetchJSON('/depresi?q=gender');
export const getCemasByGender = () => fetchJSON('/cemas?q=gender');
export const getStressByGender = () => fetchJSON('/stress?q=gender');

// by prodi
export const getDepresiByCourse = () => fetchJSON('/depresi?q=course');
export const getCemasByCourse = () => fetchJSON('/cemas?q=course');
export const getStressByCourse = () => fetchJSON('/stress?q=course');

// korelasi
export type CorrelationResponse = Record<
  string,
  Record<string, number>
>;
export const getKorelasi= (): Promise<CorrelationResponse> =>
  fetchJSON('/korelasi');



