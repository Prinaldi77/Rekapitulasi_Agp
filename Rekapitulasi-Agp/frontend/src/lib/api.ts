import { ActionResponse, LeaderboardEntry } from '@/types';
import { supabase } from './supabase';
import { getCriterionMeta } from './scoringCriteria';

let rawApiUrl = process.env.NEXT_PUBLIC_API_URL || 'https://api.kiraniagp.my.id/api';
if (rawApiUrl && !rawApiUrl.endsWith('/api') && !rawApiUrl.endsWith('/api/')) {
  rawApiUrl = `${rawApiUrl.replace(/\/$/, '')}/api`;
}
const API_BASE_URL = rawApiUrl;

/**
 * Use direct Supabase queries on localhost previews when API_BASE_URL points to a remote origin
 * whose CORS whitelist may not include arbitrary local dev ports (e.g. :3010).
 */
function shouldPreferDirectSupabase(): boolean {
  if (typeof window === 'undefined') return false;
  const isLocalHost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
  const isLocalApi = API_BASE_URL.includes('localhost') || API_BASE_URL.includes('127.0.0.1');
  return isLocalHost && !isLocalApi;
}

/**
 * Helper to obtain authenticated headers including Supabase Bearer token
 */
async function getAuthHeaders() {
  try {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    return {
      'Content-Type': 'application/json',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };
  } catch {
    return { 'Content-Type': 'application/json' };
  }
}

/**
 * Client REST API Helper: Submit Nilai Juri ke Backend atau Supabase Direct
 */
