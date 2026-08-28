import { useState, useEffect } from 'react';
import { supabase, HOSTEL, CATS, STEP_META } from './lib/supabase';
import { AnimatePresence, motion } from 'framer-motion';
import { AppleDock } from './components/AppleDock';
import { Header } from './components/Header';
import { HomeView } from './components/HomeView';
import { TicketsView } from './components/TicketsView';
import { SubmitView } from './components/SubmitView';
import { AnnouncementsView } from './components/AnnouncementsView';
import { ProfileView } from './components/ProfileView';
import { TicketDetailView } from './components/TicketDetailView';
import { LightboxModal } from './components/LightboxModal';

import { LoginScreen } from './components/LoginScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { EmergencyAlert } from './components/EmergencyAlert';

const pageVariants = {
  initial: { opacity: 0, y: 20, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] } },
  exit: { opacity: 0, y: -12, scale: 0.98, transition: { duration: 0.2 } },
};

export default function App() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [lightboxUrl, setLightboxUrl] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [eco, setEco] = useState({ closed: 0, water: 0, power: 0 });
  const [announcements, setAnnouncements] = useState([]);
  const [showEmergency, setShowEmergency] = useState(false);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    const checkAuth = async () => {
      const stored = localStorage.getItem('student_auth');
      if (stored) {
        const pData = JSON.parse(stored);
        setUser({ uid: pData.id, email: pData.email });
        setProfile({
          name: pData.name || 'Student',
          email: pData.email || '',
          regNo: pData.reg_no || '—',
          floor: pData.floor || null,
          room: pData.room || '',
          role: pData.role || 'student',
        });
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  useEffect(() => {
    if (!user) return;
    
    const fetchTickets = async () => {
      const { data } = await supabase.from('tickets').select('*').eq('student_name', profile?.name).order('created_at', { ascending: false });
      if (data) {
        setTickets(data.map(d => {
          const cat = CATS[d.category] || CATS['Other'];
          const step = d.status === 'resolved' ? 4 : d.status === 'in progress' ? 3 : d.status === 'assigned' ? 2 : 1;
          const meta = STEP_META[d.status] || STEP_META['submitted'];
          const created = new Date(d.created_at).getTime();
          const deadline = d.sla_deadline ? new Date(d.sla_deadline).getTime() : created + cat.sla * 3600000;
          const overdue = step < 4 && Date.now() > deadline;
          return {
            id: d.id, ...d, category: d.category, room: d.room, status: d.status, imageUrl: d.image_url, studentName: d.student_name,
            cat, step, meta, overdue, shortIdText: 'KH-' + d.id.slice(0, 4).toUpperCase(),
            place: d.room ? `Room ${d.room} · Floor ${profile?.floor || '?'}` : 'Location',
            title: (d.description || '').split('\n')[0].slice(0, 60) || `${cat.label} issue`,
            slaText: step === 4 ? 'Resolved' : overdue ? 'Overdue' : `${Math.max(1, Math.round((deadline - Date.now()) / 3600000))}h left`,
            stepLabel: `${step}/4 · ${meta.label}`,
          };
        }));
      }
    };

    const fetchEco = async () => {
      const { data } = await supabase.from('tickets').select('*').eq('status', 'resolved');
      if (data) {
        let w = 0, p = 0;
        data.forEach(d => {
          if (d.category === 'Plumbing') w += 933;
          if (d.category === 'Electrical') p += 3.83;
        });
        setEco({ closed: data.length, water: w, power: p });
      }
    };

    const fetchAnnouncements = async () => {
      const { data } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
      if (data) setAnnouncements(data.map(d => ({...d, createdAt: new Date(d.created_at)})));
    };

    fetchTickets();
    fetchEco();
    fetchAnnouncements();

    const tSub = supabase.channel('tickets_stu').on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => { fetchTickets(); fetchEco(); }).subscribe();
    const aSub = supabase.channel('announcements_stu').on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, fetchAnnouncements).subscribe();

    return () => { supabase.removeChannel(tSub); supabase.removeChannel(aSub); };
  }, [user, profile]);

  const handleSignOut = () => {
    localStorage.removeItem('student_auth');
    setUser(null);
    setProfile(null);
  };

  const handleTicketClick = (ticket) => {
    setSelectedTicket(ticket);
    setActiveTab('detail');
  };

  if (loading) return <LoadingScreen />;
  if (!user) return <LoginScreen onLogin={(u) => {
    localStorage.setItem('student_auth', JSON.stringify(u));
    setUser({ uid: u.id, email: u.email });
    setProfile({
      name: u.name,
      email: u.email,
      regNo: u.reg_no,
      floor: u.floor,
      room: u.room,
      role: u.role,
    });
  }} />;

  const hasAlerts = announcements.length > 0 && new Date().getTime() - (announcements[0].createdAt?.getTime() || 0) < 86400000;

  const renderView = () => {
    switch (activeTab) {
      case 'home': return <HomeView eco={eco} tickets={tickets} onNavigate={setActiveTab} onTicketClick={handleTicketClick} onEmergency={() => setShowEmergency(true)} />;
      case 'tickets': return <TicketsView tickets={tickets} onTicketClick={handleTicketClick} />;
      case 'submit': return <SubmitView profile={profile} onSubmitted={() => setActiveTab('tickets')} onBack={() => setActiveTab('home')} />;
      case 'alerts': return <AnnouncementsView announcements={announcements} profile={profile} />;
      case 'profile': return <ProfileView profile={profile} totalTickets={tickets.length} onSignOut={handleSignOut} />;
      case 'detail': return <TicketDetailView ticket={selectedTicket} onBack={() => setActiveTab('tickets')} onOpenLightbox={setLightboxUrl} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-dvh relative transition-colors duration-500">
      <div className="app-bg" />
      <Header profile={profile} hostelName={HOSTEL.name} isDark={isDark} setIsDark={setIsDark} />
      <main className="px-5 pt-3 pb-28 max-w-lg mx-auto relative z-10">
        <AnimatePresence mode="wait">
          <motion.div key={activeTab} variants={pageVariants} initial="initial" animate="animate" exit="exit">
            {renderView()}
          </motion.div>
        </AnimatePresence>
      </main>
      <AppleDock activeTab={activeTab} onSelect={setActiveTab} hasAlerts={hasAlerts} />
      <LightboxModal url={lightboxUrl} onClose={() => setLightboxUrl(null)} />
      <AnimatePresence>
        {showEmergency && <EmergencyAlert profile={profile} onClose={() => setShowEmergency(false)} />}
      </AnimatePresence>
    </div>
  );
}
