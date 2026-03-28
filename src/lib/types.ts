export type AttendanceRecord = {
  id: string;
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
  status: 'Safe' | 'Warning';
  guidanceMessage: string;
  recordDate: Date;
};

export type AttendanceResult = {
  totalClasses: number;
  attendedClasses: number;
  percentage: number;
  status: 'Safe' | 'Warning';
  guidanceMessage: string;
};

export type CalculationState = {
  data: AttendanceResult | null;
  errors?: {
    totalClasses?: string[];
    attendedClasses?: string[];
    _form?: string[];
  } | null;
};
