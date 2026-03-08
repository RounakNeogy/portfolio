export const projects = [
  {
    id: 1,
    num: '01',
    label: 'Systems Programming',
    name: 'MyTerm — Custom X11 Terminal Emulator',
    desc: 'A fully functional graphical terminal emulator built from scratch in C using raw X11, POSIX threads, and semaphores — no terminal library, no toolkit. Features multi-tab sessions, a custom line editor, persistent history, file autocomplete, pipe chaining, signal handling, and a parallel command runner called multiWatch.',
    highlights: [
      'Multi-tab GUI with independent shell sessions per tab',
      'multiWatch: parallel command runner with per-process output polling',
      'Pipe chaining, I/O redirection, and POSIX signal handling',
      'Persistent searchable history of 10,000 commands',
    ],
    stack: ['C', 'X11 / Xlib', 'POSIX Threads', 'fork() / execvp()', 'select()'],
    github: 'https://github.com/RounakNeogy/MyTerm-Terminal',
    featured: true,
  },
  {
    id: 2,
    num: '02',
    label: 'Distributed Systems',
    name: 'SyncText — P2P Collaborative Editor',
    desc: 'A decentralized CRDT-based collaborative text editor built in C++17 using raw POSIX primitives — no sync library, no central server. Edits propagate via POSIX message queues, conflicts are resolved by a Last-Writer-Wins token-level merge engine, and everything is synchronized with lock-free atomics. Zero mutexes used.',
    highlights: [
      'Zero mutex architecture — lock-free SPSC queue + atomic CAS registry',
      'LWW CRDT merge at token granularity with nanosecond timestamps',
      'Crash-safe writes via atomic rename() — no torn reads',
      'Auto global merge every 5 edits — convergence across all replicas',
    ],
    stack: ['C++17', 'POSIX mqueue', 'shm_open / mmap', 'atomic CAS', 'std::thread'],
    github: 'https://github.com/RounakNeogy/SyncText-CRDT',
    featured: true,
  },
  {
    id: 3,
    num: '03',
    label: 'Full-Stack Web',
    name: 'LinkVault — Secure Link Sharing',
    desc: 'A full-stack ephemeral link-sharing app where uploads get a nanoid public link with fine-grained access controls: TTL expiry, bcrypt-hashed passwords, one-time view, and max-views caps. Auth tokens are custom HMAC-SHA256 JWTs — no library. Three background workers handle deferred persistence, expiry sweeps, and disk cleanup.',
    highlights: [
      'Custom HMAC-SHA256 JWT auth — no library, timingSafeEqual verification',
      'Async in-memory job queue decouples upload from API response',
      '60s expiry scheduler with CAS update — prevents double-processing',
      'Path traversal guard, dual MIME + extension allowlist, 3 rate limiters',
    ],
    stack: ['Express.js', 'React + Vite', 'MongoDB', 'nanoid', 'bcryptjs'],
    github: 'https://github.com/RounakNeogy/LinkVault',
    featured: false,
  },
  {
    id: 4,
    num: '04',
    label: 'NLP · Deep Learning',
    name: 'BERT from Scratch & Fake News Detection',
    desc: 'Two tasks: implement a full Transformer encoder from raw PyTorch primitives (Q/K/V projections, scaled dot-product attention, residual + LayerNorm, FFN), verified by shape tracing on real input — then fine-tune pretrained BERT on Fakeddit (971K Reddit posts) using post title + comments as a sentence pair for fake news classification.',
    highlights: [
      '89.3% test accuracy and 0.8983 F1-score on 4K held-out Fakeddit posts',
      'Custom BERT: 768-dim, 12 heads, head_dim 64, 2 encoder layers — no nn.MultiheadAttention',
      '94.3% recall — catches the vast majority of fake posts at the cost of some false alarms',
      'Fake posts average 3.5× more comments — concatenated raw text used as BERT segment B',
    ],
    stack: ['PyTorch', 'HuggingFace Transformers', 'BertForSequenceClassification', 'AdamW', 'CUDA'],
    github: 'https://github.com/RounakNeogy/fake-news-bert-comments',
    featured: false,
  },
  {
    id: 5,
    num: '05',
    label: 'Machine Learning',
    name: 'Custom SVM Banknote Verifier',
    desc: 'A complete SVM analysis pipeline — three kernels implemented from scratch in NumPy, hyperparameter search via 5-fold stratified GridSearchCV, and all metrics computed manually without sklearn. All three kernels achieve 100% test accuracy on the UCI Banknote Authentication dataset, confirming its linear separability in wavelet feature space.',
    highlights: [
      '100% test accuracy across all 3 kernels — confirmed linear separability',
      'Linear, Polynomial, RBF kernels as pure NumPy callables',
      'All metrics (accuracy, F1, confusion matrix) computed from scratch',
      'Vectorized Gram matrix cache eliminates O(n²) recomputation across C sweep',
    ],
    stack: ['Python', 'NumPy', 'scikit-learn SVC', 'Pandas', 'Matplotlib'],
    github: 'https://github.com/RounakNeogy/BankNote-Verifier',
    featured: false,
  },
  {
    id: 6,
    num: '06',
    label: 'Deep Learning · NLP',
    name: 'Python Code Completion — RNN, LSTM & Residual LSTM',
    desc: 'Built and compared three sequence architectures — vanilla RNN, stacked LSTM, and custom Residual LSTM — for next-token prediction on Python source code from Google\'s CodeXGLUE benchmark (100K programs, 10K vocab, 1,000-token sequences). All models share the same embedding and output head; only the recurrent core differs.',
    highlights: [
      '90.07% Top-5 accuracy — Residual LSTM outperforms vanilla RNN by 5.2 percentage points',
      'Perplexity cut from 5.31 (RNN) to 3.37 (Residual LSTM) — a 37% reduction',
      'Residual skip (out1 + out2) converged at epoch 15 vs 25 for plain LSTM — same 8.81M params',
      'Early stopping per model: RNN peaked at epoch 9, LSTM at 25, Residual LSTM at 15',
    ],
    stack: ['PyTorch', 'HuggingFace Datasets', 'CodeXGLUE', 'Adam', 'CUDA'],
    github: 'https://github.com/RounakNeogy/code-completion-rnn-lstm',
    featured: false,
  },
  {
    id: 7,
    num: '07',
    label: 'NLP · Language Modeling',
    name: 'N-gram Language Models from Scratch',
    desc: 'A complete n-gram LM pipeline (unigram, bigram, trigram) with Laplace and per-context Good-Turing smoothing, built from scratch on 14K Wikipedia articles, then evaluated across three domains — Wikipedia holdout, arXiv abstracts, and financial news — to study cross-domain generalisation and perplexity degradation under vocabulary shift.',
    highlights: [
      'Trigram + Good-Turing: 278.6 perplexity on Wikipedia; only +19% on out-of-domain text',
      'Unigram degrades +428.9% on arXiv — zero context means zero robustness to domain shift',
      'Per-context Good-Turing: separate Nc frequency-of-frequency tables per history h',
      'Log-sum perplexity + 1.2% doc-frequency filter; 147s total runtime on 14K articles',
    ],
    stack: ['Python', 'NumPy', 'NLTK', 'Porter Stemmer', 'Wikipedia API'],
    github: 'https://github.com/RounakNeogy/n-gram-model',
    featured: false,
  },
  {
    id: 8,
    num: '08',
    label: 'NLP · Graph Theory',
    name: 'Graph-Based Extractive Summarisation',
    desc: 'A pipeline that converts a 176-sentence movie plot narrative into a fully-connected weighted graph — sentences as nodes, TF-IDF cosine similarity as edge weights — then applies weighted PageRank and betweenness centrality to rank sentences by structural importance, extracting the 5 most significant via a dual-signal intersection strategy.',
    highlights: [
      '176 sentences → 15,400 weighted edges; complete graph (density 1.0, avg path 1.0)',
      'Dual-signal extraction: top-k intersection of PageRank and TF-IDF row-sum rankings',
      'Betweenness centrality identifies thematic bridge nodes — values up to 5×10⁴⁵',
      'Conservative k-expansion: k grows until |TF-IDF ∩ PageRank| ≥ 5, converged at k=7',
    ],
    stack: ['Python', 'NetworkX', 'NLTK', 'scikit-learn TF-IDF', 'PageRank', 'PorterStemmer'],
    github: 'https://github.com/RounakNeogy/Text-Summariser',
    featured: false,
  }
]

