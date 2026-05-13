import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Video, Headphones, Heart, ExternalLink, Bookmark, BookmarkCheck, Filter } from 'lucide-react';
import { logActivity } from '../api/activityApi';

const resources = [
  { id:'1', title:'10-Minute Mindfulness Meditation', description:'A grounding meditation to clear your mind before exams.', type:'meditations', domain:'exam', duration:'10 mins', thumbnail:'https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?w=800&q=80', tags:['Mindfulness','Exam Anxiety'], url:'#' },
  { id:'2', title:'Understanding Academic Burnout', description:'Recognise burnout signs and restructure your study schedule.', type:'articles', domain:'academic', duration:'5 min read', thumbnail:'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80', tags:['Academic Pressure','Burnout'], url:'#' },
  { id:'3', title:'Lo-Fi Study Beats', description:'Ambient beats for deep focus or winding down.', type:'videos', domain:'sleep', duration:'1 Hour', thumbnail:'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=800&q=80', tags:['Focus','Sleep'], url:'#' },
  { id:'4', title:'4-7-8 Breathing for Sleep', description:'Clinically-backed breathing to activate parasympathetic nervous system.', type:'meditations', domain:'sleep', duration:'5 mins', thumbnail:'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80', tags:['Sleep Problems','Breathing'], url:'#' },
  { id:'5', title:'Surviving Placement Season', description:'CBT techniques to manage interview anxiety and rejection.', type:'articles', domain:'placement', duration:'7 min read', thumbnail:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80', tags:['Placement Stress','CBT'], url:'#' },
  { id:'6', title:'Yoga for Exam Stress', description:'Beginner yoga flow targeting tension during exam preparation.', type:'videos', domain:'exam', duration:'20 mins', thumbnail:'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&q=80', tags:['Exam Anxiety','Yoga'], url:'#' },
  { id:'7', title:'Dealing with Homesickness', description:'Evidence-based strategies to build belonging and manage loneliness.', type:'articles', domain:'homesick', duration:'6 min read', thumbnail:'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800&q=80', tags:['Homesickness','Loneliness'], url:'#' },
  { id:'8', title:'Healthy Relationship Boundaries', description:'Set boundaries and manage conflict constructively on campus.', type:'articles', domain:'relations', duration:'8 min read', thumbnail:'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&q=80', tags:['Relationships','Communication'], url:'#' },
  { id:'9', title:'Progressive Muscle Relaxation', description:'15-minute session to release placement season tension.', type:'meditations', domain:'placement', duration:'15 mins', thumbnail:'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&q=80', tags:['Relaxation','Placement'], url:'#' },
];

const TYPE_FILTERS  = [ { id:'all', label:'All', Icon:BookOpen }, { id:'articles', label:'Articles', Icon:BookOpen }, { id:'videos', label:'Videos', Icon:Video }, { id:'meditations', label:'Meditations', Icon:Headphones } ];
const DOMAIN_FILTERS = [ { id:'all', label:'🌐 All' }, { id:'exam', label:'📝 Exam' }, { id:'placement', label:'💼 Placement' }, { id:'academic', label:'📚 Academic' }, { id:'homesick', label:'🏠 Homesick' }, { id:'relations', label:'💬 Relations' }, { id:'sleep', label:'😴 Sleep' } ];

export default function Resources() {
  const [saved, setSaved]           = useState(new Set());
  const [typeF, setTypeF]           = useState('all');
  const [domainF, setDomainF]       = useState('all');

  const filtered = resources.filter(r => (typeF==='all'||r.type===typeF) && (domainF==='all'||r.domain===domainF));
  const toggleSave = id => setSaved(prev => { const s=new Set(prev); s.has(id)?s.delete(id):s.add(id); return s; });
  const getIcon = t => ({ videos:Video, meditations:Headphones }[t]||BookOpen);

  return (
    <div className="min-h-screen bg-background py-10 px-4 md:px-8">
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} className="max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-3">Wellness Resources</h1>
          <p className="text-text-muted font-medium">Curated content tagged by student stress domain</p>
        </div>

        {/* Type Filters */}
        <div className="flex flex-wrap justify-center gap-3 mb-4">
          {TYPE_FILTERS.map(({id,label,Icon}) => (
            <motion.button key={id} whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={()=>setTypeF(id)}
              className={`px-5 py-2.5 rounded-full font-semibold flex items-center gap-2 border text-sm transition-all ${typeF===id?'bg-gradient-to-r from-primary to-secondary text-white border-transparent shadow-[0_0_15px_rgba(99,102,241,0.4)]':'bg-card text-text-muted border-slate-700/50 hover:border-primary/50 hover:text-white'}`}>
              <Icon className="w-4 h-4"/>{label}
            </motion.button>
          ))}
        </div>

        {/* Domain Filters */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          <span className="flex items-center gap-1 text-slate-500 text-xs"><Filter className="w-3 h-3"/> Domain:</span>
          {DOMAIN_FILTERS.map(({id,label}) => (
            <motion.button key={id} whileHover={{scale:1.05}} whileTap={{scale:0.95}} onClick={()=>setDomainF(id)}
              className={`px-3 py-1.5 rounded-full font-semibold text-xs border transition-all ${domainF===id?'bg-secondary/20 text-secondary border-secondary/40':'bg-card text-slate-400 border-slate-700/50 hover:border-secondary/30 hover:text-white'}`}>
              {label}
            </motion.button>
          ))}
        </div>

        {/* Grid */}
        <motion.div layout className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <AnimatePresence>
            {filtered.map((r, i) => {
              const TIcon = getIcon(r.type);
              const isSaved = saved.has(r.id);
              return (
                <motion.div key={r.id} layout initial={{opacity:0,scale:0.92}} animate={{opacity:1,scale:1}} exit={{opacity:0,scale:0.92}} transition={{duration:0.25,delay:i*0.04}} whileHover={{y:-8}}
                  className="bg-card border border-slate-700/50 rounded-3xl shadow-lg hover:shadow-2xl hover:shadow-primary/10 transition-all overflow-hidden group flex flex-col">
                  <div className="relative overflow-hidden h-52">
                    <img src={r.thumbnail} alt={r.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-transparent to-transparent opacity-80"/>
                    <div className="absolute top-4 left-4 bg-slate-900/80 border border-slate-700 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2">
                      <TIcon className="w-4 h-4 text-primary"/><span className="text-xs font-semibold text-white">{r.duration}</span>
                    </div>
                    <motion.button whileHover={{scale:1.1}} whileTap={{scale:0.9}} onClick={()=>toggleSave(r.id)}
                      className="absolute top-4 right-4 bg-slate-900/80 border border-slate-700 backdrop-blur-md p-2.5 rounded-full hover:bg-slate-800 z-10">
                      {isSaved?<BookmarkCheck className="w-5 h-5 text-primary"/>:<Bookmark className="w-5 h-5 text-slate-400 group-hover:text-white"/>}
                    </motion.button>
                  </div>
                  <div className="p-6 flex flex-col flex-grow bg-card">
                    <h3 className="text-lg font-bold text-white mb-2 line-clamp-2">{r.title}</h3>
                    <p className="text-text-muted text-sm mb-4 line-clamp-2 flex-grow">{r.description}</p>
                    <div className="flex flex-wrap gap-1.5 mb-5">
                      {r.tags.map(tag=><span key={tag} className="px-2.5 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-bold rounded-full">{tag}</span>)}
                    </div>
                    <motion.a href={r.url} onClick={()=>logActivity('resources').catch(console.error)} whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                      className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 hover:border-primary/50 text-white py-3 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all text-sm">
                      {r.type==='videos'?'Watch Now':r.type==='articles'?'Read Article':'Start Session'}
                      <ExternalLink className="w-4 h-4 text-slate-400"/>
                    </motion.a>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filtered.length===0 && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} className="text-center py-20 bg-card/50 border border-slate-700/50 rounded-3xl mt-8">
            <Heart className="w-12 h-12 text-primary/30 mx-auto mb-4"/>
            <p className="text-text-muted text-lg font-medium">No resources match this filter.</p>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
