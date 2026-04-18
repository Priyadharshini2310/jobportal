import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, ArrowUpRight, Search, Zap, Clock, ThumbsUp } from 'lucide-react';

export default function NewsList() {
    const navigate = useNavigate();
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        window.scrollTo(0, 0);
        axios.get('http://localhost:3001/api/news')
            .then(res => {
                setNews(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error(err);
                setLoading(false);
            });
    }, []);

    const filteredNews = news.filter(n => 
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        n.category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="animate-pulse flex flex-col items-center">
                <div className="w-12 h-12 bg-indigo-200 rounded-full mb-4"></div>
                <div className="h-4 w-48 bg-gray-200 rounded-full"></div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-gray-50 pb-20 font-sans">
            <div className="bg-white border-b border-gray-200 sticky top-16 z-30 shadow-sm">
                <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button onClick={() => navigate('/')} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                            <ArrowLeft size={20} className="text-gray-600"/>
                        </button>
                        <h1 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Big Picture Intelligence</h1>
                    </div>
                    <div className="relative flex items-center w-64">
                        <Search size={16} className="absolute left-3 text-gray-400" />
                        <input 
                            type="text" 
                            placeholder="Search insights..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full bg-gray-50 border border-transparent py-2 pl-10 pr-4 text-xs font-bold rounded-full focus:bg-white focus:border-brand-primary outline-none transition-all"
                        />
                    </div>
                </div>
            </div>

            <main className="max-w-[1200px] mx-auto px-6 py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredNews.map((item, i) => (
                        <div 
                            key={i} 
                            onClick={() => navigate(`/news/${item._id}`)}
                            className="bg-white rounded-[32px] overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl hover:-translate-y-2 transition-all cursor-pointer flex flex-col group"
                        >
                            <div className="h-48 overflow-hidden relative">
                                <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                <div className="absolute top-4 left-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest text-brand-primary shadow-sm">
                                    {item.category || 'Technology'}
                                </div>
                            </div>
                            <div className="p-6 flex flex-col flex-1">
                                <div className="flex items-center gap-2 mb-3 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                                    <Clock size={12} /> {item.date} • {item.author || 'Staff'}
                                </div>
                                <h3 className="text-lg font-black text-gray-900 leading-tight mb-4 group-hover:text-brand-primary transition-colors">
                                    {item.title}
                                </h3>
                                <p className="text-sm font-medium text-gray-500 line-clamp-3 mb-6 leading-relaxed">
                                    {item.content}
                                </p>
                                <div className="mt-auto flex items-center justify-between pt-4 border-t border-gray-50">
                                    <div className="flex items-center gap-2 text-xs font-bold text-gray-400">
                                        <ThumbsUp size={14} /> {item.readers || '8.2k'}
                                    </div>
                                    <span className="flex items-center gap-1 text-[10px] font-black uppercase tracking-widest text-brand-primary">
                                        Read More <ArrowUpRight size={12} />
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                
                {filteredNews.length === 0 && (
                    <div className="py-20 text-center">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Search size={32} className="text-gray-300" />
                        </div>
                        <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-2">No Insights Found</h2>
                        <p className="text-gray-500 font-medium">Try broadening your search criteria.</p>
                    </div>
                )}
            </main>
        </div>
    );
}
