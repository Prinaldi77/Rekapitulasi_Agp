import { Request, Response, NextFunction } from 'express';
import { supabase } from '../config/supabase';
import { SubmitScoresPayload, ApiResponse, AssessmentItem, ParticipantScore } from '../types';
import {
  getPenaltyMaxPoints,
  getSingleMateriMax,
  getStaticCriterionRule,
} from '../utils/scoringCriteria';

/**
 * Controller: POST /api/scores/submit
 * Handles rapid score submission with server-side range validation and bulk upsert.
 */
export const submitScores = async (
  req: Request<{}, {}, SubmitScoresPayload>,
  res: Response<ApiResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const { participantId, juriNumber, scoresMap } = req.body;

    // 1. Validasi Input Dasar
    if (!participantId) {
      res.status(400).json({
        success: false,
        message: 'Validasi gagal: ID Peserta (participantId) wajib diisi.',
      });
      return;
    }

    if (!juriNumber || juriNumber < 1 || juriNumber > 3) {
      res.status(400).json({
        success: false,
        message: 'Validasi gagal: Nomor Juri (juriNumber) harus bernilai 1, 2, atau 3.',
      });
      return;
    }

    if (!scoresMap || typeof scoresMap !== 'object' || Object.keys(scoresMap).length === 0) {
      res.status(400).json({
        success: false,
        message: 'Validasi gagal: Map skor (scoresMap) tidak boleh kosong.',
      });
      return;
    }

    // 2. Ambil Kategori ID Peserta
    const { data: participantData, error: partError } = await supabase
      .from('participants')
      .select('id, category_id, team_name')
      .eq('id', participantId)
      .single();

    if (partError && !partError.message.includes('placeholder')) {
      console.warn('Warning fetching participant:', partError.message);
    }

    const categoryId = participantData?.category_id;

    // 3. Ambil Item Penilaian Kategori untuk Validasi Rentang Skor (Min & Max Score)
    let assessmentItems: AssessmentItem[] = [];
    if (categoryId) {
      const { data: itemsData } = await supabase
        .from('criteria')
        .select('*')
        .eq('category_id', categoryId);

      assessmentItems = itemsData || [];
    }

    const itemMap = new Map<string, AssessmentItem>(assessmentItems.map((item) => [item.id, item]));

    // 4. Server-Side Range Validation
    const upsertPayload: Omit<ParticipantScore, 'id' | 'created_at'>[] = [];

    for (const [itemId, scoreValue] of Object.entries(scoresMap)) {
      const numVal = Number(scoreValue);

      if (isNaN(numVal)) {
        res.status(400).json({
          success: false,
          message: `Validasi gagal: Nilai untuk item ID ${itemId} bukan berupa angka valid.`,
        });
        return;
      }

      const item = itemMap.get(itemId);
      if (item) {
        if (numVal < item.min_score || numVal > item.max_score) {
          res.status(400).json({
            success: false,
            message: `Validasi gagal: Nilai "${item.name}" (${numVal}) di luar rentang valid (${item.min_score} - ${item.max_score}).`,
          });
          return;
        }
      } else {
        const staticRule = getStaticCriterionRule(itemId);
        if (staticRule && (numVal < staticRule.min || numVal > staticRule.max)) {
          res.status(400).json({
            success: false,
            message: `Validasi gagal: Nilai kriteria ${itemId} (${numVal}) di luar rentang valid (${staticRule.min} - ${staticRule.max}).`,
          });
          return;
        }
        const penMax = getPenaltyMaxPoints(itemId);
        if (penMax !== undefined && (numVal < 0 || numVal > penMax)) {
          res.status(400).json({
            success: false,
            message: `Validasi gagal: Nilai penalti ${itemId} (${numVal}) di luar rentang valid (0 - ${penMax}).`,
          });
          return;
        }
        const materiMax = getSingleMateriMax(itemId);
        if (materiMax !== undefined && (numVal < 0 || numVal > materiMax)) {
          res.status(400).json({
            success: false,
            message: `Validasi gagal: Nilai materi ${itemId} (${numVal}) di luar rentang valid (0 - ${materiMax}).`,
          });
          return;
        }
      }

      upsertPayload.push({
        participant_id: participantId,
        criterion_id: itemId,
        juri_number: juriNumber,
        score_value: numVal,
      });
    }

    // 5. Bulk Upsert ke Supabase
    const { error: upsertError } = await supabase.from('scores').upsert(upsertPayload, {
      onConflict: 'participant_id,criterion_id,juri_number',
    });

    if (upsertError) {
      console.error('Supabase upsert error:', upsertError.message);
      res.status(500).json({
        success: false,
        message: `Gagal menyimpan nilai ke database: ${upsertError.message}`,
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Berhasil menyimpan ${upsertPayload.length} item nilai untuk Juri ${juriNumber}!`,
      data: { count: upsertPayload.length },
    });
  } catch (err: any) {
    next(err);
  }
};