export const experience = [
  {
    id: 1,
    period: 'Mar 2023 — Jun 2025',
    role: 'Software Engineer II',
    company: 'RMGX Technologies LLP',
    location: 'Gurugram, India',
    type: 'Full-time',
    details: [
      'Built scalable backend systems for carrier shipping integrations, enabling near real-time shipment status updates for 5,000+ users',
      'Optimized MySQL queries and indexing, reducing latency from 60s to ~1s while maintaining stable performance at scale',
      'Refactored monolithic services into reusable backend libraries, cutting code duplication by 50%',
      'Designed automated commission and reconciliation pipelines, ensuring data consistency and reliability',
      'Automated JasperReports workflows, generating 5,000+ monthly documents and reducing manual overhead by 25%',
    ],
    tech: ['Java', 'Spring Boot', 'SQL', 'JasperReports', 'MySQL'],
  },
  {
    id: 2,
    period: 'Feb 2023 — Apr 2023',
    role: 'Senior Analyst Intern',
    company: 'Capgemini',
    location: 'Bengaluru, India',
    type: 'Internship',
    details: [
      'Delivered an Online Exam Portal for 500+ students and 20+ examiners, supporting exam scheduling, question uploads, automated exam activation, and detailed performance reports; improved exam management efficiency by 40% with LWC (UI) and Apex (server-side)',
      'Developed a Hospital Management Portal supporting 1,000+ patients for account management, doctor search, appointment booking, and bed reservations; integrated Experience Cloud and implemented role-based data visibility, enhancing data security by 100%',
      'Earned Salesforce Associate Certification, demonstrating expertise in Salesforce CRM, LWC, Apex, and Experience Cloud',
    ],
    tech: ['Salesforce', 'LWC', 'Apex', 'Experience Cloud'],
  },
  {
    id: 3,
    period: 'Oct 2022 — Jan 2023',
    role: 'Software Engineering Intern',
    company: 'Lexmark',
    location: 'Kolkata, India',
    type: 'Internship',
    details: [
      'Built full-stack services using Spring Boot APIs and React UI, replacing manual Excel workflows for 1,000+ staff',
      'Designed core data models and APIs to manage office locations with consistency across systems',
      'Implemented backend search and routing logic for fast lookups and optimal path computation',
    ],
    tech: ['Java', 'Spring Boot', 'React'],
  },
]

