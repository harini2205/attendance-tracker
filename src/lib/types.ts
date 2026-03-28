export type AttendanceRecord = {
  id: string;
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
  status: 'Safe' | 'Warning';
  recordDate: Date;
  classesToMiss?: number;
  classesToAttend?: number;
};

export type AttendanceResult = {
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
  status: 'Safe' | 'Warning';
  classesToMiss: number;
  classesToAttend: number;
};

export type CalculationState = {
  data: AttendanceResult | null;
  errors?: {
    totalClasses?: string[];
    attendedClasses?: string[];
    _form?: string[];
  } | null;
};
