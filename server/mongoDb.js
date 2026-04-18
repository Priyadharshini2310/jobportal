// server/mongoDb.js
const mongoose = require('mongoose');

mongoose.connect('mongodb://127.0.0.1:27017/jobportal')
  .then(() => console.log('✅ [SUCCESS] 🍃 MongoDB is Connected!'))
  .catch(err => console.error('❌ [FAILED] 🍃 MongoDB Connection Error:', err));

// 1. Existing Resume Schema
const resumeSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    personalInfo: Object,
    education: Array,
    experience: Array,
    projects: Array,
    customSections: Object,
    lastUpdated: { type: Date, default: Date.now }
}, { strict: false });

const Resume = mongoose.model('Resume', resumeSchema);

// 2. 🌟 NEW: Flexible Post Schema
const postSchema = new mongoose.Schema({
    userId: { type: Number, required: true }, // Links to MySQL User
    authorName: String, // Storing this here speeds up fetching the feed
    authorHeadline: String,
    content: { type: String, required: true },
    
    // Unstructured/Flexible Media Array (could be images, video links, pdfs, etc.)
    media: { type: Array, default: [] }, 
    
    // Embedded Documents (NoSQL magic: No need for separate tables!)
    likes: { type: Array, default: [] }, // Array of userIds who liked it
    comments: [{
        userId: Number,
        userName: String,
        text: String,
        createdAt: { type: Date, default: Date.now }
    }],
    
    // Poll Data (Optional)
    poll: {
        question: String,
        options: [{
            text: String,
            votes: { type: [Number], default: [] }
        }]
    },
    
    createdAt: { type: Date, default: Date.now }
}, { strict: false }); // strict: false allows users to add weird/new data types later!

// 3. 🌟 NEW: OTP Schema for temporary auth storage
const otpSchema = new mongoose.Schema({
    email: { type: String, required: true },
    otp: { type: String, required: true },
    createdAt: { type: Date, default: Date.now, expires: 300 } // Auto-deletes after 5 mins!
});

// 4. 🌟 NEW: Messaging Schemas (Schema-less magic)
const conversationSchema = new mongoose.Schema({
    participants: [Number], // Array of MySQL user IDs
    lastMessageText: String,
    lastMessageAt: { type: Date, default: Date.now }
}, { strict: false });

const messageSchema = new mongoose.Schema({
    conversationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    senderId: { type: Number, required: true },
    text: String,
    mediaUrl: String, // Can hold flexible attachments
    mediaType: String,
    createdAt: { type: Date, default: Date.now }
}, { strict: false });

// 5. 🌟 NEW: News Schema
const newsSchema = new mongoose.Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    author: String,
    date: { type: String, default: () => new Date().toLocaleDateString() },
    readers: { type: String, default: 'n/a' },
    category: { type: String, default: 'General' },
    skills: [String], // For recommendations
    imageUrl: String,
    createdAt: { type: Date, default: Date.now }
}, { strict: false });

// 6. 🌟 NEW: Saved Items (Bookmarks)
const savedItemSchema = new mongoose.Schema({
    userId: { type: Number, required: true },
    targetId: { type: mongoose.Schema.Types.ObjectId, required: true },
    targetType: { type: String, enum: ['post', 'news'], required: true },
    savedAt: { type: Date, default: Date.now }
});

const Otp = mongoose.model('Otp', otpSchema);
const Post = mongoose.model('Post', postSchema);
const Conversation = mongoose.model('Conversation', conversationSchema);
const Message = mongoose.model('Message', messageSchema);
const News = mongoose.model('News', newsSchema);
const SavedItem = mongoose.model('SavedItem', savedItemSchema);

module.exports = { Resume, Post, Otp, Conversation, Message, News, SavedItem };