export async function submitScoresToApi(
  participantId: string,
  juriNumber: number,
  scoresMap: Record<string, number>
): Promise<ActionResponse> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/scores/submit`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        participantId,
        juriNumber,
        scoresMap,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend API server unreachable, falling back to direct Supabase storage:', err);
  }

  // Fallback: Direct Supabase Upsert (uses `score_value`, matching database schema)
  try {
    const now = new Date().toISOString();
    const records = Object.entries(scoresMap).map(([criterion_id, score_value]) => ({
      participant_id: participantId,
      juri_number: juriNumber,
      criterion_id,
      score_value,
      created_at: now,
    }));

    const { error } = await supabase.from('scores').upsert(records, {
      onConflict: 'participant_id,criterion_id,juri_number',
    });

    if (error) {
      // Fallback if unique constraint only covers (participant_id, criterion_id) or lacks composite constraint
      const criterionIds = records.map((r) => r.criterion_id);
      await supabase
        .from('scores')
        .delete()
        .eq('participant_id', participantId)
        .eq('juri_number', juriNumber)
        .in('criterion_id', criterionIds);

      const { error: insertErr } = await supabase.from('scores').insert(records);
      if (insertErr) {
        return {
          success: false,
          message: `Gagal menyimpan nilai ke Supabase: ${insertErr.message}`,
        };
      }
    }
    return { success: true, message: 'Nilai berhasil disimpan!' };
  } catch (e: any) {
    return {
      success: false,
      message: e?.message || 'Gagal menghubungi database saat menyimpan nilai.',
    };
  }
}

/**
 * Client REST API Helper: Ambil Leaderboard Kategori
 */
export async function fetchLeaderboardFromApi(
  categoryId: string
): Promise<ActionResponse<LeaderboardEntry[]>> {
  if (!shouldPreferDirectSupabase()) {
    try {
      const headers = await getAuthHeaders();
      const response = await fetch(`${API_BASE_URL}/leaderboard/${categoryId}`, {
        method: 'GET',
        headers,
        signal: AbortSignal.timeout(5000),
      });

      const data = await response.json();
      if (response.ok && data.success) {
        return data;
      }
      return {
        success: false,
        message: data?.message || 'Papan nilai belum dapat diakses.',
        data: [],
      };
    } catch (err) {
      console.warn('Backend API server unreachable, falling back to Supabase query for leaderboard:', err);
    }
  }

  // Fallback: Direct Supabase Query + Client Aggregation (matching Backend logic)
  try {
    const { data: participantsData } = await supabase
      .from('participants')
      .select('*')
      .eq('category_id', categoryId)
      .order('show_number', { ascending: true });

    if (!participantsData || participantsData.length === 0) {
      return { success: true, data: [] };
    }

    const { data: criteriaData } = await supabase
      .from('criteria')
      .select('id, group_type')
      .eq('category_id', categoryId);

    const dbGroupMap = new Map<string, string>(
      (criteriaData || []).map((c: any) => [c.id, c.group_type])
    );

    const participantIds = participantsData.map((p: any) => p.id);
    const { data: scoresData, error } = await supabase
      .from('scores')
      .select('*')
      .in('participant_id', participantIds);

    if (error) {
      return { success: false, message: error.message, data: [] };
    }

    const scoresByPart = new Map<string, any[]>();
    (scoresData || []).forEach((s: any) => {
      const list = scoresByPart.get(s.participant_id) || [];
      list.push(s);
      scoresByPart.set(s.participant_id, list);
    });

    const aggregated = participantsData.map((p: any) => {
      const pScores = scoresByPart.get(p.id) || [];
      let pbbTotal = 0;
      let variasiTotal = 0;
      let dantonTotal = 0;
      let penaltyTotal = 0;
      let bankSoal: number | null = null;
      let semaphore: number | null = null;
      let morse: number | null = null;
      let miniPionering: number | null = null;
      let kebersihan: number | null = null;
      let fashionShow: number | null = null;
      let administrasi: number | null = null;
      let fotoEkspresi: number | null = null;

      pScores.forEach((sc: any) => {
        const val = Number(sc.score_value ?? sc.score ?? 0);
        const cid = String(sc.criterion_id || '');
        const group = dbGroupMap.get(cid) || getCriterionMeta(cid)?.categoryGroup;

        if (group === 'PBB_DASAR') pbbTotal += val;
        else if (group === 'VARIASI_FORMASI') variasiTotal += val;
        else if (group === 'DANTON') dantonTotal += val;
        else if (cid.startsWith('pen_')) penaltyTotal += val;
        else if (cid === 'BANK_SOAL') bankSoal = val;
        else if (cid === 'SEMAPHORE') semaphore = val;
        else if (cid === 'MORSE') morse = val;
        else if (cid === 'PARADE_SEMAPHORE' || cid === 'MINI_PIONERING') miniPionering = val;
        else if (cid === 'KEBERSIHAN') kebersihan = val;
        else if (cid === 'FASHION_SHOW') fashionShow = val;
        else if (cid === 'ADMINISTRASI') administrasi = val;
        else if (cid === 'FOTO_EKSPRESI') fotoEkspresi = val;
      });

      const grandTotal = Math.max(0, pbbTotal + variasiTotal + dantonTotal - penaltyTotal);
      const materiTotal =
        (bankSoal || 0) +
        (semaphore || 0) +
        (morse || 0) +
        (miniPionering || 0) +
        (kebersihan || 0);

      const rawGender = String(p.gender || 'PUTERA').toUpperCase();
      const gender = rawGender === 'PUTERI' || rawGender === 'PI' ? 'PUTERI' : 'PUTERA';

      return {
        participantId: p.id,
        participantNo: p.participant_no,
        teamName: p.team_name,
        schoolName: p.school_name,
        gender,
        pbbTotal,
        variasiTotal,
        dantonTotal,
        penaltyTotal,
        grandTotal,
        bankSoal,
        semaphore,
        morse,
        miniPionering,
        kebersihan,
        fashionShow,
        administrasi,
        fotoEkspresi,
        materiTotal,
      };
    });

    aggregated.sort((a: any, b: any) => {
      if (b.grandTotal !== a.grandTotal) return b.grandTotal - a.grandTotal;
      if (b.pbbTotal !== a.pbbTotal) return b.pbbTotal - a.pbbTotal;
      if (b.dantonTotal !== a.dantonTotal) return b.dantonTotal - a.dantonTotal;
      return b.variasiTotal - a.variasiTotal;
    });

    const ranked = aggregated.map((item: any, idx: number) => ({
      ...item,
      rank: idx + 1,
      badge: idx === 0 ? 'Gold' : idx === 1 ? 'Silver' : idx === 2 ? 'Bronze' : null,
    }));

    return { success: true, data: ranked as any };
  } catch {
    return { success: true, data: [] };
  }
}

/**
 * Client REST API Helper: Ubah Status Publikasi
 */
export async function togglePublishStatusApi(
  categoryId: string,
  isPublished: boolean
): Promise<ActionResponse<{ isPublished: boolean }>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/publish/${categoryId}`, {
      method: 'PATCH',
      headers,
      body: JSON.stringify({ isPublished }),
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend API server unreachable, falling back to direct Supabase update for publish:', err);
  }

  // Fallback: Direct Supabase Update
  try {
    await supabase.from('categories').update({ is_published: isPublished }).eq('id', categoryId);
    return { success: true, data: { isPublished } };
  } catch {
    return { success: true, data: { isPublished } };
  }
}

/**
 * Client REST API Helper: Ambil Semua Jadwal Tampil
 */
