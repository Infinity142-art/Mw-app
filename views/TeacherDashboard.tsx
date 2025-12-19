
import React, { useState, useRef } from 'react';
import { Teacher, Student, Schedule, Lecture, UserRole } from '../types';
import { Logo, ALL_CLASSES, ALL_SUBJECTS } from '../constants';
import { Button, Input, Select, Card, Badge, Modal } from '../components/UI';

interface TeacherDashboardProps {
  teacher: Teacher;
  students: Student[];
  schedules: Schedule[];
  lectures: Lecture[];
  onLogout: () => void;
  onCreateStudent: (student: Student) => void;
  onCreateSchedule: (schedule: Schedule) => void;
  onDeleteSchedule: (id: string) => void;
  onUploadLecture: (lecture: Lecture) => void;
  onUpdatePhoto: (url: string) => void;
}

const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ 
  teacher, students, schedules, lectures, onLogout, 
  onCreateStudent, onCreateSchedule, onDeleteSchedule, onUploadLecture, onUpdatePhoto 
}) => {
  const [activeModule, setActiveModule] = useState<'profile' | 'content' | 'scheduler' | 'students'>('profile');

  // Photo Upload States
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Form States
  const [newStudent, setNewStudent] = useState({ name: '', class: ALL_CLASSES[0], subjects: [] as string[] });
  const [newSchedule, setNewSchedule] = useState({ date: '', startTime: '', endTime: '', topic: '', subject: teacher.subjects[0], class: teacher.classes[0] });
  const [newLecture, setNewLecture] = useState({ title: '', subject: teacher.subjects[0], class: teacher.classes[0], type: 'video' as 'video' | 'image' | 'document', url: '' });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setTempImage(event.target?.result as string);
        setIsCropModalOpen(true);
        setZoom(1);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyCrop = () => {
    const canvas = canvasRef.current;
    if (!canvas || !tempImage) return;

    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = 300;
      canvas.height = 300;
      if (ctx) {
        ctx.clearRect(0, 0, 300, 300);
        const size = Math.min(img.width, img.height);
        const offsetX = (img.width - size) / 2;
        const offsetY = (img.height - size) / 2;
        const zoomedSize = size / zoom;
        const zoomedOffsetX = offsetX + (size - zoomedSize) / 2;
        const zoomedOffsetY = offsetY + (size - zoomedSize) / 2;
        ctx.drawImage(img, zoomedOffsetX, zoomedOffsetY, zoomedSize, zoomedSize, 0, 0, 300, 300);
        const croppedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
        onUpdatePhoto(croppedDataUrl);
        setIsCropModalOpen(false);
        setTempImage(null);
      }
    };
    img.src = tempImage;
  };

  const handleCreateStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const studentCode = `S-${Math.floor(10000 + Math.random() * 90000)}`;
    const student: Student = {
      id: Date.now().toString(),
      name: newStudent.name,
      code: studentCode,
      class: newStudent.class,
      enrolledSubjects: newStudent.subjects.length > 0 ? newStudent.subjects : [teacher.subjects[0]],
      teacherIds: [teacher.id],
      isFirstLogin: true
    };
    onCreateStudent(student);
    setNewStudent({ name: '', class: ALL_CLASSES[0], subjects: [] });
    alert(`Student created! Code: ${studentCode}`);
  };

  const handleCreateScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const schedule: Schedule = {
      id: Date.now().toString(),
      teacherId: teacher.id,
      ...newSchedule
    };
    onCreateSchedule(schedule);
    setNewSchedule({ ...newSchedule, topic: '', date: '', startTime: '', endTime: '' });
  };

  const handleUploadLectureSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lecture: Lecture = {
      id: Date.now().toString(),
      teacherId: teacher.id,
      uploadDate: new Date().toISOString().split('T')[0],
      ...newLecture
    };
    onUploadLecture(lecture);
    setNewLecture({ ...newLecture, title: '', url: '' });
  };

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />
      
      <Modal isOpen={isCropModalOpen} onClose={() => setIsCropModalOpen(false)} title="Update Profile Photo">
        <div className="space-y-6">
          <div className="relative aspect-square w-64 mx-auto rounded-full overflow-hidden border-4 border-slate-100 bg-slate-50">
            {tempImage && (
              <img 
                src={tempImage} 
                alt="Crop preview" 
                style={{ transform: `scale(${zoom})`, transition: 'transform 0.1s ease-out' }}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 pointer-events-none ring-[100px] ring-black/40 rounded-full"></div>
          </div>
          <div className="space-y-2">
            <label className="text-sm font-black uppercase tracking-widest text-black">Zoom</label>
            <input 
              type="range" min="1" max="3" step="0.01" value={zoom} 
              onChange={e => setZoom(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-black"
            />
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setIsCropModalOpen(false)}>Cancel</Button>
            <Button className="flex-1" onClick={handleApplyCrop}>Save Changes</Button>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </Modal>

      {/* Sidebar */}
      <aside className="w-64 bg-black text-white flex flex-col shadow-2xl z-10 transition-all duration-500">
        <div className="p-8 flex flex-col items-center gap-6 border-b border-white/10">
          <Logo className="w-20 h-20" />
          <div className="text-center">
            <h1 className="font-black text-xl tracking-tighter uppercase leading-none">MW</h1>
            <p className="text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] mt-1">Faculty Access</p>
          </div>
        </div>
        
        <nav className="flex-1 mt-6 px-4 space-y-2">
          {[
            { id: 'profile', label: 'Dashboard', icon: '📊' },
            { id: 'content', label: 'Materials', icon: '📁' },
            { id: 'scheduler', label: 'Planner', icon: '⏳' },
            { id: 'students', label: 'Warriors', icon: '⚔️' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id as any)}
              className={`w-full flex items-center gap-4 px-4 py-4 rounded-none transition-all duration-300 ${
                activeModule === item.id ? 'bg-white text-black font-black' : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="text-[10px] font-black uppercase tracking-widest">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-white/10">
          <Button variant="ghost" className="w-full text-slate-400 hover:text-white" onClick={onLogout}>
            Exit Portal
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-10">
        <header className="mb-12 flex justify-between items-center animate-in fade-in slide-in-from-left-4 duration-700">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Authenticated Faculty</p>
            <h2 className="text-4xl font-black text-black tracking-tighter uppercase">{teacher.name}</h2>
            <div className="flex gap-2 pt-2">
              <Badge color="black">ID: {teacher.code}</Badge>
              {teacher.subjects.map(s => <Badge key={s} color="blue">{s}</Badge>)}
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-right hidden md:block">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Office Hours</p>
              <p className="text-sm font-black text-black">{teacher.timing}</p>
            </div>
            <div 
              className="w-20 h-20 rounded-full bg-white border-[3px] border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] overflow-hidden cursor-pointer group relative transition-all"
              onClick={() => fileInputRef.current?.click()}
            >
              {teacher.profilePhoto ? (
                <img src={teacher.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-black font-black text-2xl">
                  {teacher.name[0]}
                </div>
              )}
              <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all">
                <span className="text-[8px] font-black text-white uppercase tracking-tighter">EDIT</span>
              </div>
            </div>
          </div>
        </header>

        {activeModule === 'profile' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <Card className="p-8 border-[3px] border-black bg-white shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] col-span-2">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-8 pb-4 border-b-2 border-slate-100">Performance Metrics</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  {[
                    { label: 'Total Warriors', val: students.length, color: 'text-black' },
                    { label: 'Planned Classes', val: schedules.length, color: 'text-blue-600' },
                    { label: 'Content Items', val: lectures.length, color: 'text-green-600' },
                    { label: 'Classes Handled', val: teacher.classes.length, color: 'text-red-600' },
                  ].map(stat => (
                    <div key={stat.label}>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-tight">{stat.label}</p>
                      <p className={`text-4xl font-black ${stat.color}`}>{stat.val}</p>
                    </div>
                  ))}
                </div>
              </Card>
              <Card className="p-8 border-[3px] border-black bg-black text-white shadow-[12px_12px_0px_0px_rgba(0,0,0,0.1)]">
                <h3 className="text-sm font-black text-white uppercase tracking-widest mb-6">System Status</h3>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Server</span>
                    <Badge color="green">ONLINE</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] font-black text-slate-400 uppercase">Database</span>
                    <Badge color="green">SYNCED</Badge>
                  </div>
                  <div className="pt-4 mt-4 border-t border-white/10">
                    <p className="text-[10px] font-black text-slate-400 uppercase">Last Entry</p>
                    <p className="text-xs font-bold mt-1">{lectures.length > 0 ? lectures[0].uploadDate : 'No activity'}</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeModule === 'content' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="p-8 border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] lg:col-span-1">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-6">Archive Content</h3>
                <form onSubmit={handleUploadLectureSubmit} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Subject Title</label>
                    <Input required value={newLecture.title} onChange={e => setNewLecture({...newLecture, title: e.target.value})} placeholder="GEOMETRY 101" className="border-2 border-black font-black" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Class</label>
                      <Select value={newLecture.class} onChange={e => setNewLecture({...newLecture, class: e.target.value})} className="border-2 border-black font-black">
                        {teacher.classes.map(c => <option key={c} value={c}>{c}</option>)}
                      </Select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Module</label>
                      <Select value={newLecture.subject} onChange={e => setNewLecture({...newLecture, subject: e.target.value})} className="border-2 border-black font-black">
                        {teacher.subjects.map(s => <option key={s} value={s}>{s}</option>)}
                      </Select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Media Format</label>
                    <div className="grid grid-cols-3 gap-2">
                      {['video', 'image', 'document'].map(t => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setNewLecture({...newLecture, type: t as any})}
                          className={`py-3 text-[10px] font-black uppercase tracking-widest border-2 transition-all ${newLecture.type === t ? 'bg-black text-white border-black' : 'bg-white text-black border-slate-200'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">External Pointer (URL)</label>
                    <Input required value={newLecture.url} onChange={e => setNewLecture({...newLecture, url: e.target.value})} placeholder="HTTPS://..." className="border-2 border-black font-black" />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-black text-white hover:bg-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">Store Material</Button>
                </form>
              </Card>

              <Card className="p-8 border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,0.05)] lg:col-span-2">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-6">Repository Feed</h3>
                <div className="space-y-4">
                  {lectures.length === 0 ? (
                    <div className="text-center py-20 text-slate-300 font-black uppercase tracking-widest">No materials indexed</div>
                  ) : (
                    lectures.map(lecture => (
                      <div key={lecture.id} className="flex items-center justify-between p-6 border-2 border-slate-100 hover:border-black transition-all group">
                        <div className="flex items-center gap-6">
                          <div className={`w-14 h-14 flex items-center justify-center text-xl border-2 ${lecture.type === 'video' ? 'bg-red-50 border-red-100 text-red-600' : 'bg-slate-50 border-slate-100 text-black'}`}>
                            {lecture.type === 'video' ? '▶️' : lecture.type === 'image' ? '🖼️' : '📄'}
                          </div>
                          <div>
                            <h4 className="font-black text-black uppercase tracking-tight">{lecture.title}</h4>
                            <div className="flex gap-3 mt-1">
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lecture.class}</span>
                              <span className="text-[10px] font-bold text-slate-300 uppercase">&bull;</span>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{lecture.subject}</span>
                            </div>
                          </div>
                        </div>
                        <a href={lecture.url} target="_blank" rel="noreferrer" className="px-6 py-2 bg-slate-50 text-black text-[10px] font-black uppercase tracking-widest hover:bg-black hover:text-white transition-all">Open Link</a>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeModule === 'scheduler' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="p-8 border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] lg:col-span-1">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-6">New Tactical Session</h3>
                <form onSubmit={handleCreateScheduleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Operation Topic</label>
                    <Input required value={newSchedule.topic} onChange={e => setNewSchedule({...newSchedule, topic: e.target.value})} placeholder="CALCULUS WARS" className="border-2 border-black font-black" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Target Date</label>
                    <Input type="date" required value={newSchedule.date} onChange={e => setNewSchedule({...newSchedule, date: e.target.value})} className="border-2 border-black font-black" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Commence</label>
                      <Input type="time" required value={newSchedule.startTime} onChange={e => setNewSchedule({...newSchedule, startTime: e.target.value})} className="border-2 border-black font-black" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Conclude</label>
                      <Input type="time" required value={newSchedule.endTime} onChange={e => setNewSchedule({...newSchedule, endTime: e.target.value})} className="border-2 border-black font-black" />
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 bg-black text-white hover:bg-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">Schedule Session</Button>
                </form>
              </Card>

              <Card className="p-8 border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,0.05)] lg:col-span-2">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-6">Upcoming Missions</h3>
                <div className="space-y-4">
                  {schedules.length === 0 ? (
                    <div className="text-center py-20 text-slate-300 font-black uppercase tracking-widest">No operations planned</div>
                  ) : (
                    schedules.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(s => (
                      <div key={s.id} className="flex items-center justify-between p-6 border-2 border-slate-100 hover:border-black transition-all">
                        <div className="flex items-center gap-6">
                          <div className="text-center bg-black p-4 min-w-[80px] text-white">
                            <p className="text-[10px] font-black uppercase leading-none">{new Date(s.date).toLocaleDateString('en-US', { month: 'short' })}</p>
                            <p className="text-2xl font-black mt-1 leading-none">{new Date(s.date).getDate()}</p>
                          </div>
                          <div>
                            <h4 className="font-black text-black uppercase tracking-tight">{s.topic}</h4>
                            <p className="text-[10px] font-black text-slate-400 mt-1 uppercase tracking-widest">{s.startTime} - {s.endTime} &bull; CLASS {s.class} &bull; {s.subject}</p>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 font-black" onClick={() => onDeleteSchedule(s.id)}>ABORT</Button>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeModule === 'students' && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <Card className="p-8 border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] lg:col-span-1">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-6">Enroll New Warrior</h3>
                <form onSubmit={handleCreateStudentSubmit} className="space-y-6">
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Warrior Name</label>
                    <Input required value={newStudent.name} onChange={e => setNewStudent({...newStudent, name: e.target.value})} placeholder="FULL NAME" className="border-2 border-black font-black" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Class Assignment</label>
                    <Select value={newStudent.class} onChange={e => setNewStudent({...newStudent, class: e.target.value})} className="border-2 border-black font-black">
                      {ALL_CLASSES.map(c => <option key={c} value={c}>{c}</option>)}
                    </Select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-black uppercase tracking-widest mb-2">Module Enrollment</label>
                    <div className="grid grid-cols-1 gap-2 h-40 overflow-y-auto p-4 border-2 border-slate-100 bg-slate-50">
                      {ALL_SUBJECTS.map(s => (
                        <label key={s} className="flex items-center gap-3 text-[10px] font-black text-black uppercase cursor-pointer">
                          <input 
                            type="checkbox" 
                            checked={newStudent.subjects.includes(s)}
                            className="w-4 h-4 accent-black"
                            onChange={(e) => {
                              if (e.target.checked) setNewStudent({...newStudent, subjects: [...newStudent.subjects, s]});
                              else setNewStudent({...newStudent, subjects: newStudent.subjects.filter(sub => sub !== s)});
                            }}
                          /> {s}
                        </label>
                      ))}
                    </div>
                  </div>
                  <Button type="submit" className="w-full h-14 bg-black text-white hover:bg-slate-800 shadow-[4px_4px_0px_0px_rgba(0,0,0,0.2)]">Enlist Warrior</Button>
                </form>
              </Card>

              <Card className="p-8 border-[3px] border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,0.05)] lg:col-span-2">
                <h3 className="text-sm font-black text-black uppercase tracking-widest mb-6">Battalion Roster</h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b-2 border-slate-100">
                        <th className="pb-4">Name</th>
                        <th className="pb-4">Access Code</th>
                        <th className="pb-4">Rank</th>
                        <th className="pb-4 text-right">Operations</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {students.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-20 text-center text-slate-300 font-black uppercase tracking-widest">No warriors enameled</td>
                        </tr>
                      ) : (
                        students.map(s => (
                          <tr key={s.id} className="group hover:bg-slate-50 transition-all">
                            <td className="py-6">
                              <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-full bg-black text-white flex items-center justify-center font-black text-xs">
                                  {s.profilePhoto ? <img src={s.profilePhoto} className="w-full h-full object-cover rounded-full" /> : s.name[0]}
                                </div>
                                <span className="font-black text-black uppercase tracking-tight">{s.name}</span>
                              </div>
                            </td>
                            <td className="py-6 font-mono text-xs font-black text-blue-600">{s.code}</td>
                            <td className="py-6">
                              <Badge color="black">CLASS {s.class}</Badge>
                            </td>
                            <td className="py-6 text-right">
                              <Button variant="ghost" size="sm" className="font-black text-[9px]">MANAGE</Button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default TeacherDashboard;
