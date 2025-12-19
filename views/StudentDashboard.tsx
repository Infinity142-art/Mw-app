
import React, { useState, useRef } from 'react';
import { Student, Teacher, Schedule, Lecture } from '../types';
import { Logo } from '../constants';
import { Button, Card, Badge, Input, Modal } from '../components/UI';

interface StudentDashboardProps {
  student: Student;
  allTeachers: Teacher[];
  schedules: Schedule[];
  lectures: Lecture[];
  onLogout: () => void;
  onUpdatePhoto: (url: string) => void;
  onSetFirstPassword: (password: string) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ 
  student, allTeachers, schedules, lectures, onLogout, onUpdatePhoto, onSetFirstPassword 
}) => {
  const [activeModule, setActiveModule] = useState<'schedule' | 'lectures' | 'materials' | 'teachers'>('schedule');
  const [firstPassword, setFirstPassword] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Photo Upload States
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [tempImage, setTempImage] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  if (student.isFirstLogin) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <Card className="max-w-md w-full p-8 shadow-xl">
          <div className="flex flex-col items-center mb-8">
            <Logo className="w-16 h-16 mb-4" />
            <h2 className="text-2xl font-bold text-blue-900">Welcome to MW!</h2>
            <p className="text-slate-500 text-center mt-2">Before we begin, please set a password for your new account.</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); onSetFirstPassword(firstPassword); }} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1">Your Code: <span className="font-mono text-blue-600">{student.code}</span></label>
              <Input 
                type="password" 
                placeholder="Set new password" 
                required 
                value={firstPassword}
                onChange={e => setFirstPassword(e.target.value)}
              />
            </div>
            <Button type="submit" className="w-full py-3">Activate Account</Button>
          </form>
        </Card>
      </div>
    );
  }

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

    // Use the canvas to "crop/resize" to a standard size
    const ctx = canvas.getContext('2d');
    const img = new Image();
    img.onload = () => {
      canvas.width = 300;
      canvas.height = 300;
      
      if (ctx) {
        ctx.clearRect(0, 0, 300, 300);
        
        // Simple center-crop logic
        const size = Math.min(img.width, img.height);
        const offsetX = (img.width - size) / 2;
        const offsetY = (img.height - size) / 2;
        
        // We simulate "zoom" by adjusting the source rectangle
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

  const filteredLectures = lectures.filter(l => 
    l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    l.subject.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden font-sans">
      {/* Hidden File Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        accept="image/*" 
        onChange={handleFileChange}
      />

      {/* Crop Modal */}
      <Modal 
        isOpen={isCropModalOpen} 
        onClose={() => setIsCropModalOpen(false)} 
        title="Crop Profile Photo"
      >
        <div className="space-y-6">
          <div className="relative aspect-square w-64 mx-auto rounded-full overflow-hidden border-4 border-slate-100 bg-slate-50">
            {tempImage && (
              <img 
                src={tempImage} 
                alt="Crop preview" 
                style={{ 
                  transform: `scale(${zoom})`,
                  transition: 'transform 0.1s ease-out'
                }}
                className="w-full h-full object-cover"
              />
            )}
            <div className="absolute inset-0 pointer-events-none ring-[100px] ring-black/40 rounded-full"></div>
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-600">Zoom Level: {Math.round(zoom * 100)}%</label>
            <input 
              type="range" 
              min="1" 
              max="3" 
              step="0.01" 
              value={zoom} 
              onChange={e => setZoom(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setIsCropModalOpen(false)}>Cancel</Button>
            <Button className="flex-1" onClick={handleApplyCrop}>Apply & Save</Button>
          </div>
          <canvas ref={canvasRef} className="hidden" />
        </div>
      </Modal>

      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col z-10">
        <div className="p-8 flex flex-col items-center">
          <div 
            className="w-24 h-24 rounded-full bg-slate-800 border-4 border-slate-700 shadow-xl overflow-hidden mb-4 cursor-pointer relative group"
            onClick={() => fileInputRef.current?.click()}
          >
            {student.profilePhoto ? (
              <img src={student.profilePhoto} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-500">
                {student.name[0]}
              </div>
            )}
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity text-[10px] font-black tracking-widest uppercase">
              Update Photo
            </div>
          </div>
          <h3 className="font-bold text-lg text-center truncate w-full">{student.name}</h3>
          <p className="text-xs text-slate-400 font-mono mt-1">{student.code}</p>
          <Badge color="blue" className="mt-2">Class {student.class}</Badge>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          {[
            { id: 'schedule', label: 'My Schedule', icon: '📅' },
            { id: 'lectures', label: 'Lectures', icon: '▶️' },
            { id: 'materials', label: 'Study Materials', icon: '📄' },
            { id: 'teachers', label: 'My Teachers', icon: '👨‍🏫' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveModule(item.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                activeModule === item.id ? 'bg-blue-600 text-white' : 'text-slate-400 hover:bg-slate-800'
              }`}
            >
              <span className="text-xl">{item.icon}</span>
              <span className="font-medium text-sm uppercase tracking-wide">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <Button variant="ghost" className="w-full text-slate-400 hover:text-white" onClick={onLogout}>
            Logout
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto p-10">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Logo className="w-10 h-10 md:hidden" />
            <div>
              <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase">Dashboard</h2>
              <p className="text-slate-500 font-medium">Fighting the math wars, one problem at a time.</p>
            </div>
          </div>
          <div className="relative w-full max-w-xs">
            <Input 
              placeholder="Search lectures, topics..." 
              className="pl-10" 
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
          </div>
        </header>

        {activeModule === 'schedule' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-8">
            <h3 className="text-xl font-bold flex items-center gap-2">Upcoming Classes</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {schedules.length === 0 ? (
                <div className="col-span-full py-20 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
                  <div className="text-4xl mb-4">💤</div>
                  <p className="text-slate-400 font-medium">No classes scheduled for you right now.</p>
                </div>
              ) : (
                schedules.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(s => {
                  const teacher = allTeachers.find(t => t.id === s.teacherId);
                  return (
                    <Card key={s.id} className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                      <div className="bg-blue-600 p-4 text-white">
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold uppercase tracking-widest bg-blue-500 px-2 py-1 rounded">{s.subject}</span>
                          <span className="text-xs font-bold uppercase">{s.date}</span>
                        </div>
                        <h4 className="mt-3 text-lg font-bold leading-tight">{s.topic}</h4>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-700 text-xs">
                            {teacher?.name[0]}
                          </div>
                          <div>
                            <p className="text-xs text-slate-400 font-bold uppercase">Teacher</p>
                            <p className="text-sm font-bold text-slate-700">{teacher?.name || 'Unknown'}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 text-slate-500 text-sm mb-4">
                          <span>⏰</span> {s.startTime} - {s.endTime}
                        </div>
                        <Button className="w-full">Join Class</Button>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </div>
        )}

        {activeModule === 'lectures' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-6">
            <h3 className="text-xl font-bold">Recorded Lectures</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredLectures.filter(l => l.type === 'video').length === 0 ? (
                <p className="text-slate-400">No video lectures found.</p>
              ) : (
                filteredLectures.filter(l => l.type === 'video').map(l => (
                  <Card key={l.id} className="overflow-hidden group">
                    <div className="aspect-video bg-slate-900 flex items-center justify-center relative">
                      <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white text-2xl group-hover:scale-110 transition-transform cursor-pointer">▶️</div>
                      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                        <Badge color="red">VIDEO</Badge>
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-lg group-hover:text-blue-600 transition-colors">{l.title}</h4>
                      <p className="text-sm text-slate-500">{l.subject} • Uploaded on {l.uploadDate}</p>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        )}

        {activeModule === 'materials' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-6">
            <h3 className="text-xl font-bold">Notes & Study Materials</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {lectures.filter(l => l.type !== 'video').map(l => (
                <Card key={l.id} className="p-4 hover:border-blue-300 transition-colors cursor-pointer group">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded bg-slate-50 flex items-center justify-center text-2xl group-hover:bg-blue-50 transition-colors">
                      {l.type === 'document' ? '📄' : '🖼️'}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-bold text-slate-800 line-clamp-1">{l.title}</h4>
                      <p className="text-xs text-slate-400">{l.subject}</p>
                    </div>
                    <Button variant="ghost" size="sm">View</Button>
                  </div>
                </Card>
              ))}
              {lectures.filter(l => l.type !== 'video').length === 0 && (
                <p className="text-slate-400 col-span-full">No documents or images found.</p>
              )}
            </div>
          </div>
        )}

        {activeModule === 'teachers' && (
          <div className="animate-in slide-in-from-bottom-4 duration-500 space-y-6">
            <h3 className="text-xl font-bold">Assigned Faculty</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allTeachers.filter(t => student.teacherIds.includes(t.id)).map(teacher => (
                <Card key={teacher.id} className="text-center p-8 hover:shadow-xl transition-all duration-300 group">
                  <div className="w-24 h-24 rounded-full bg-slate-100 border-4 border-white shadow-lg overflow-hidden mx-auto mb-4 group-hover:scale-105 transition-transform">
                    {teacher.profilePhoto ? (
                      <img src={teacher.profilePhoto} alt={teacher.name} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-3xl font-bold text-slate-300">
                        {teacher.name[0]}
                      </div>
                    )}
                  </div>
                  <h4 className="text-xl font-extrabold text-slate-900">{teacher.name}</h4>
                  <p className="text-blue-600 font-bold text-sm uppercase mb-3">{teacher.subjects.join(', ')}</p>
                  <div className="space-y-2 mb-6">
                    <div className="text-sm bg-slate-50 py-1 px-3 rounded-full inline-block font-medium text-slate-600">
                      🕒 {teacher.timing}
                    </div>
                    <p className="text-xs text-slate-400">Teacher Code: {teacher.code}</p>
                  </div>
                  <Button variant="secondary" className="w-full group-hover:bg-blue-600 group-hover:text-white group-hover:border-blue-600 transition-all">Message Teacher</Button>
                </Card>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default StudentDashboard;
