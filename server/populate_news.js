// server/populate_news.js
const mongoose = require('mongoose');
const { News } = require('./mongoDb');

const newsItems = [
    {
        title: "Silicon Valley's Massive AI Pivot",
        content: "Top startups are reallocating billions to AGI research, shifting away from traditional SaaS models to embrace agentic workflows.",
        author: "TechCrunch",
        date: "2h ago",
        readers: "42.5k",
        category: "Top Story",
        skills: ["ai", "machine learning", "product management"],
        imageUrl: "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "The Rise of Neo4j in Enterprise Search",
        content: "Fortune 500 companies are increasingly adopting graph databases to power their recommendation engines and fraud detection systems.",
        author: "Forbes Tech",
        date: "5h ago",
        readers: "18.2k",
        category: "Technology",
        skills: ["neo4j", "graph database", "data architecture"],
        imageUrl: "https://images.unsplash.com/photo-1551288049-bbbda536339a?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "React 19: The Compiler is Here",
        content: "The latest React release introduces a revolutionary compiler that eliminates the need for manual memoization, boosting performance by 40%.",
        author: "React Blog",
        date: "1d ago",
        readers: "89.1k",
        category: "Development",
        skills: ["react", "javascript", "frontend"],
        imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "Remote Work 2.0: The Meta-Office",
        content: "Virtual reality and high-fidelity avatars are redefining what it means to 'be at the office' for remote engineering teams.",
        author: "The Verge",
        date: "1d ago",
        readers: "24.7k",
        category: "Future of Work",
        skills: ["remote work", "management", "culture"],
        imageUrl: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "PostgreSQL vs MongoDB: The Convergence",
        content: "With Postgres adding better JSON support and Mongo adding ACID transactions, the line between SQL and NoSQL continues to blur.",
        author: "InfoWorld",
        date: "2d ago",
        readers: "31.4k",
        category: "Databases",
        skills: ["postgresql", "mongodb", "database eng"],
        imageUrl: "https://images.unsplash.com/photo-1544383023-53f0b6e9a302?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "Cybersecurity in the Age of Quantum",
        content: "Post-quantum cryptography is no longer a luxury but a necessity as 'harvest now, decrypt later' attacks become more prevalent.",
        author: "Security Weekly",
        date: "2d ago",
        readers: "12.9k",
        category: "Security",
        skills: ["security", "cryptography", "infosec"],
        imageUrl: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "Node.js 22 Performance Benchmarks",
        content: "The latest Node.js runtime shows significant improvements in startup time and memory management for cloud-native applications.",
        author: "Engineering at Node",
        date: "3d ago",
        readers: "45.2k",
        category: "Backend",
        skills: ["node.js", "javascript", "backend"],
        imageUrl: "https://images.unsplash.com/photo-1542831371-29b0f74f9713?auto=format&fit=crop&q=80&w=800"
    },
    {
        title: "The Death of Whiteboard Interviews?",
        content: "More tech giants are ditching LeetCode-style puzzles in favor of real-world collaborative coding sessions and architectural reviews.",
        author: "Wired",
        date: "3d ago",
        readers: "67.8k",
        category: "Careers",
        skills: ["hiring", "interviews", "software engineering"],
        imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&q=80&w=800"
    }
];

const seedNews = async () => {
    try {
        await News.deleteMany({});
        await News.insertMany(newsItems);
        console.log("✅ [SUCCESS] News seeded successfully!");
        process.exit();
    } catch (err) {
        console.error("❌ [FAILED] News seeding error:", err);
        process.exit(1);
    }
};

seedNews();
