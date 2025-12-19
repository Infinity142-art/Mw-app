
import React, { useState, useEffect } from 'react';
import { UserRole, Teacher, Student, Schedule, Lecture } from './types';
import LandingPage from './views/LandingPage';
import TeacherDashboard from './views/TeacherDashboard';
import StudentDashboard from './views/StudentDashboard';
import { PRE_REGISTERED_TEACHERS } from './constants';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<Teacher | Student | null>(null);
  const [role, setRole] = useState<UserRole | null>(null);
  
  // Persistence Layer Simulation
  const [allStudents, setAllStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('mw_students');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [allSchedules, setAllSchedules] = useState<Schedule[]>(() => {
    const saved = localStorage.getItem('mw_schedules');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [allLectures, setAllLectures] = useState<Lecture[]>(() => {
    const saved = localStorage.getItem('mw_lectures');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('mw_students', JSON.stringify(allStudents));
  }, [allStudents]);

  useEffect(() => {
    localStorage.setItem('mw_schedules', JSON.stringify(allSchedules));
  }, [allSchedules]);

  useEffect(() => {
    localStorage.setItem('mw_lectures', JSON.stringify(allLectures));
  }, [allLectures]);

  const handleLogin = (user: Teacher | Student, userRole: UserRole) => {
    setCurrentUser(user);
    setRole(userRole);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setRole(null);
  };

  const handleCreateStudent = (student: Student) => {
    setAllStudents(prev => [...prev, student]);
  };

  const handleCreateSchedule = (schedule: Schedule) => {
    setAllSchedules(prev => [...prev, schedule]);
  };

  const handleDeleteSchedule = (id: string) => {
    setAllSchedules(prev => prev.filter(s => s.id !== id));
  };

  const handleUploadLecture = (lecture: Lecture) => {
    setAllLectures(prev => [...prev, lecture]);
  };

  const handleUpdateProfilePhoto = (photoUrl: string) => {
    if (!currentUser) return;
    const updated = { ...currentUser, profilePhoto: photoUrl };
    setCurrentUser(updated);
    
    if (role === UserRole.TEACHER) {
      // For demo, we don't persist teacher updates back to constant array
    } else {
      setAllStudents(prev => prev.map(s => s.id === updated.id ? (updated as Student) : s));
    }
  };

  const handleFirstLoginPasswordSet = (password: string) => {
    if (role === UserRole.STUDENT && currentUser) {
      const updated = { ...currentUser, password, isFirstLogin: false } as Student;
      setCurrentUser(updated);
      setAllStudents(prev => prev.map(s => s.id === updated.id ? updated : s));
    }
  };

  if (!currentUser) {
    return <LandingPage onLogin={handleLogin} students={allStudents} />;
  }

  if (role === UserRole.TEACHER) {
    return (
      <TeacherDashboard 
        teacher={currentUser as Teacher} 
        students={allStudents.filter(s => s.teacherIds.includes(currentUser.id))}
        schedules={allSchedules.filter(s => s.teacherId === currentUser.id)}
        lectures={allLectures.filter(l => l.teacherId === currentUser.id)}
        onLogout={handleLogout}
        onCreateStudent={handleCreateStudent}
        onCreateSchedule={handleCreateSchedule}
        onDeleteSchedule={handleDeleteSchedule}
        onUploadLecture={handleUploadLecture}
        onUpdatePhoto={handleUpdateProfilePhoto}
      />
    );
  }

  return (
    <StudentDashboard 
      student={currentUser as Student}
      allTeachers={PRE_REGISTERED_TEACHERS}
      schedules={allSchedules.filter(s => (currentUser as Student).teacherIds.includes(s.teacherId) && s.class === (currentUser as Student).class)}
      lectures={allLectures.filter(l => (currentUser as Student).teacherIds.includes(l.teacherId) && l.class === (currentUser as Student).class)}
      onLogout={handleLogout}
      onUpdatePhoto={handleUpdateProfilePhoto}
      onSetFirstPassword={handleFirstLoginPasswordSet}
    />
  );
};

export default App;
