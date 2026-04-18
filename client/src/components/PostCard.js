import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Globe, ThumbsUp, MessageSquare, Send, MoreVertical, 
  Edit, Trash2, Bookmark, BookmarkCheck, Share2 
} from 'lucide-react';
import toast from 'react-hot-toast';

const PostCard = ({ post, currentUser, isSavedInitial = false }) => {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [localComments, setLocalComments] = useState(post.comments || []);
  const [localLikes, setLocalLikes] = useState(post.likes || []);
  const [isSaved, setIsSaved] = useState(isSavedInitial);
  const [localPoll, setLocalPoll] = useState(post.poll);
  
  const hasLiked = currentUser && localLikes.includes(currentUser.user_id);
  const isAuthor = currentUser && currentUser.user_id === post.userId;

  // Post Edit/Delete States
  const [isDeleted, setIsDeleted] = useState(false);
  const [isEditingPost, setIsEditingPost] = useState(false);
  const [editedPostContent, setEditedPostContent] = useState(post.content);
  const [showPostMenu, setShowPostMenu] = useState(false);

  // Comment Edit States
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editedCommentText, setEditedCommentText] = useState('');

  const handleLike = async () => {
    if (!currentUser) return toast.error("Please sign in to like");
    const newLikes = hasLiked 
      ? localLikes.filter(id => id !== currentUser.user_id)
      : [...localLikes, currentUser.user_id];
    
    setLocalLikes(newLikes);
    try {
      const res = await axios.post(`http://localhost:3001/api/posts/${post._id}/like`, { userId: currentUser.user_id });
      if (res.data.success) { setLocalLikes(res.data.likes); }
    } catch (err) { 
        console.error("Like error", err); 
        toast.error("Failed to like post");
    }
  };

  const handleSave = async () => {
    if (!currentUser) return toast.error("Please sign in to save posts");
    try {
      if (isSaved) {
        await axios.post('http://localhost:3001/api/unsave', { userId: currentUser.user_id, targetId: post._id });
        setIsSaved(false);
        toast.success("Post unsaved");
      } else {
        await axios.post('http://localhost:3001/api/save', { userId: currentUser.user_id, targetId: post._id, targetType: 'post' });
        setIsSaved(true);
        toast.success("Post saved!");
      }
    } catch (err) {
      toast.error("Error saving post");
    }
  };

  const handleShare = () => {
    const shareUrl = `${window.location.origin}/post/${post._id}`;
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied to clipboard!");
  };

  const handleAddComment = async () => {
    if (!commentText.trim() || !currentUser) return;
    try {
      const res = await axios.post(`http://localhost:3001/api/posts/${post._id}/comment`, {
        userId: currentUser.user_id, userName: `${currentUser.first_name} ${currentUser.last_name}`, text: commentText
      });
      if (res.data.success) {
        setLocalComments(res.data.post.comments); setCommentText('');
        toast.success("Comment added!");
      }
    } catch (err) { 
        console.error("Comment error", err); 
        toast.error("Failed to add comment");
    }
  };

  const handleDeletePost = async () => {
      if (window.confirm("Are you sure you want to delete this post?")) {
          try {
              await axios.delete(`http://localhost:3001/api/posts/${post._id}`);
              setIsDeleted(true);
              toast.success("Post deleted");
          } catch (err) { 
              console.error("Error deleting post", err); 
              toast.error("Failed to delete post");
          }
      }
  };

  const handleEditPostSubmit = async () => {
      try {
          const res = await axios.put(`http://localhost:3001/api/posts/${post._id}`, { content: editedPostContent });
          if (res.data.success) {
              post.content = editedPostContent;
              setIsEditingPost(false);
              toast.success("Post updated!");
          }
      } catch (err) { 
          console.error("Error updating post", err); 
          toast.error("Failed to update post");
      }
  };

  const handleEditCommentSubmit = async (commentId) => {
      try {
          const res = await axios.put(`http://localhost:3001/api/posts/${post._id}/comment/${commentId}`, { text: editedCommentText });
          if (res.data.success) {
              setLocalComments(res.data.post.comments);
              setEditingCommentId(null);
              toast.success("Comment updated!");
          }
      } catch (err) { 
          console.error("Error updating comment", err); 
          toast.error("Failed to update comment");
      }
  };

  const handleVote = async (optionIndex) => {
    if (!currentUser) return toast.error("Please sign in to vote");
    try {
      const res = await axios.post(`http://localhost:3001/api/posts/${post._id}/vote`, { 
        optionIndex, 
        userId: currentUser.user_id 
      });
      if (res.data.success) {
        setLocalPoll(res.data.post.poll);
        toast.success("Vote recorded!", { icon: '🗳️' });
      }
    } catch (err) {
      console.error("Vote error", err);
      toast.error("Failed to record vote");
    }
  };

  if (isDeleted) return null;

  return (
    <div className="w-full mb-4 overflow-hidden bg-white border border-ui-border rounded-xl shadow-sm transition-all duration-300 hover:shadow-md hover:border-brand-accent/30 group">
      <div className="p-4">
          <div className="flex items-start gap-3 mb-4">
            <div className="flex items-center justify-center w-12 h-12 text-lg font-bold text-white rounded-full bg-brand-primary/90 shadow-sm shrink-0">
              {post.authorName ? post.authorName.charAt(0) : 'U'}
            </div>
            <div className="flex-1">
              <div className="text-[15px] font-bold text-gray-900 cursor-pointer hover:text-brand-primary hover:underline transition-colors">{post.authorName}</div>
              <div className="text-xs font-medium text-gray-500 leading-tight">{post.authorHeadline || 'Professional'}</div>
              <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-gray-400">
                {new Date(post.createdAt).toLocaleDateString()} • <Globe size={10}/>
              </div>
            </div>
            
            <div className="flex items-center gap-1">
                <button 
                  onClick={handleSave} 
                  className={`p-2 transition-all rounded-full ${isSaved ? 'text-brand-primary bg-blue-50' : 'text-gray-400 hover:bg-gray-100 hover:text-gray-600'}`}
                  title={isSaved ? "Unsave" : "Save"}
                >
                    {isSaved ? <BookmarkCheck size={20} className="fill-current" /> : <Bookmark size={20} />}
                </button>

                {isAuthor && (
                    <div className="relative">
                        <button onClick={() => setShowPostMenu(!showPostMenu)} className="p-2 text-gray-400 transition-colors rounded-full hover:bg-gray-100 hover:text-gray-600">
                            <MoreVertical size={20} />
                        </button>
                        {showPostMenu && (
                            <div className="absolute right-0 z-20 w-48 mt-1 bg-white border border-gray-200 rounded-lg shadow-xl top-full glass animate-in fade-in slide-in-from-top-2">
                                <div className="py-1">
                                    <button onClick={() => { setIsEditingPost(true); setShowPostMenu(false); }} className="flex items-center w-full gap-3 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                                        <Edit size={16} /> Edit Post
                                    </button>
                                    <button onClick={() => { handleDeletePost(); setShowPostMenu(false); }} className="flex items-center w-full gap-3 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 transition-colors border-t border-gray-50">
                                        <Trash2 size={16} /> Delete Post
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </div>
          </div>
          
          {isEditingPost ? (
              <div className="mb-4 animate-in fade-in duration-300">
                  <textarea 
                      className="w-full p-4 text-sm font-medium border border-blue-100 rounded-xl outline-none focus:ring-2 focus:ring-brand-primary/10 focus:border-brand-primary bg-gray-50/50 transition-all resize-none min-h-[120px]"
                      value={editedPostContent}
                      onChange={(e) => setEditedPostContent(e.target.value)}
                  />
                  <div className="flex justify-end gap-2 mt-3">
                      <button onClick={() => { setIsEditingPost(false); setEditedPostContent(post.content); }} className="px-5 py-1.5 text-sm font-bold text-gray-500 hover:bg-gray-100 rounded-full transition-colors">Cancel</button>
                      <button onClick={handleEditPostSubmit} className="btn-primary" disabled={!editedPostContent.trim()}>Save Changes</button>
                  </div>
              </div>
          ) : (
              <div className="mb-3 text-[14px] leading-[1.6] text-gray-800 whitespace-pre-line font-medium">{post.content}</div>
          )}

          {localPoll && (
            <div className="my-5 p-4 bg-gray-50/50 border border-gray-100 rounded-2xl">
              <h4 className="text-sm font-black text-gray-900 mb-4 uppercase tracking-tighter">{localPoll.question}</h4>
              <div className="space-y-3">
                {localPoll.options.map((opt, i) => {
                  const totalVotes = localPoll.options.reduce((sum, o) => sum + (o.votes?.length || 0), 0);
                  const voteCount = opt.votes?.length || 0;
                  const percentage = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;
                  const hasVoted = currentUser && opt.votes?.includes(currentUser.user_id);

                  return (
                    <button 
                      key={i}
                      onClick={() => handleVote(i)}
                      className={`relative w-full p-3 rounded-xl border transition-all text-left group/poll overflow-hidden ${hasVoted ? 'border-brand-primary/30 bg-blue-50/30' : 'border-gray-200 bg-white hover:border-brand-primary/50'}`}
                    >
                      <div 
                        className={`absolute inset-0 bg-brand-primary/10 transition-all duration-1000 ${hasVoted ? 'opacity-100' : 'opacity-0'}`} 
                        style={{ width: `${percentage}%` }}
                      ></div>
                      <div className="relative z-10 flex justify-between items-center px-1">
                        <span className={`text-xs font-bold ${hasVoted ? 'text-brand-primary' : 'text-gray-700'}`}>
                          {opt.text}
                          {hasVoted && <span className="ml-2 text-[10px] font-black uppercase tracking-widest text-brand-primary bg-white px-2 py-0.5 rounded-full shadow-sm">Your Pick</span>}
                        </span>
                        <span className="text-[10px] font-black text-gray-400">{percentage}%</span>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="mt-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">
                {localPoll.options.reduce((sum, o) => sum + (o.votes?.length || 0), 0)} Visionaries Voted
              </p>
            </div>
          )}
      </div>

      {post.media && post.media.length > 0 && post.media[0] && (
          <div className="w-full border-t border-b border-gray-50 bg-gray-50/30">
              <img src={post.media[0]} alt="Post media" className="object-contain w-full max-h-[500px] transition-transform duration-500 hover:scale-[1.01]" />
          </div>
      )}

      <div className="px-4">
          <div className="flex items-center gap-1 py-3 text-[12px] font-bold text-gray-500 border-b border-gray-50">
             <div className="flex -space-x-1 mr-1">
                <div className="w-5 h-5 rounded-full bg-brand-primary flex items-center justify-center text-white border-2 border-white"><ThumbsUp size={10} fill="currentColor" /></div>
             </div>
             <span className="mr-auto hover:text-brand-primary cursor-pointer hover:underline">{localLikes.length}</span>
             <span className="hover:text-brand-primary cursor-pointer hover:underline">{localComments.length} comments</span>
          </div>
          
          <div className="flex items-center gap-1 py-1 mt-1">
            <button onClick={handleLike} className={`flex items-center justify-center flex-1 gap-2 py-3 text-sm font-bold transition-all rounded-lg group/btn ${hasLiked ? 'text-brand-primary bg-blue-50/50' : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'}`}>
              <ThumbsUp size={19} className={`${hasLiked ? "fill-current scale-110" : "transition-transform group-hover/btn:scale-110"}`} /> 
              Like
            </button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center justify-center flex-1 gap-2 py-3 text-sm font-bold text-gray-500 transition-all rounded-lg hover:bg-gray-50 hover:text-gray-900 group/btn">
              <MessageSquare size={19} className="transition-transform group-hover/btn:scale-110" /> 
              Comment
            </button>
            <button onClick={handleShare} className="flex items-center justify-center flex-1 gap-2 py-3 text-sm font-bold text-gray-500 transition-all rounded-lg hover:bg-gray-50 hover:text-gray-900 group/btn">
              <Share2 size={19} className="transition-transform group-hover/btn:scale-110" /> 
              Share
            </button>
          </div>
      </div>

      {showComments && (
        <div className="px-4 pt-2 pb-5 border-t border-gray-50 bg-gray-50/30 animate-in slide-in-from-top-4 duration-300">
          {currentUser && (
            <div className="flex gap-3 mt-4 mb-6">
              <div className="flex items-center justify-center w-9 h-9 text-xs font-bold text-white rounded-full bg-brand-primary shadow-sm shrink-0">
                {currentUser.first_name.charAt(0)}
              </div>
              <div className="flex items-center flex-1 pr-1 transition-all bg-white border border-gray-200 rounded-2xl focus-within:border-brand-primary/50 focus-within:ring-4 ring-brand-primary/5 shadow-sm">
                  <input 
                    type="text" 
                    value={commentText} 
                    onChange={(e) => setCommentText(e.target.value)} 
                    placeholder="Add a thought..." 
                    className="flex-1 px-4 py-2.5 text-sm font-medium bg-transparent outline-none placeholder:text-gray-400"
                    onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                  />
                  <button 
                    onClick={handleAddComment} 
                    disabled={!commentText.trim()} 
                    className="p-1 px-4 text-brand-primary transition-all rounded-xl hover:bg-blue-50 disabled:text-gray-300 shrink-0 font-bold text-xs uppercase tracking-wider"
                  >
                    Post
                  </button>
              </div>
            </div>
          )}
          
          <div className="space-y-4">
            {localComments.map((c, idx) => {
              const isCommentAuthor = currentUser && currentUser.user_id === c.userId;
              const isEditingThisComment = editingCommentId === c._id;
              
              return (
              <div key={idx} className="flex gap-3 group/comment">
                <div className="flex items-center justify-center w-9 h-9 text-xs font-bold text-gray-500 bg-white border border-gray-100 rounded-full shadow-sm shrink-0 font-sans uppercase">
                  {c.userName ? c.userName.charAt(0) : 'U'}
                </div>
                <div className="flex-1">
                    {isEditingThisComment ? (
                        <div className="flex flex-col gap-2 max-w-[90%] animate-in fade-in slide-in-from-left-2 transition-all">
                            <input 
                                type="text"
                                className="w-full px-4 py-2.5 text-sm font-medium bg-white border-2 border-brand-primary/20 rounded-xl outline-none focus:border-brand-primary transition-all"
                                value={editedCommentText}
                                onChange={(e) => setEditedCommentText(e.target.value)}
                                autoFocus
                            />
                            <div className="flex gap-2">
                                <button onClick={() => handleEditCommentSubmit(c._id)} className="px-3 py-1 text-[11px] font-bold text-white bg-brand-primary rounded-full hover:bg-brand-hover shadow-md shadow-brand-primary/10">Save Changes</button>
                                <button onClick={() => setEditingCommentId(null)} className="px-3 py-1 text-[11px] font-bold text-gray-500 bg-gray-200/50 rounded-full hover:bg-gray-200">Cancel</button>
                            </div>
                        </div>
                    ) : (
                        <div className="inline-block px-4 py-3 bg-white border border-gray-100 rounded-2xl rounded-tl-none shadow-sm group-hover/comment:border-brand-accent/20 transition-all relative pr-10">
                            <div className="flex items-center justify-between gap-4 mb-1">
                                <span className="block text-[13px] font-extrabold text-gray-900 leading-none">{c.userName}</span>
                                <span className="text-[10px] font-bold text-gray-400">1d</span>
                            </div>
                            <span className="text-[13px] font-medium text-gray-700 leading-relaxed">{c.text}</span>
                            
                            {isCommentAuthor && c._id && (
                                <button 
                                    onClick={() => { setEditingCommentId(c._id); setEditedCommentText(c.text); }}
                                    className="absolute right-2 top-2 p-1.5 text-gray-400 opacity-0 group-hover/comment:opacity-100 transition-all hover:text-brand-primary hover:bg-blue-50 rounded-lg"
                                    title="Edit Comment"
                                >
                                    <Edit size={13} />
                                </button>
                            )}
                        </div>
                    )}
                </div>
              </div>
            )})}
          </div>
        </div>
      )}
    </div>
  );
};

export default PostCard;