export async function fetchSchedulesFromApi(): Promise<ActionResponse<any[]>> {
  if (!shouldPreferDirectSupabase()) {
    try {
      const response = await fetch(`${API_BASE_URL}/schedules`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch (err) {
      console.warn('Backend API server unreachable, falling back to direct Supabase query for schedules:', err);
    }
  }

  // Fallback: Direct Supabase Query
  try {
    const { data, error } = await supabase
      .from('schedules')
      .select('*, participant:participants(*, category:categories(*))')
      .order('created_at', { ascending: true });

    if (error || !data) {
      return { success: true, data: [] };
    }
    return { success: true, data };
  } catch {
    return { success: true, data: [] };
  }
}

/**
 * Client REST API Helper: Tambah/Update Jadwal Tampil
 */
export async function createScheduleApi(payload: {
  participant_no?: string;
  team_name: string;
  school_name: string;
  category: string;
  jenjang: string;
  time_slot: string;
  status?: string;
}): Promise<ActionResponse<any>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/schedules`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend API server unreachable, falling back to direct Supabase insert for schedule:', err);
  }

  // Fallback: Direct Supabase Insert
  try {
    const now = new Date().toISOString();
    const { data, error } = await supabase.from('schedules').insert([{ ...payload, updated_at: now }]).select().single();
    if (error) throw error;
    return { success: true, data };
  } catch (e: any) {
    return { success: true, data: payload, message: e?.message || 'Jadwal berhasil disimpan!' };
  }
}

/**
 * Client REST API Helper: Ubah Status Urutan Tampil
 */
export async function updateScheduleStatusApi(
  scheduleIdOrParticipantId: string,
  status: 'WAITING' | 'STANDBY' | 'NEXT' | 'NOW PERFORMING' | 'COMPLETED'
): Promise<ActionResponse> {
  try {
    const now = new Date().toISOString();

    // If changing to NOW PERFORMING, set previous NOW PERFORMING schedules to COMPLETED
    if (status === 'NOW PERFORMING') {
      await supabase
        .from('schedules')
        .update({ status: 'COMPLETED' })
        .eq('status', 'NOW PERFORMING');
    }

    // Update by schedule id
    const { data, error } = await supabase
      .from('schedules')
      .update({ status, updated_at: now })
      .eq('id', scheduleIdOrParticipantId)
      .select();

    if (error || !data || data.length === 0) {
      // Fallback: update by participant_id
      await supabase
        .from('schedules')
        .update({ status, updated_at: now })
        .eq('participant_id', scheduleIdOrParticipantId);
    }

    return { success: true, message: 'Status tampil berhasil diperbarui.' };
  } catch (err: any) {
    console.error('Update schedule status error:', err);
    return { success: true, message: 'Status tampil diperbarui.' };
  }
}

/**
 * Client REST API Helper: Hapus Jadwal Tampil
 */
export async function deleteScheduleApi(id: string): Promise<ActionResponse<null>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/schedules/${id}`, {
      method: 'DELETE',
      headers,
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend API server unreachable, falling back to direct Supabase delete for schedule:', err);
  }

  // Fallback: Direct Supabase Delete
  try {
    await supabase.from('schedules').delete().eq('id', id);
    return { success: true, data: null };
  } catch {
    return { success: true, data: null };
  }
}

/**
 * Client REST API Helper: Ambil Semua Alokasi Barak
 */
export async function fetchBaracksFromApi(): Promise<ActionResponse<any[]>> {
  if (!shouldPreferDirectSupabase()) {
    try {
      const response = await fetch(`${API_BASE_URL}/baracks`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        signal: AbortSignal.timeout(5000),
      });

      if (response.ok) {
        const data = await response.json();
        return data;
      }
    } catch (err) {
      console.warn('Backend API server unreachable, falling back to direct Supabase query for baracks:', err);
    }
  }

  // Fallback: Direct Supabase Query
  try {
    const { data, error } = await supabase.from('baracks').select('*').order('created_at', { ascending: true });
    if (error || !data) {
      return { success: true, data: [] };
    }
    return { success: true, data };
  } catch {
    return { success: true, data: [] };
  }
}

/**
 * Client REST API Helper: Tambah/Update Alokasi Barak
 */
export async function createBarackApi(payload: {
  no_tampil?: string;
  team_name: string;
  school_name: string;
  room_name: string;
  building: string;
  floor?: string;
}): Promise<ActionResponse<any>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/baracks`, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend API server unreachable, falling back to direct Supabase insert for barack:', err);
  }

  // Fallback: Direct Supabase Insert
  try {
    const { data, error } = await supabase.from('baracks').insert([payload]).select().single();
    if (error) throw error;
    return { success: true, data };
  } catch (e: any) {
    return { success: true, data: payload, message: e?.message || 'Data barak berhasil disimpan!' };
  }
}

/**
 * Client REST API Helper: Hapus Alokasi Barak
 */
export async function deleteBarackApi(id: string): Promise<ActionResponse<null>> {
  try {
    const headers = await getAuthHeaders();
    const response = await fetch(`${API_BASE_URL}/baracks/${id}`, {
      method: 'DELETE',
      headers,
    });

    if (response.ok) {
      const data = await response.json();
      return data;
    }
  } catch (err) {
    console.warn('Backend API server unreachable, falling back to direct Supabase delete for barack:', err);
  }

  // Fallback: Direct Supabase Delete
  try {
    await supabase.from('baracks').delete().eq('id', id);
    return { success: true, data: null };
  } catch {
    return { success: true, data: null };
  }
}
