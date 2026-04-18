import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  ArrowLeft, Clock, BookOpen, Share2, 
  Bookmark, MessageSquare, ChevronRight, 
  BookmarkCheck, Sparkles, X
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function NewsDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [article, setArticle] = useState(null);
    const [recommended, setRecommended] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isSaved, setIsSaved] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Fetch current article
                const newsRes = await axios.get('http://localhost:3001/api/news');
                const found = newsRes.data.find(item => item._id === id || item.id === id);
                setArticle(found);

                // 2. Fetch recommendations
                const recRes = await axios.get('http://localhost:3001/api/news');
                setRecommended(recRes.data.filter(item => item._id !== id).slice(0, 3));

                // 3. Check save status (mocking for now, could be improved)
                const storedUser = localStorage.getItem('user');
                if (storedUser) {
                    const user = JSON.parse(storedUser);
                    const savedRes = await axios.get(`http://localhost:3001/api/saved/${user.user_id}`);
                    const savedIds = savedRes.data.map(i => i.targetId);
                    setIsSaved(savedIds.includes(id));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    const handleSave = async () => {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) return toast.error("Please sign in to save articles");
        const user = JSON.parse(storedUser);

        try {
            if (isSaved) {
                await axios.post('http://localhost:3001/api/unsave', { userId: user.user_id, targetId: id });
                setIsSaved(false);
                toast.success("Article unsaved");
            } else {
                await axios.post('http://localhost:3001/api/save', { userId: user.user_id, targetId: id, targetType: 'news' });
                setIsSaved(true);
                toast.success("Saved to your reading list!");
            }
        } catch (err) {
            toast.error("Failed to update reading list");
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        toast.success("Article link copied!", { icon: '🔗' });
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-ui-bg">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-16 h-16 bg-brand-primary/10 rounded-2xl mb-4 border-4 border-brand-primary/20"></div>
                <div className="h-2 w-32 bg-gray-200 rounded-full"></div>
            </div>
        </div>
    );

    if (!article) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-ui-bg p-6 text-center">
            <div className="w-20 h-20 bg-red-50 text-red-500 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-red-500/10">
                <X size={40} />
            </div>
            <h2 className="text-3xl font-black text-gray-900 mb-2 tracking-tight uppercase">Article Lost in Space</h2>
            <p className="text-gray-500 mb-8 max-w-sm font-medium">This story might have been moved or archived by our news engine.</p>
            <button onClick={() => navigate('/')} className="btn-primary">Return to Community</button>
        </div>
    );

    return (
        <div className="min-h-screen bg-ui-bg pb-24 font-sans">
            {/* Header / Cover Section */}
            <div className="w-full h-[500px] relative overflow-hidden">
                <img 
                   src={article.imageUrl || 'https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=1200'} 
                   className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] hover:scale-105"
                   alt="cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent"></div>
                
                <div className="max-w-4xl mx-auto px-6 h-full flex flex-col justify-end pb-16 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
                    <button 
                        onClick={() => navigate(-1)}
                        className="absolute top-8 left-6 flex items-center gap-2 text-white/90 hover:text-white transition-all bg-white/10 backdrop-blur-xl px-5 py-2.5 rounded-full border border-white/20 shadow-xl group"
                    >
                        <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> 
                        <span className="text-xs font-black uppercase tracking-widest">Back to Feed</span>
                    </button>
                    
                    <div className="flex items-center gap-4 mb-6">
                        <span className="px-4 py-1.5 bg-brand-primary text-white text-[10px] font-black uppercase tracking-widest rounded-full shadow-lg shadow-brand-primary/40">
                           {article.category || 'Insights'}
                        </span>
                        <span className="text-white/80 text-[11px] font-black uppercase tracking-widest flex items-center gap-2">
                            <Clock size={14} /> {article.date}
                        </span>
                    </div>
                    
                    <h1 className="text-4xl md:text-6xl font-black text-white leading-[1.1] mb-8 tracking-tighter">
                        {article.title}
                    </h1>
                    
                    <div className="flex items-center justify-between border-t border-white/10 pt-8">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center text-white text-xl font-black border border-white/20 backdrop-blur-md shadow-2xl">
                                {article.author ? article.author[0] : 'T'}
                            </div>
                            <div>
                                <p className="text-sm font-black text-white tracking-tight">{article.author || 'TalentSolutions Team'}</p>
                                <p className="text-[10px] text-brand-accent uppercase font-black tracking-widest mt-0.5 flex items-center gap-1.5">
                                   <Sparkles size={10} fill="currentColor"/> Verified Source
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                             <button 
                                onClick={handleShare}
                                className="p-3 bg-white/10 hover:bg-white text-white hover:text-brand-primary rounded-2xl border border-white/20 hover:border-white transition-all shadow-xl backdrop-blur-md group"
                                title="Share"
                             >
                                <Share2 size={20} className="group-hover:scale-110 transition-transform" />
                             </button>
                             <button 
                                onClick={handleSave}
                                className={`p-3 rounded-2xl border transition-all shadow-xl backdrop-blur-md group ${isSaved ? 'bg-brand-primary text-white border-brand-primary' : 'bg-white/10 text-white border-white/20 hover:bg-white hover:text-brand-primary hover:border-white'}`}
                                title={isSaved ? "Unsave" : "Save"}
                             >
                                {isSaved ? <BookmarkCheck size={20} className="fill-current" /> : <Bookmark size={20} className="group-hover:scale-110 transition-transform" />}
                             </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Section */}
            <main className="max-w-4xl mx-auto px-6 -mt-10 relative z-20 animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                <div className="bg-white rounded-[40px] shadow-2xl shadow-blue-900/10 p-8 md:p-16 border border-white">
                    
                    <div className="flex items-center gap-8 mb-12 py-6 border-b border-gray-50 overflow-x-auto no-scrollbar">
                        <div className="flex items-center gap-3 text-gray-500 whitespace-nowrap">
                            <BookOpen size={18} className="text-brand-primary"/>
                            <span className="text-[11px] font-black uppercase tracking-widest text-gray-400">5 min read</span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-400 whitespace-nowrap">
                            <MessageSquare size={18} className="text-brand-primary"/>
                            <span className="text-[11px] font-black uppercase tracking-widest">{article.readers || '8.4k'} engagements</span>
                        </div>
                    </div>

                    <div className="prose prose-xl max-w-none">
                        <p className="text-2xl font-bold text-gray-900 leading-relaxed mb-12 border-l-8 border-brand-primary pl-8 py-4 bg-blue-50/30 rounded-r-3xl italic">
                           {article.content.substring(0, 100)}...
                        </p>
                        
                        <div className="text-gray-700 font-medium leading-[1.8] space-y-8 text-lg">
                           {article.content.split('\n').map((para, k) => (
                               <p key={k}>{para}</p>
                           ))}
                           <p>
                               As we scale our operations in mid-2026, the intersection of specialized talent and advanced data ecosystems becomes the primary driver of enterprise value. 
                               The demand for experts who can navigate between the relational integrity of <strong>PostgreSQL</strong> and the high-fidelity connectivity of <strong>Neo4j</strong> has never been higher.
                           </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-16">
                            <div className="p-8 bg-gradient-to-br from-brand-primary to-indigo-900 rounded-[32px] text-white shadow-2xl shadow-brand-primary/20 hover:scale-[1.02] transition-transform cursor-default">
                                <h4 className="text-sm font-black uppercase tracking-[0.2em] mb-4 text-brand-accent">Strategic Vision</h4>
                                <p className="text-[15px] font-medium leading-relaxed opacity-90">Decisions driven by graph intelligence outpace traditional analysis by 3.4x in agility and precision.</p>
                            </div>
                            <div className="p-8 bg-gray-50 border border-gray-100 rounded-[32px] hover:bg-white hover:shadow-xl hover:border-blue-50 transition-all cursor-default">
                                <h4 className="text-sm font-black uppercase tracking-[0.2em] mb-4 text-brand-primary">Tactical Move</h4>
                                <p className="text-[15px] font-bold text-gray-600 leading-relaxed">Embrace polyglot mastery. The future belongs to those who use the right database for the right logic.</p>
                            </div>
                        </div>

                    </div>

                    <div className="mt-20 pt-12 border-t border-gray-100 flex flex-col md:flex-row items-center justify-between gap-8">
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl bg-brand-primary flex items-center justify-center text-white text-xl font-black shadow-lg shadow-brand-primary/20">
                                TS
                            </div>
                            <div>
                                <p className="text-xs font-black text-gray-900 uppercase tracking-widest">Share this Insight</p>
                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-tighter mt-1">Strengthen your professional network today</p>
                            </div>
                        </div>
                        <button 
                            onClick={handleShare}
                            className="w-full md:w-auto px-10 py-4 bg-brand-primary text-white rounded-full font-black text-xs uppercase tracking-widest shadow-xl shadow-brand-primary/20 hover:bg-brand-hover hover:-translate-y-1 transition-all"
                        >
                            Distribute Article
                        </button>
                    </div>
                </div>

                <div className="mt-24 text-center">
                    <div className="flex items-center justify-center gap-4 mb-10">
                        <div className="h-px w-12 bg-gray-200"></div>
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.3em]">Continuum of Knowledge</p>
                        <div className="h-px w-12 bg-gray-200"></div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                         {recommended.map(item => (
                             <div 
                                key={item._id} 
                                onClick={() => navigate(`/news/${item._id}`)}
                                className="premium-card p-6 flex flex-col text-left group cursor-pointer hover:border-brand-primary/50 relative overflow-hidden"
                             >
                                 <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ChevronRight size={16} className="text-brand-primary" />
                                 </div>
                                 <span className="text-[9px] font-black uppercase text-brand-primary mb-3 block tracking-widest">{item.category || 'Insight'}</span>
                                 <h4 className="text-sm font-black text-gray-900 leading-snug group-hover:text-brand-primary transition-colors flex-1 mb-4">
                                     {item.title}
                                 </h4>
                                 <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
                                    <span className="text-[9px] font-bold text-gray-400 uppercase tracking-tighter">{item.date}</span>
                                    <span className="text-[9px] font-black text-brand-primary opacity-60 uppercase">Read More</span>
                                 </div>
                             </div>
                         ))}
                    </div>
                </div>
            </main>
        </div>
    );
}
