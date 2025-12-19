
export enum UserRole {
  TEACHER = 'TEACHER',
  STUDENT = 'STUDENT'
}

export interface Teacher {
  id: string;
  name: string;
  code: string;
  password?: string;
  doj: string;
  classes: string[];
  subjects: string[];
  timing: string;
  profilePhoto?: string;
}

export interface Student {
  id: string;
  name: string;
  code: string;
  password?: string;
  class: string;
  enrolledSubjects: string[];
  teacherIds: string[];
  profilePhoto?: string;
  isFirstLogin: boolean;
}

export interface Lecture {
  id: string;
  teacherId: string;
  subject: string;
  class: string;
  title: string;
  url: string;
  type: 'video' | 'image' | 'document';
  uploadDate: string;
}

export interface Schedule {
  id: string;
  teacherId: string;
  subject: string;
  class: string;
  date: string;
  startTime: string;
  endTime: string;
  topic: string;
  meetingLink?: string;
}
