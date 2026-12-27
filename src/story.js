// The words that change as you ride. Cards and the work ledger live in index.html.
export const GH = 'https://github.com/RounakNeogy/'

// One stop per clause. "clause" builds the long sentence, "stop" is the Full Stop's line, "suri" is the bird's.
export const STOPS = [
  { id: 'comma-lane', name: 'Comma Lane', clause: '', suri: 'I am Suri, your conductor. Scroll, and we go.' },
  { id: 'first-draft', name: 'First Draft', clause: 'Rounak learned to code in Kolkata', stop: 'Degree done. A tidy place to end, no?', suri: 'He spent it all on books. Look at those pockets.' },
  { id: 'map-room', name: 'The Map Room', clause: 'mapped an office for 1,000 people', stop: 'You found the exit. We could use it.', suri: 'I just fly over the walls, but fine.' },
  { id: 'sixty-second-shop', name: 'The Sixty-Second Shop', clause: 'took a sixty-second query down to one', stop: 'Sixty seconds! Surely it ends here.', suri: 'I laid an egg waiting for that query.' },
  { id: 'longest-sentence', name: 'The Longest Sentence', clause: 'wrote a nine-month answer to one exam', stop: 'You look tired. We could just end it here.', suri: 'Shh. He is on page four hundred.' },
  { id: 'platform-943', name: 'Platform 9.43', clause: 'got off the train at Kharagpur', stop: 'You have arrived. Arrivals are endings.', suri: 'Six suitcases. I carried none of them.' },
  { id: 'small-fires', name: 'Small Fires', clause: 'lit eight small fires', stop: 'Careful. Fires go out.', suri: 'Pick a matchbox. Then try the manhole.', suri2d: 'Pick a matchbox. Any matchbox.' },
  { id: 'promise-office', name: 'The Promise Office', clause: 'taught two pipelines to retrain themselves', stop: 'The internship is over. That is literally an ending.', suri: 'They promised Thursday. It came Thursday!' },
  { id: 'next-word', name: 'The Next Word', clause: 'and', suri: 'Your turn. No pressure. Some pressure.' },
]

export const BOXES = [
  { art: 'owl', brand: 'Night Owl', name: 'ScholarRAG', what: 'An AI agent that reads thousand-page textbooks on your own laptop and answers with the exact page.', facts: ['Searches by meaning and by keyword, together (FAISS and BM25)', 'Checks its evidence in three stages before answering', 'Rewrites the question and retries, twice, before it dares to guess'], tools: 'Python, LangGraph, FAISS, Gemma 4 on Ollama', repo: 'ScholarRAG' },
  { art: 'fish', brand: 'Something Fishy', name: 'Fake news, by BERT', what: 'I built a small BERT by hand, then fine-tuned a real one to smell a fishy Reddit post.', facts: ['22 million parameters, two layers, eight heads', '82% F1 on 4,000 posts it had never seen', 'Shows which words gave a post away'], tools: 'PyTorch, Hugging Face, Captum', repo: 'fake-news-bert-comments' },
  { art: 'mouse', brand: 'Elephant & Mouse', name: 'Title generator', what: 'A long Wikipedia article goes in. A tiny title comes out.', facts: ['Eight versions of the model, tested against each other', 'The best one scored 13% higher on ROUGE-L', 'Adding every improvement at once made it 48% worse. Lesson learned'], tools: 'PyTorch, GRU encoder and decoder, GloVe', repo: 'Wikipedia-Title-Generation' },
  { art: 'tiger', brand: "Tiger's Eye", name: 'Banknote verifier', what: 'Tells a real banknote from a forged one with a support vector machine.', facts: ['100% right on the test set', 'Only 19 support vectors needed to do it', 'Remembering its sums made training 40 to 60% faster'], tools: 'Python, NumPy, Pandas', repo: 'BankNote-Verifier' },
  { art: 'banyan', brand: 'Banyan Brand', name: 'FlexQL', what: 'A SQL database engine in C++, from the network protocol up to the query planner.', facts: ['B+ tree index and a write-ahead log with group commit', '2.1 million rows a second going in, on a 10-million-row table', 'Strict lock ordering, so threads never deadlock'], tools: 'C++, TCP sockets, POSIX threads', repo: 'FlexQL' },
  { art: 'shell', brand: 'Conch Shell', name: 'MyTerm', what: 'A terminal written in C, straight on top of X11. No toolkit.', facts: ['Tabs, pipes, redirection and background jobs', 'MultiWatch follows 100+ processes at once without freezing', 'Searchable history of 10,000 commands'], tools: 'C, X11, POSIX threads', repo: 'MyTerm-Terminal' },
  { art: 'parrots', brand: 'Gossiping Parrots', name: 'SyncText', what: 'A text editor several people share, with no server in the middle.', facts: ['Edits travel between editors without a single lock', 'When two edits collide, the later one wins', 'Notices when someone leaves and tidies up after them'], tools: 'C++, shared memory, message queues', repo: 'SyncText-CRDT' },
  { art: 'lock', brand: 'Midnight Lock', name: 'LinkVault', what: 'Shares a file through a link that knows when to disappear.', facts: ['Links can expire, ask for a password, or open only once', 'Login tokens signed and checked without a JWT library', 'A sweep every 60 seconds clears what has expired'], tools: 'Express, React, MongoDB', repo: 'LinkVault' },
]

export const RESUMES = [
  { key: 'ml', name: 'Machine learning', pdf: 'Rounak_Neogy_Machine_Learning.pdf' },
  { key: 'software', name: 'Software engineering', pdf: 'Rounak_Neogy_Software_Engineering.pdf' },
  { key: 'systems', name: 'Systems', pdf: 'Rounak_Neogy_Systems.pdf' },
]
