import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const HOSTEL = { name: 'Krishna Hostel', floors: 8, roomsPerFloor: 30 };

export const CATS = {
  'Electrical':   { label: 'Electrical', icon: 'Zap',       sla: 12, bg: '#FEF3C7', fg: '#B45309', weight: 60 },
  'Plumbing':     { label: 'Plumbing',   icon: 'Droplet',   sla: 24, bg: '#DBEAFE', fg: '#1D4ED8', weight: 55 },
  'Furniture':    { label: 'Furniture',  icon: 'Armchair',  sla: 48, bg: '#F1F5F9', fg: '#475569', weight: 25 },
  'Cleaning':     { label: 'Cleaning',   icon: 'Sparkles',  sla: 24, bg: '#D1FAE5', fg: '#065F46', weight: 20 },
  'WiFi/Network': { label: 'WiFi',       icon: 'Wifi',      sla: 12, bg: '#EDE9FE', fg: '#6D28D9', weight: 30 },
  'Other':        { label: 'Other',      icon: 'MoreHorizontal', sla: 48, bg: '#F1F5F9', fg: '#475569', weight: 35 }
};

export const STEPS = ['submitted', 'assigned', 'in progress', 'resolved'];
export const STEP_META = {
  'submitted':   { label: 'Submitted',   bg: '#F1F5F9', fg: '#475569' },
  'assigned':    { label: 'Assigned',    bg: '#DBEAFE', fg: '#1D4ED8' },
  'in progress': { label: 'In progress', bg: '#FEF3C7', fg: '#B45309' },
  'resolved':    { label: 'Resolved',    bg: '#D1FAE5', fg: '#059669' }
};
