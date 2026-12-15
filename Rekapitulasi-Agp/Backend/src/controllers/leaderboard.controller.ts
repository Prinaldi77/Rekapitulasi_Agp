import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabase';
import { ApiResponse, LeaderboardItemResponse, Participant, ParticipantScore, AssessmentItem } from '../types';
import { inferCriterionGroup } from '../utils/scoringCriteria';

/**
 * Controller: GET /api/leaderboard/:categoryId
 * Aggregates participant scores across judges and applies tie-breaker algorithm:
 * 1. Highest Grand Total
 * 2. Tie-Breaker 1: Highest PBB_DASAR Score
 * 3. Tie-Breaker 2: Highest DANTON Score
 */
export const getLeaderboard = async (
  req: Request<{ categoryId: string }>,
  res: Response<ApiResponse<LeaderboardItemResponse[]>>,
  next: NextFunction
): Promise<void> => {
  try {
    const { categoryId } = req.params;

    if (!categoryId) {
      res.status(400).json({
        success: false,
        message: 'Validasi gagal: Parameter categoryId wajib disi.',
      });
      return;
    }

    // 0. Verifikasi Status Publikasi Kategori & Otorisasi Akses
    const { data: categoryData, error: catError } = await supabase
      .from('categories')
      .select('id, is_published')
      .eq('id', categoryId)
      .maybeSingle();

    if (catError || !categoryData) {
      res.status(404).json({
        success: false,
        message: 'Kategori lomba tidak ditemukan.',
        data: [],
      });
      return;
    }

    // Jika kategori belum resmi dipublikasikan, hanya izinkan akses jika pemanggil adalah Panitia/Grand Master terautentikasi
    if (!categoryData.is_published) {
      let isAuthorizedStaff = false;
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        if (token) {
          try {
            const { data: { user } } = await supabase.auth.getUser(token);
            if (user) {
              const { data: profile } = await supabase
                .from('profiles')
                .select('role')
                .eq('id', user.id)
                .maybeSingle();
              const metaRole = String(user.user_metadata?.role || '').toUpperCase();
              const isReviewerUser =
                profile?.role === 'REVIEWER' ||
                metaRole === 'REVIEWER' ||
                (user.email || '').toLowerCase().startsWith('reviewer@');

              if (
                isReviewerUser ||
                (profile && (profile.role === 'GRAND_MASTER' || profile.role === 'OPERATOR'))
              ) {
                isAuthorizedStaff = true;
              }
            }
          } catch {
            isAuthorizedStaff = false;
          }
        }
      }

      if (!isAuthorizedStaff) {
        res.status(403).json({
          success: false,
          message: 'Papan nilai masih tersegel. Hasil akan dibuka serentak saat pengumuman resmi.',
          data: [],
        });
        return;
      }
    }

    // 1. Ambil Data Peserta dalam Kategori
    const { data: participantsData } = await supabase
      .from('participants')
      .select('*')
      .eq('category_id', categoryId)
      .order('show_number', { ascending: true });

    const participants: Participant[] = participantsData || [];

    if (participants.length === 0) {
      res.status(200).json({
        success: true,
        message: 'Belum ada data peserta untuk kategori ini.',
        data: [],
      });
      return;
    }

    // 2. Ambil Assessment Items Kategori untuk Mapping Group Type
    const { data: itemsData } = await supabase
      .from('criteria')
      .select('*')
      .eq('category_id', categoryId);

    const items: AssessmentItem[] = itemsData || [];
    const itemGroupMap = new Map<string, 'PBB_DASAR' | 'VARIASI_FORMASI' | 'DANTON'>(
      items.map((it) => [it.id, it.group_type])
    );

    // 3. Ambil Semua Skor Peserta
    const participantIds = participants.map((p) => p.id);
    const { data: scoresData } = await supabase
      .from('scores')
      .select('*')
      .in('participant_id', participantIds);

    const scores: ParticipantScore[] = scoresData || [];

    // Grouping Skor per Peserta
    const scoresByParticipant = new Map<string, ParticipantScore[]>();
    scores.forEach((sc) => {
      const list = scoresByParticipant.get(sc.participant_id) || [];
      list.push(sc);
      scoresByParticipant.set(sc.participant_id, list);
    });

    // 4. Hitung Total, Penalti & Materi per Peserta
    const rawLeaderboard: Omit<LeaderboardItemResponse, 'rank' | 'badge'>[] = participants.map((p) => {
      const pScores = scoresByParticipant.get(p.id) || [];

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

      pScores.forEach((sc) => {
        const val = sc.score_value || 0;
        const cid = String(sc.criterion_id || '');
        const group = inferCriterionGroup(cid, itemGroupMap);

        if (group === 'PBB_DASAR') pbbTotal += val;
        else if (group === 'VARIASI_FORMASI') variasiTotal += val;
        else if (group === 'DANTON') dantonTotal += val;
        else if (group === 'PENALTY') penaltyTotal += val;
        else if (group === 'MATERI') {
          if (cid === 'BANK_SOAL') bankSoal = val;
          else if (cid === 'SEMAPHORE') semaphore = val;
          else if (cid === 'MORSE') morse = val;
          else if (cid === 'PARADE_SEMAPHORE' || cid === 'MINI_PIONERING') miniPionering = val;
          else if (cid === 'KEBERSIHAN') kebersihan = val;
          else if (cid === 'FASHION_SHOW') fashionShow = val;
          else if (cid === 'ADMINISTRASI') administrasi = val;
          else if (cid === 'FOTO_EKSPRESI') fotoEkspresi = val;
        }
      });

      const grandTotal = Math.max(0, pbbTotal + variasiTotal + dantonTotal - penaltyTotal);
      const materiTotal =
        (bankSoal || 0) +
        (semaphore || 0) +
        (morse || 0) +
        (miniPionering || 0) +
        (kebersihan || 0);

      const rawGender = String(p.gender || 'PUTERA').toUpperCase();
      const gender: 'PUTERA' | 'PUTERI' = rawGender === 'PUTERI' || rawGender === 'PI' ? 'PUTERI' : 'PUTERA';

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

    // 5. Algoritma Tie-Breaker Sorting:
    // Sort 1: Grand Total -> Sort 2: PBB_DASAR -> Sort 3: DANTON
    rawLeaderboard.sort((a, b) => {
      // Primary: Grand Total Score
      if (b.grandTotal !== a.grandTotal) {
        return b.grandTotal - a.grandTotal;
      }
      // Secondary (Tie-Breaker 1): PBB_DASAR
      if (b.pbbTotal !== a.pbbTotal) {
        (a as any).isTieBroken = true;
        (b as any).isTieBroken = true;
        return b.pbbTotal - a.pbbTotal;
      }
      // Tertiary (Tie-Breaker 2): DANTON
      if (b.dantonTotal !== a.dantonTotal) {
        (a as any).isTieBroken = true;
        (b as any).isTieBroken = true;
        return b.dantonTotal - a.dantonTotal;
      }
      // Quaternary: VARIASI_FORMASI
      return b.variasiTotal - a.variasiTotal;
    });

    // 6. Tetapkan Peringkat & Badge Emas, Perak, Perunggu
    const rankedData: LeaderboardItemResponse[] = rawLeaderboard.map((item, index) => {
      const rank = index + 1;
      let badge: 'Gold' | 'Silver' | 'Bronze' | null = null;
      if (rank === 1) badge = 'Gold';
      else if (rank === 2) badge = 'Silver';
      else if (rank === 3) badge = 'Bronze';

      return {
        ...item,
        rank,
        badge,
      };
    });

    res.status(200).json({
      success: true,
      message: `Papan peringkat berhasil dikalkulasi untuk ${rankedData.length} peserta.`,
      data: rankedData,
    });
  } catch (err: any) {
    next(err);
  }
};
