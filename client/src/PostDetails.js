import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ArrowLeft, Share2, Sparkles } from 'lucide-react';
import PostCard from './components/PostCard';

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));

    const fetchPost = async () => {
      try {
        const res = await axios.get(`http://localhost:3001/api/posts/${id}`);
        setPost(res.data);
      } catch (err) {
        console.error("Fetch individual post error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <Sparkles className="animate-spin text-brand-primary" size={40} />
        <p className="text-sm font-black text-gray-400 uppercase tracking-widest">Unpacking shared post...</p>
      </div>
    </div>
  );

  if (!post) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center space-y-6 max-w-md px-6">
        <div className="w-20 h-20 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
           <Share2 size={32} />
        </div>
        <h2 className="text-3xl font-black text-gray-900 leading-tight">Post Not Found</h2>
        <p className="text-gray-500 font-medium leading-relaxed">This post may have been removed or the link is incorrect.</p>
        <button 
          onClick={() => navigate('/')}
          className="px-8 py-3 bg-brand-primary text-white text-sm font-black uppercase tracking-widest rounded-full shadow-lg shadow-brand-primary/20 hover:-translate-y-1 transition-all"
        >
          Return to Feed
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-[700px] mx-auto">
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 mb-8 text-gray-400 hover:text-brand-primary transition-colors group"
        >
           <div className="p-2 rounded-full border border-gray-200 bg-white group-hover:border-brand-primary/50 shadow-sm transition-all">
             <ArrowLeft size={18} />
           </div>
           <span className="text-xs font-black uppercase tracking-widest">Back to Feed</span>
        </button>

        <PostCard 
          post={post} 
          currentUser={user} 
          isSavedInitial={false} 
        />
        
        <div className="mt-12 text-center p-8 bg-white border border-gray-100 rounded-[32px] shadow-sm">
           <p className="text-xs font-bold text-gray-400 uppercase tracking-[0.2em] mb-2 text-center">Join the conversation</p>
           <h3 className="text-xl font-black text-gray-900 mb-6">TalentSolutions Professional Network</h3>
           <button 
             onClick={() => navigate('/signup')}
             className="px-10 py-4 bg-gradient-to-r from-brand-primary to-indigo-600 text-white rounded-full font-black text-sm uppercase tracking-widest shadow-xl shadow-brand-primary/30 hover:scale-105 transition-all"
           >
              Create Your Account
           </button>
        </div>
      </div>
    </div>
  );
}
