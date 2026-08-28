import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, X, CheckCircle2 } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function EmergencyAlert({ profile, onClose }) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleTrigger = async () => {
    setLoading(true);
    try {
      await supabase.from('emergencies').insert({
        student_name: profile.name,
        floor: String(profile.floor),
        status: 'active',
      });
      setDone(true);
      setTimeout(() => onClose(), 2000);
    } catch (e) {
      alert("Failed to send: " + e.message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center px-4 pb-8 sm:items-center sm:pb-0">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <motion.div initial={{ opacity: 0, y: 100, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 100, scale: 0.9 }} className="relative w-full max-w-sm clay-card bg-rose-500 overflow-hidden shadow-2xl shadow-rose-500/50">
        <div className="p-6 text-center text-white">
          <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-rose-600/50 hover:bg-rose-600 rounded-full transition-colors"><X className="w-4 h-4" /></button>
          {!done ? (
            <>
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-4 animate-pulse"><AlertTriangle className="w-8 h-8 text-rose-500" /></div>
              <h3 className="text-xl font-extrabold mb-2">Emergency Alert</h3>
              <p className="text-rose-100 text-sm mb-6 font-medium">This will immediately notify staff and wardens that you need urgent assistance in Room {profile.room}.</p>
              <button onClick={handleTrigger} disabled={loading} className="w-full py-4 rounded-2xl bg-white text-rose-600 font-extrabold text-sm shadow-xl active:scale-95 transition-transform flex items-center justify-center gap-2">
                {loading ? <div className="w-5 h-5 rounded-full border-2 border-rose-200 border-t-rose-600" style={{ animation: 'spin-slow 0.8s linear infinite' }} /> : 'Trigger Alert Now'}
              </button>
            </>
          ) : (
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="py-8">
              <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4"><CheckCircle2 className="w-8 h-8 text-white" /></div>
              <h3 className="text-xl font-extrabold">Alert Sent</h3>
              <p className="text-rose-100 text-sm mt-2">Help is on the way.</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
