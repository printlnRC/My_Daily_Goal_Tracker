import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ApiError, apiRequest } from '../../../lib/apiClient';
import type { GradeSheetEntry } from '../types/gradeSheet.types';

export function useGradeSheet() {
  const [gradeSheet, setGradeSheet] = useState<GradeSheetEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshGradeSheet = useCallback(async () => {
    setLoading(true);
    try {
      setGradeSheet(await apiRequest<GradeSheetEntry[]>('notes'));
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) return;
      console.error('Error fetching grade sheet:', error);
      toast.error('Impossible de charger la feuille de notes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshGradeSheet();
  }, [refreshGradeSheet]);

  return {
    gradeSheet,
    loading,
    refreshGradeSheet,
  };
}