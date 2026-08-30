export interface SupervisionBooking {
  id: string;
  sessionNumber: 'ครั้งที่ 1' | 'ครั้งที่ 2' | 'ครั้งที่ 3' | 'ครั้งที่ 4' | '';
  fullName: string;
  schoolName: string;
  subject: string;
  topic: string;
  supervisionDate: string;
  supervisionTime: string;
  classroom: string;
  studentCount: number | '';
  hasKapibarianAccount: 'มี' | 'ไม่มี' | '';
  submittedAt: string;
}

export interface MentorInfo {
  name: string;
  role: string;
  organization: string;
  group: string;
  phone: string;
  lineId: string;
  email?: string;
  photoUrl?: string;
}

export type ActivePage = 'landing' | 'form' | 'admin' | 'schedule-list' | 'gas-guide';
