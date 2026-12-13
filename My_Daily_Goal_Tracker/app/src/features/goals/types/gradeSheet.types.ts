export interface GradeSheetEntry {
  id: number;
  name: string;
  text: string;
  createdAt: string;
}

export interface CreateGradeSheetEntry {
  name: string;
  text: string;
}