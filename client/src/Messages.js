import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Send, Paperclip, MoreHorizontal, Edit, Search, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Messages() {
  const [conversations,   setConversations]   = useState([]);
  const [directoryUsers,  setDirectoryUsers]  = useState([]);
  const [activeChat,      setActiveChat]      = useState(null);
  const [threadMessages,  setThreadMessages]  = useState([]);
  const [newMessage,      setNewMessage]      = useState('');
  const [loading,         setLoading]         = useState(true);
  const [msgSearch,       setMsgSearch]       = useState('');

  const [editingMsgId, setEditingMsgId] = useState(null);
  const [editText,     setEditText]     = useState('');

  const chatBottomRef = useRef(null);
  const navigate      = useNavigate();

  const storedUserStr = localStorage.getItem('user');
  const user          = storedUserStr ? JSON.parse(storedUserStr) : null;
  const userId        = user?.user_id;

  // ── Initial load ───────────────────────────────────────────────────────────
  useEffect(() => {
    if (!userId) { navigate('/login'); return; }

    (async () => {
      setLoading(true);
      try {
        const [msgRes, usrRes] = await Promise.all([
          axios.get(`http://localhost:3001/api/messages/${userId}`),
          axios.get('http://localhost:3001/api/users'),
        ]);

        const allUsers = usrRes.data;
        // Keep ALL other users in directory — always visible
        setDirectoryUsers(allUsers.filter(u => u.user_id !== userId));

        const enriched = msgRes.data.map(conv => {
          const partnerId  = conv.participants.find(p => p !== userId) || userId;
          const partnerUser = allUsers.find(u => u.user_id === partnerId);
          return {
            ...conv,
            partnerName: partnerUser ? `${partnerUser.first_name} ${partnerUser.last_name}` : `User ${partnerId}`,
            partnerType: partnerUser?.user_type || 'job_seeker',
          };
        });

        setConversations(enriched);
        // Auto-select the first conversation if there is one
        if (enriched.length > 0) setActiveChat(enriched[0]);
      } catch {
        toast.error('Failed to load messaging data');
      } finally {
        setLoading(false);
      }
    })();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // ── Load thread messages whenever activeChat changes ───────────────────────
  useEffect(() => {
    if (activeChat?._id && !activeChat._id.startsWith('new_')) {
      axios.get(`http://localhost:3001/api/messages/thread/${activeChat._id}`)
        .then(res => setThreadMessages(res.data))
        .catch(err => console.error(err));
    } else {
      setThreadMessages([]);
    }
  }, [activeChat]);

  // ── Scroll to bottom on new messages ──────────────────────────────────────
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [threadMessages]);

  // ── Send message ───────────────────────────────────────────────────────────
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;
    const receiverId = activeChat.participants.find(p => p !== userId) || userId;

    try {
      const res = await axios.post('http://localhost:3001/api/messages/send', {
        senderId: userId, receiverId, text: newMessage,
      });
      setNewMessage('');

      // Refresh conversation list WITHOUT touching directoryUsers
      const refreshRes = await axios.get(`http://localhost:3001/api/messages/${userId}`);
      const enrichedRefresh = refreshRes.data.map(conv => {
        const partId    = conv.participants.find(p => p !== userId) || userId;
        // Use the already-loaded directoryUsers array for enrichment
        const partUser  = directoryUsers.find(u => u.user_id === partId);
        return {
          ...conv,
          partnerName: partUser ? `${partUser.first_name} ${partUser.last_name}` : `User ${partId}`,
          partnerType: partUser?.user_type || 'job_seeker',
        };
      });
      setConversations(enrichedRefresh);

      // If this was a brand-new chat, switch to the real conversation
      if (!activeChat._id || activeChat._id.startsWith('new_')) {
        const freshChat = enrichedRefresh.find(c => c.participants.includes(receiverId));
        if (freshChat) setActiveChat(freshChat);
      } else {
        // Append the new message to the thread immediately
        setThreadMessages(prev => [...prev, res.data.message]);
        toast.success('Message sent!');
      }
    } catch {
      toast.error('Failed to send message');
    }
  };

  // ── Edit / delete ──────────────────────────────────────────────────────────
  const startEdit = (msg) => { setEditingMsgId(msg._id); setEditText(msg.text); };

  const submitEdit = async (msgId) => {
    if (!editText.trim()) return;
    try {
      const res = await axios.put(`http://localhost:3001/api/messages/${msgId}`, { text: editText });
      setThreadMessages(prev => prev.map(m => m._id === msgId ? res.data.message : m));
      setEditingMsgId(null);
      toast.success('Message edited');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot edit message');
    }
  };

  const handleDelete = async (msgId) => {
    if (!window.confirm('Delete this message?')) return;
    try {
      const res = await axios.delete(`http://localhost:3001/api/messages/${msgId}`);
      setThreadMessages(prev => prev.map(m => m._id === msgId ? res.data.message : m));
      toast.success('Message deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cannot delete message');
    }
  };

  // ── Filtered lists ─────────────────────────────────────────────────────────
  const q = msgSearch.toLowerCase();

  // Filter conversations by partner name
  const filteredConversations = conversations.filter(c =>
    !q || c.partnerName?.toLowerCase().includes(q)
  );

  // Filter directory — exclude people already in a conversation, filter by search
  const conversationPartnerIds = new Set(
    conversations.map(c => c.participants.find(p => p !== userId))
  );
  const filteredDirectory = directoryUsers.filter(u =>
    !conversationPartnerIds.has(u.user_id) &&
    (!q || `${u.first_name} ${u.last_name}`.toLowerCase().includes(q))
  );

  if (loading) return (
    <div className="min-h-screen pt-20 text-center font-bold text-gray-500 bg-[#F3F2EF]">
      Loading messages...
    </div>
  );

  return (
    <div className="font-sans bg-[#F3F2EF] flex flex-col" style={{ height: 'calc(100vh - 0px)' }}>
      <div className="flex justify-center max-w-[1200px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 gap-6 flex-1 min-h-0">
        <div className="flex w-full bg-white border border-gray-200 shadow-sm rounded-xl overflow-hidden min-h-0">

          {/* ── LEFT: INBOX + DIRECTORY ─────────────────────────────────── */}
          <div className="w-[340px] shrink-0 border-r border-gray-200 flex flex-col bg-white min-h-0">

            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
              <h2 className="text-base font-bold text-gray-900">Messaging</h2>
              <div className="flex gap-2">
                <button className="p-1.5 text-gray-500 rounded-full hover:bg-gray-100"><MoreHorizontal size={20}/></button>
                <button className="p-1.5 text-gray-500 rounded-full hover:bg-gray-100"><Edit size={20}/></button>
              </div>
            </div>

            {/* Search */}
            <div className="px-4 py-2 border-b border-gray-100 shrink-0">
              <div className="relative">
                <Search size={15} className="absolute left-3 top-2.5 text-gray-400"/>
                <input
                  type="text"
                  value={msgSearch}
                  onChange={e => setMsgSearch(e.target.value)}
                  placeholder="Search messages"
                  className="w-full py-1.5 pl-9 pr-8 text-sm font-semibold text-gray-900 bg-[#EEF3F8] border border-transparent rounded-md outline-none focus:bg-white focus:border-blue-400 transition"
                />
                {msgSearch && (
                  <button onClick={() => setMsgSearch('')} className="absolute right-2 top-2 text-gray-400 hover:text-gray-700">
                    <X size={14}/>
                  </button>
                )}
              </div>
            </div>

            {/* Scrollable list */}
            <div className="flex-1 overflow-y-auto">

              {/* ── CONVERSATIONS ── */}
              {filteredConversations.length > 0 && (
                <div>
                  <div className="px-4 pt-3 pb-1 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                    Conversations
                  </div>
                  {filteredConversations.map(conv => (
                    <div
                      key={conv._id}
                      onClick={() => setActiveChat(conv)}
                      className={`flex items-start gap-3 px-4 py-3 transition cursor-pointer border-l-4 ${
                        activeChat?._id === conv._id
                          ? 'bg-blue-50/60 border-blue-600'
                          : 'border-transparent hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-center w-11 h-11 text-base font-bold text-white rounded-full bg-blue-600 shrink-0">
                        {conv.partnerName?.charAt(0) || 'U'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className="text-sm font-bold text-gray-900 truncate">{conv.partnerName}</h4>
                          <span className="text-[11px] font-semibold text-gray-400 shrink-0 ml-1">
                            {new Date(conv.lastMessageAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-xs text-gray-600 truncate mt-0.5">{conv.lastMessageText || 'No messages'}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ── DIRECTORY: always shown, filtered to non-conversants ── */}
              {filteredDirectory.length > 0 && (
                <div>
                  <div className="px-4 pt-4 pb-1 text-[10px] font-bold tracking-widest text-gray-400 uppercase">
                    {conversations.length === 0 ? 'Start a new conversation' : 'Other users'}
                  </div>
                  {filteredDirectory.map(u => (
                    <div
                      key={u.user_id}
                      onClick={() => setActiveChat({
                        participants: [userId, u.user_id],
                        lastMessageText: '',
                        _id: 'new_' + u.user_id,
                        partnerName: `${u.first_name} ${u.last_name}`,
                        partnerType: u.user_type,
                      })}
                      className={`flex items-center gap-3 px-4 py-3 transition cursor-pointer border-l-4 ${
                        activeChat?._id === 'new_' + u.user_id
                          ? 'bg-blue-50/60 border-blue-600'
                          : 'border-transparent hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-center w-10 h-10 text-sm font-bold text-white rounded-full bg-blue-600 shrink-0">
                        {u.first_name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">{u.first_name} {u.last_name}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{u.user_type === 'employer' ? 'Recruiter' : 'Job Seeker'}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Empty state when search finds nothing */}
              {filteredConversations.length === 0 && filteredDirectory.length === 0 && (
                <div className="p-8 text-center text-sm font-semibold text-gray-400">
                  {msgSearch ? `No results for "${msgSearch}"` : 'No users found.'}
                </div>
              )}

            </div>
          </div>

          {/* ── RIGHT: CHAT THREAD ──────────────────────────────────────── */}
          <div className="flex flex-col flex-1 min-w-0 bg-white">
            {activeChat ? (
              <>
                {/* Chat Header */}
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 shadow-sm shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-10 h-10 text-base font-bold text-white rounded-full bg-blue-600">
                      {activeChat.partnerName?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-gray-900">
                        {activeChat.partnerName || `User ${activeChat.participants?.find(p => p !== userId)}`}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {activeChat.partnerType === 'employer' ? 'Recruiter' : 'Job Seeker'}
                      </p>
                    </div>
                  </div>
                  <button className="text-gray-400 hover:text-gray-700"><MoreHorizontal size={22}/></button>
                </div>

                {/* Chat History */}
                <div className="flex-1 p-6 overflow-y-auto bg-gray-50/40">
                  {threadMessages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full">
                      <div className="inline-flex items-center justify-center w-20 h-20 mb-4 bg-gray-200 rounded-full">
                        <MessageSquare size={32} className="text-gray-400"/>
                      </div>
                      <h4 className="text-lg font-bold text-gray-900">Start the conversation</h4>
                      <p className="text-sm text-gray-500">Send a message to {activeChat.partnerName}.</p>
                    </div>
                  )}
                  {threadMessages.map(m => (
                    <div key={m._id} className={`flex items-end gap-3 mb-4 ${m.senderId === userId ? 'flex-row-reverse' : ''}`}>
                      <div className={`flex items-center justify-center w-8 h-8 text-xs font-bold text-white shrink-0 rounded-full ${m.senderId === userId ? 'bg-blue-600' : 'bg-slate-500'}`}>
                        {m.senderId === userId ? (user?.first_name?.charAt(0) || 'M') : (activeChat.partnerName?.charAt(0) || 'U')}
                      </div>
                      <div className="relative max-w-[68%] group">
                        <div className={`flex items-center gap-2 mb-1 ${m.senderId === userId ? 'justify-end' : ''}`}>
                          <span className="text-[11px] font-semibold text-gray-400">
                            {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          {m.isEdited && <span className="text-[10px] text-gray-400 bg-gray-100 px-1.5 py-0.5 rounded">Edited</span>}
                        </div>

                        {editingMsgId === m._id ? (
                          <div>
                            <input
                              type="text"
                              value={editText}
                              onChange={e => setEditText(e.target.value)}
                              className="w-full px-3 py-1.5 text-sm border border-blue-400 rounded-lg outline-none"
                              autoFocus
                            />
                            <div className="flex gap-2 mt-2">
                              <button onClick={() => submitEdit(m._id)} className="px-3 py-1 text-xs font-bold text-white rounded-full bg-blue-600 hover:bg-blue-700">Save</button>
                              <button onClick={() => setEditingMsgId(null)} className="px-3 py-1 text-xs font-bold text-gray-600 bg-gray-200 rounded-full hover:bg-gray-300">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            m.senderId === userId
                              ? 'bg-blue-600 text-white rounded-tr-none'
                              : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none shadow-sm'
                          } ${m.isDeleted ? 'opacity-60 italic' : ''}`}>
                            {m.text}
                          </div>
                        )}

                        {m.senderId === userId && !m.isDeleted && editingMsgId !== m._id && (
                          <div className="absolute -top-2 right-0 opacity-0 group-hover:opacity-100 transition-opacity bg-white border border-gray-200 shadow-sm rounded-lg flex items-center divide-x divide-gray-100">
                            <button onClick={() => startEdit(m)} className="p-1.5 text-gray-500 hover:text-blue-600 hover:bg-gray-50 rounded-l-lg" title="Edit">
                              <Edit size={13}/>
                            </button>
                            <button onClick={() => handleDelete(m._id)} className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-gray-50 rounded-r-lg" title="Delete">
                              <Trash2 size={13}/>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  <div ref={chatBottomRef}/>
                </div>

                {/* Input Area */}
                <div className="p-4 border-t border-gray-200 bg-white shrink-0">
                  <form onSubmit={handleSendMessage} className="flex flex-col border border-gray-300 rounded-xl bg-gray-50 focus-within:ring-2 focus-within:ring-blue-200 focus-within:border-blue-400 transition-all">
                    <textarea
                      value={newMessage}
                      onChange={e => setNewMessage(e.target.value)}
                      placeholder="Write a message..."
                      className="w-full p-3 text-sm bg-transparent outline-none resize-none"
                      rows="3"
                      onKeyDown={e => {
                        if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSendMessage(e); }
                      }}
                    />
                    <div className="flex items-center justify-between p-2 border-t border-gray-100">
                      <button type="button" className="p-2 text-gray-400 transition rounded-full hover:bg-gray-200">
                        <Paperclip size={18}/>
                      </button>
                      <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className="px-5 py-1.5 text-sm font-bold text-white transition rounded-full bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        Send <Send size={14}/>
                      </button>
                    </div>
                  </form>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-center gap-3">
                <MessageSquare size={40} className="text-gray-300"/>
                <p className="text-sm font-semibold text-gray-400">Select a conversation to start messaging</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