export const skills = {
  Languages: ['C', 'C++', 'Java', 'Python', 'SQL', 'Apex', 'JavaScript (ES6+)', 'HTML', 'CSS'],
  'Libraries & Frameworks': [
    'Spring Boot', 'React', 'PLY (Python Lex-Yacc)', 'NumPy', 'Pandas',
    'NLTK', 'Scikit-Learn', 'NetworkX', 'LWC',
  ],
  'Cloud & DevOps': [
    'AWS (EC2, S3 – self-learning)', 'Docker (container fundamentals)', 'CI/CD concepts',
  ],
  'ML Techniques': [
    'Regression', 'Clustering', 'Naive Bayes', 'SVM',
    'Decision Trees', 'Bagging', 'Boosting', 'Neural Networks',
  ],
}

export const achievements = [
  {
    id: 1,
    icon: '◆',
    title: 'GATE CSE 2025',
    desc: 'AIR 268 · 99.84 percentile · Top 0.16% among 170K+ candidates nationwide — achieved while working full-time.',
  },
  {
    id: 2,
    icon: '★',
    title: 'Awards & Recognition',
    desc: 'Awarded Rising Star, Self-Starter & Learner titles for excellent delivery and continuous growth across 2+ years.',
  },
  {
    id: 3,
    icon: '◎',
    title: 'CodeChef 4-Star',
    desc: 'Peak rating of 1818 on CodeChef (handle: imagine262001) · DSA Instructor at HITK Chapter.',
  },
]

export const stats = [
  { number: '268', desc: 'GATE CSE All India Rank' },
  { number: '9.48', desc: 'M.Tech CGPA at IIT KGP' },
  { number: '5K+', desc: 'Users served in production' },
  { number: '60x', desc: 'Query latency improvement' },
]

export const faq = [
  {
    id: 1,
    q: "What's your technical background and experience?",
    a: "I have 2+ years of professional experience as a Software Engineer II at RMGX Technologies, where I built backend systems serving 5,000+ users, optimized MySQL queries from 60s to 1s, and automated document pipelines at scale. I also interned at Lexmark, building full-stack services with Spring Boot and React. I'm currently pursuing my M.Tech in CS at IIT Kharagpur with a 9.48 CGPA, and secured AIR 268 in GATE CSE — top 0.16% among 170K+ candidates.",
  },
  {
    id: 2,
    q: 'What kind of work are you looking for?',
    a: "I'm looking for roles in backend engineering, systems programming, or platform/infrastructure work — anywhere I can build reliable, high-performance software. I'm also open to ML engineering roles that involve building production systems around models. I'm most energized by problems that require thinking about concurrency, scalability, and clean system design.",
  },
  {
    id: 3,
    q: 'What technologies do you work with?',
    a: "My primary stack is Java and Spring Boot for backend services, C/C++ for systems-level work, and Python for ML and scripting. I've worked extensively with MySQL, POSIX threads, IPC mechanisms, and X11. On the web side, I'm comfortable with React, Node.js, Express, and MongoDB. I pick up tools based on what the problem needs — the fundamentals matter more than any specific framework.",
  },
  {
    id: 4,
    q: 'Can I see examples of your work?',
    a: "Yes — the projects section showcases everything from a multithreaded X11 terminal emulator and a decentralized CRDT-based collaborative editor to a full-stack secure link-sharing app and an SVM pipeline built from scratch. Each project includes detailed architecture, challenges, and results. You can also find my code on GitHub.",
  },
]

export const contact = {
  email: 'rounakneogy2001@gmail.com',
  phone: '+91-8777061263',
  github: 'https://github.com/RounakNeogy',
  linkedin: 'https://www.linkedin.com/in/rounakneogy/',
}
