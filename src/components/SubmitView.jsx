import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Send, X, AlertTriangle } from 'lucide-react';
import { supabase, CATS } from '../lib/supabase';
import { uploadPhoto } from '../lib/cloudinary';

export function SubmitView({ profile, onSubmitted, onBack }) {
  const [cat, setCat] = useState('');
  const [desc, setDesc] = useState('');
  const [imgFile, setImgFile] = useState(null);
  const [imgPreview, setImgPreview] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImgFile(file);
      setImgPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cat) return setError('Please select a category.');
    if (!desc.trim()) return setError('Please describe the issue.');

    setSubmitting(true);
    try {
      let uploadedUrl = null;
      if (imgFile) {
        uploadedUrl = await uploadPhoto(imgFile);
      }

      const { error: sbError } = await supabase.from('tickets').insert({
        student_name: profile.name,
        category: cat,
        description: desc.trim(),
        room: String(profile.room),
        status: 'submitted',
        image_url: uploadedUrl,
        floor: String(profile.floor),
      });
      if (sbError) throw sbError;
      onSubmitted();
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  };

  return (
    <motion.div className="space-y-6">
      <div className="flex items-center justify-between px-2">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Report Issue</h1>
        <button onClick={onBack} className="p-2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-700 transition-colors">
          <X className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="clay-card p-5 space-y-5">
        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 block ml-1">Category</label>
          <div className="grid grid-cols-3 gap-2.5">
            {Object.keys(CATS).map(c => {
              const info = CATS[c];
              const active = cat === c;
              return (
                <button
                  key={c} type="button" onClick={() => { setCat(c); setError(''); }}
                  className={`flex flex-col items-center justify-center p-3 rounded-2xl border-2 transition-all duration-300 ${active ? 'border-brand-500 bg-brand-50/50 dark:bg-brand-500/10' : 'border-transparent bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  <span className={`text-2xl mb-1 ${active ? 'scale-110' : 'opacity-70'} transition-transform`}>
                    {info.icon === 'Zap' ? '⚡' : info.icon === 'Droplet' ? '💧' : info.icon === 'Armchair' ? '🪑' : info.icon === 'Sparkles' ? '✨' : info.icon === 'Wifi' ? '📶' : '📌'}
                  </span>
                  <span className={`text-[10px] font-extrabold uppercase tracking-wide ${active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-500'}`}>{c}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 block ml-1">Location</label>
          <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">RM</div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">Room {profile.room}</p>
              <p className="text-xs text-slate-500">Floor {profile.floor}</p>
            </div>
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 block ml-1">Details</label>
          <textarea
            value={desc} onChange={(e) => { setDesc(e.target.value); setError(''); }}
            placeholder="Please describe the problem specifically..."
            className="clay-input min-h-[100px] resize-none py-3.5"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2.5 block ml-1">Photo (Optional)</label>
          <div 
            onClick={() => fileInputRef.current.click()} 
            className="border-2 border-dashed border-slate-200 dark:border-slate-700/60 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
          >
            {imgPreview ? (
              <img src={imgPreview} alt="Preview" className="h-32 object-cover rounded-xl shadow-sm" />
            ) : (
              <>
                <Camera className="w-8 h-8 text-slate-400" />
                <span className="text-xs font-bold text-slate-500">Tap to upload a photo</span>
              </>
            )}
          </div>
          <input 
            type="file" 
            accept="image/*" 
            ref={fileInputRef} 
            onChange={handleImageChange} 
            className="hidden" 
          />
        </div>

        {error && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200/60 flex items-start gap-2.5 text-rose-700">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="text-xs font-bold leading-tight">{error}</p>
          </div>
        )}

        <button type="submit" disabled={submitting} className="clay-btn w-full py-4 text-sm mt-2">
          {submitting ? (
            <div className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white" style={{ animation: 'spin-slow 0.8s linear infinite' }} />
          ) : (
            <><Send className="w-4 h-4" /><span>Submit Ticket</span></>
          )}
        </button>
      </form>
    </motion.div>
  );
}
