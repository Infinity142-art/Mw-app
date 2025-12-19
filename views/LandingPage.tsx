import React, { useState, useEffect } from 'react';
import { UserRole, Teacher, Student } from '../types';
import { Logo, PRE_REGISTERED_TEACHERS } from '../constants';
import { Button, Input, Card } from '../components/UI';

interface LandingPageProps {
  onLogin: (user: Teacher | Student, role: UserRole) => void;
  students: Student[];
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin, students }) => {
  const [activeTab, setActiveTab] = useState<UserRole>(UserRole.TEACHER);
  const [code, setCode] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);

  // Handle smooth tab transitions
  const handleTabChange = (role: UserRole) => {
    if (role === activeTab) return;
    setIsAnimating(true);
    setTimeout(() => {
      setActiveTab(role);
      setError('');
      setCode('');
      setPassword('');
      setIsAnimating(false);
    }, 200);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (activeTab === UserRole.TEACHER) {
      const teacher = PRE_REGISTERED_TEACHERS.find(t => t.code === code);
      // PER USER REQUEST: Teacher password will be teacher name
      if (teacher && password.toUpperCase() === teacher.name.toUpperCase()) {
        onLogin(teacher, UserRole.TEACHER);
      } else {
        setError('Invalid credentials. Hint: Password is Teacher Name.');
      }
    } else {
      const student = students.find(s => s.code === code);
      if (student) {
        if (student.isFirstLogin || student.password === password) {
          onLogin(student, UserRole.STUDENT);
        } else {
          setError('Invalid student password.');
        }
      } else {
        setError('Student code not recognized.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex flex-col items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md transition-all duration-700 ease-out transform translate-y-0 opacity-100">
        <div className="flex flex-col items-center mb-12 text-center animate-in fade-in slide-in-from-top-4 duration-1000">
          <Logo className="w-40 h-40 mb-6 shadow-[0_20px_50px_rgba(0,18,32,0.4)] border-4 border-white" />
          <h1 className="text-4xl font-black text-black tracking-tighter uppercase mb-1">MW</h1>
          <h2 className="text-xl font-bold text-slate-900 tracking-widest uppercase opacity-80">Mathematics Warrior</h2>
          <div className="h-1.5 w-16 bg-black mt-4 rounded-full"></div>
        </div>

        <Card className={`p-8 border-[3px] border-black bg-white shadow-[16px_16px_0px_0px_rgba(0,0,0,1)] transition-all duration-300 ${isAnimating ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}>
          <div className="flex mb-10 border-b-[3px] border-black/10">
            <button 
              onClick={() => handleTabChange(UserRole.TEACHER)}
              className={`flex-1 pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === UserRole.TEACHER ? 'text-black border-b-[6px] border-black' : 'text-slate-300 hover:text-slate-500'}`}
            >
              Faculty
            </button>
            <button 
              onClick={() => handleTabChange(UserRole.STUDENT)}
              className={`flex-1 pb-4 text-xs font-black uppercase tracking-[0.2em] transition-all duration-300 ${activeTab === UserRole.STUDENT ? 'text-black border-b-[6px] border-black' : 'text-slate-300 hover:text-slate-500'}`}
            >
              Warrior
            </button>
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-8">
            <div className="space-y-2">
              <label className="block text-[10px] font-black text-black uppercase tracking-widest ml-1">
                Access ID
              </label>
              <Input 
                type="text" 
                placeholder={activeTab === UserRole.TEACHER ? "MWT-00" : "S-00000"}
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                required
                className="border-[3px] border-black text-black font-black placeholder:text-slate-200 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all h-14 text-xl bg-white rounded-none"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-[10px] font-black text-black uppercase tracking-widest ml-1">
                Security Key
              </label>
              <Input 
                type="password" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required={activeTab === UserRole.TEACHER || (activeTab === UserRole.STUDENT && students.find(s => s.code === code && !s.isFirstLogin))}
                className="border-[3px] border-black text-black font-black placeholder:text-slate-200 focus:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all h-14 text-xl bg-white rounded-none"
              />
              {activeTab === UserRole.TEACHER && (
                <p className="text-[10px] text-slate-400 font-bold mt-2 uppercase tracking-tighter">Identity Confirmation: Use Your Name</p>
              )}
            </div>

            {error && (
              <div className="p-4 bg-red-50 text-red-700 text-[10px] font-black rounded-none border-[3px] border-red-200 animate-bounce">
                ERROR: {error}
              </div>
            )}

            <Button type="submit" className="w-full py-5 bg-black text-white hover:bg-[#1a1a1a] rounded-none border-[3px] border-black transition-all active:translate-x-1 active:translate-y-1 active:shadow-none font-black uppercase tracking-[0.25em] shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
              Authenticate
            </Button>
          </form>

          <div className="mt-12 pt-6 border-t-[3px] border-black/5 text-center">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.4em]">
              MW Systems &bull; 2025
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default LandingPage;
