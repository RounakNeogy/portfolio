import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { projects } from '../data/index.js'

/* ── per-project detail content (lorem ipsum placeholders) ── */
const projectDetails = {
  1: {
    overview: `MyTerm is a fully functional graphical terminal emulator built entirely from scratch in C — no terminal library, no toolkit, no VTE or PTY wrapper. It targets the X11 windowing system directly via raw Xlib and implements every layer manually: window creation, font rendering, event dispatch, process spawning, pipe chaining, signal handling, and multithreaded output streaming.

The shell itself is minimal by design. There are no readline wrappers, no curses, no PTY abstractions. Every piece of the user experience — cursor movement, tab switching, autocomplete, history search — is built from first principles using POSIX syscalls and raw X11 primitives. Building it required understanding not just how to write C, but how the Linux process model, file descriptor inheritance, and the X11 event protocol actually work under the hood.`,

    modules: [
      { file: 'main.c', role: 'X11 window, GC, event loop, select() multiplexing' },
      { file: 'shell_tab.c', role: 'Tab lifecycle, output ring buffer, notify pipe' },
      { file: 'cmd_exec.c', role: 'fork/execvp, pipe chains, reader threads, PGID' },
      { file: 'multiwatch.c', role: 'Parallel runner: pthreads + temp file polling' },
      { file: 'history.c', role: 'Circular buffer, ~/.myterm_history persistence' },
      { file: 'line_edit.c', role: 'Cursor, Ctrl-A/E, multiline, UTF-8 rendering' },
      { file: 'autocomplete.c', role: 'glob(), GLOB_TILDE, numbered selection menu' },
      { file: 'include/', role: 'One .h per module — clean public API surface' },
    ],

    architecture: `The main event loop uses select() to multiplex between X11 events and child process output — a classic Unix pattern that avoids busy-waiting. Rather than polling or using a separate render thread, the loop blocks on select() waiting for either X11 input events or output from a running child. A notify pipe bridges the gap: background reader threads write a single byte to wake the main thread whenever a child produces output, triggering a redraw without any non-async-signal-safe operations.

Signal safety was handled carefully. SIGINT only sets a volatile sig_atomic_t flag in the handler — no malloc, no I/O, nothing that could deadlock. The main loop reads the flag on each iteration and dispatches to multiwatch_interrupt() or killpg() from safe context. Each tab tracks its child's PGID, so Ctrl+C and Ctrl+Z are scoped to the foreground process group, not the entire terminal.`,

    features: [
      { name: 'Multi-Tab Sessions', syscalls: ['XFillRectangle', 'per-tab PGID'], desc: 'Independent shell per tab — own process, buffer, and line editor. F1 opens, F2 cycles, F3 closes.' },
      { name: 'External Commands', syscalls: ['fork', 'execvp', 'waitpid'], desc: 'Standard commands via fork() + execvp(). Dedicated reader thread streams stdout/stderr live into the output ring buffer.' },
      { name: 'Pipe Chaining & Redirection', syscalls: ['dup2', 'pipe', 'open'], desc: 'Input/output redirection via dup2(). Multi-stage pipe chains (cmd1 | cmd2 | cmd3) using the pipe() syscall.' },
      { name: 'multiWatch', syscalls: ['pthread_create', 'fork', 'poll 400ms'], desc: 'Spawns N commands concurrently, each writing to a .temp.<pid>.txt file. Monitor thread appends timestamped output blocks every 400ms.' },
      { name: 'Line Editor & Unicode', syscalls: ['XmbDrawString', 'XmbLookupString'], desc: 'Full cursor movement, backspace, multiline continuation on unclosed quotes, and UTF-8 via XmbDrawString with a font set.' },
      { name: 'Persistent History', syscalls: ['fopen', 'strdup', 'atexit'], desc: 'Circular buffer of 10,000 commands, written to ~/.myterm_history on exit. Ctrl+R opens a substring search overlay.' },
      { name: 'Tab Autocomplete', syscalls: ['glob()', 'GLOB_TILDE'], desc: 'Single match completes inline. Multiple matches show a numbered list — press the digit to select. Works for absolute and relative paths.' },
      { name: 'Signal Handling', syscalls: ['sigaction', 'killpg', 'sig_atomic_t'], desc: 'Ctrl+C sends SIGINT to the foreground PGID via killpg(). Ctrl+Z suspends with SIGTSTP. Shell stays running in both cases.' },
      { name: 'Clipboard Paste', syscalls: ['XConvertSelection', 'XGetWindowProperty'], desc: 'Raw X11 clipboard protocol. Ctrl+V requests CLIPBOARD via XConvertSelection, reads it on SelectionNotify, and inserts at cursor.' },
    ],

    challenges: [
      {
        problem: 'Signal safety — calling non-async-signal-safe code from a SIGINT handler',
        solution: 'SIGINT only sets a volatile sig_atomic_t flag inside the signal handler. The main event loop checks and acts on this flag each iteration, keeping the handler fully async-signal-safe and avoiding potential deadlocks from calling multiwatch_interrupt() directly inside a signal context.',
      },
      {
        problem: 'Waking the X11 event loop from background reader threads',
        solution: "A notify pipe is written to by reader threads when child output arrives. The main loop's select() watches both the X11 connection fd and the read end of this pipe, so output from any child process immediately wakes the loop for a redraw — no polling, no missed updates.",
      },
      {
        problem: 'Raw X11 clipboard paste without a toolkit',
        solution: 'Implemented the full X11 clipboard protocol from scratch: XConvertSelection requests the CLIPBOARD atom, a SelectionNotify event arrives asynchronously on the next event loop iteration, and XGetWindowProperty retrieves the text. Handles both CLIPBOARD and PRIMARY selection targets.',
      },
      {
        problem: 'Multiline input — detecting unclosed quotes mid-command',
        solution: "The line editor's input parser tracks quote depth. When the user presses Enter with an unclosed single or double quote, the editor inserts a continuation newline instead of submitting the command, allowing multi-line inputs to be composed naturally before execution.",
      },
      {
        problem: 'multiWatch — parallel output without mid-line interleaving',
        solution: 'Each command writes to a dedicated .temp.<pid>.txt file rather than directly to the terminal buffer. The monitor pthread reads and appends timestamped output blocks from each file in sequence every 400ms, so concurrent processes never interleave mid-line.',
      },
      {
        problem: 'Tab autocomplete with ambiguous filename matches',
        solution: 'Filename completion uses glob() with GLOB_TILDE. A single match completes inline via le_replace_last_word(). Multiple matches display a numbered list and block for a keypress — the user selects by digit. Works for absolute paths, relative paths, and ~ expansions.',
      },
    ],

    keybindings: [
      { key: 'F1', action: 'Open a new tab (new shell instance)' },
      { key: 'F2', action: 'Cycle to the next tab' },
      { key: 'F3', action: 'Close the active tab' },
      { key: 'Ctrl+C', action: 'Interrupt foreground process group (SIGINT via killpg)' },
      { key: 'Ctrl+Z', action: 'Suspend foreground process (SIGTSTP)' },
      { key: 'Ctrl+R', action: 'Open history search overlay (substring match)' },
      { key: 'Tab', action: 'Autocomplete filename (numbered menu if ambiguous)' },
      { key: 'Ctrl+A', action: 'Move cursor to start of line' },
      { key: 'Ctrl+E', action: 'Move cursor to end of line' },
      { key: 'Ctrl+V', action: 'Paste from X11 clipboard (CLIPBOARD / PRIMARY)' },
    ],

    impact: [
      { value: '7', label: 'Source files' },
      { value: '10K', label: 'History capacity' },
      { value: '9', label: 'Built-in features' },
      { value: '900px', label: 'Default window width' },
    ],
  },

  2: {
    overview: `SyncText is a peer-to-peer collaborative text editor built entirely in C++17 using raw POSIX primitives — no sync library, no central server, no third-party CRDT framework. Each peer maintains a fully independent replica of the document. Edits propagate via POSIX message queues, the shared registry lives in memory-mapped shared memory, and the entire synchronization stack is built from atomic operations and lock-free data structures.

The defining constraint was zero mutexes. Every synchronization point — the peer registry, the IPC queue between the listener thread and the main thread, the atomic file rename — uses either compare-and-swap or a lock-free SPSC queue. The result is a system where up to 5 peers can concurrently edit a shared document, with automatic convergence enforced every 5 saves, and no possibility of deadlock.`,

    modules: [
      { file: 'main.cpp', role: 'Event loop, file monitor, broadcaster, UI render' },
      { file: 'merge.cpp', role: 'LWW CRDT engine: token-level conflict resolution' },
      { file: 'registry.cpp', role: 'Peer registry via shm_open / mmap / atomic CAS' },
      { file: 'ipc.cpp', role: 'POSIX mqueue create / send / receive + serialization' },
      { file: 'diff.cpp', role: 'LCS-based line diff: prefix/suffix stripping' },
      { file: 'filewatch.cpp', role: 'st_mtime polling for local change detection' },
      { file: 'ringbuffer.h', role: 'Lock-free SPSC queue (atomic head/tail, cap 1024)' },
      { file: 'config.h', role: 'MAX_USERS=5, SHM_NAME, default doc constants' },
    ],

    architecture: `SyncText runs three concurrent roles per peer. The Main Thread detects file changes via st_mtime polling, computes an LCS-based diff, serializes the delta, and broadcasts it to all peer message queues. It also drains the local SPSC queue, runs the LWW merge engine, and re-renders the UI. The Listener Thread blocks on mq_receive for this peer's named queue, deserializes incoming Update structs, and pushes them to the SPSC queue. The FileWatcher polls stat() on the local document at a fixed interval and signals the main thread via an atomic flag.

The data flow is strictly one-directional: Listener Thread → push() → SPSCQueue[Update] → drain_to() → Main Thread → merge. There are no callbacks, no condition variables, and no mutexes anywhere in the path. The SPSC queue has a capacity of 1024 entries, each holding a full serialized Update struct. Global merge is triggered automatically after every 5 saves, writing the converged document to a .tmp file and atomically renaming it into place.`,

    features: [
      { name: 'Lock-Free SPSC Queue', syscalls: ['atomic head/tail', 'push/pop', 'drain_to'], desc: 'Fixed-capacity ring buffer bridging the listener and main thread. Zero heap allocation, no locks, capacity 1024 Update structs.' },
      { name: 'LWW CRDT Merge Engine', syscalls: ['token_ranges_overlap', 'lww_a_wins'], desc: 'Conflicts resolved at token granularity. Winner chosen by timestamp_ns; ties break lexicographically on user_id for a deterministic total order.' },
      { name: 'POSIX Message Queues', syscalls: ['mq_open', 'mq_send', 'mq_receive', 'mq_unlink'], desc: 'Each peer owns /queue_<user_id>. Updates serialized into fixed 1024-byte pipe-delimited messages with length-prefixed text fields.' },
      { name: 'Shared Memory Registry', syscalls: ['shm_open', 'mmap', 'ftruncate', 'CAS'], desc: 'Fixed RegEntry[MAX_USERS=5] array mapped MAP_SHARED. Slots acquired and released via compare_exchange_strong — no mutex, no coordinator.' },
      { name: 'Crash-Safe File Writes', syscalls: ['write → .tmp', 'rename()'], desc: 'Merge results are never written in place. Every document update goes to a .tmp file first, then atomically renamed — preventing torn reads from st_mtime polling.' },
      { name: 'LCS-Based Diff', syscalls: ['longest_common_prefix', 'longest_common_suffix'], desc: 'Line-by-line diff strips common prefix and suffix to produce a minimal change span, then classifies it as INSERT, DELETE, or REPLACE with a nanosecond timestamp.' },
      { name: 'Three-Thread Model', syscalls: ['std::thread', 'atomic flag', 'mq_receive'], desc: 'Main thread, listener thread, and file watcher run independently. No shared mutable state — all coordination through lock-free primitives.' },
      { name: 'Stale Peer Eviction', syscalls: ['mq_open', 'ENOENT check'], desc: 'A peer is considered stale when its named queue no longer exists. The registry slot is reclaimed by CAS, keeping the active peer list accurate without a heartbeat protocol.' },
    ],

    challenges: [
      {
        problem: 'Building a peer registry that requires no coordinator and no lock',
        solution: 'A fixed RegEntry[MAX_USERS] array is memory-mapped MAP_SHARED into every process. Each slot has an atomic active flag. Peers join by scanning for an inactive slot and calling compare_exchange_strong — if the CAS succeeds, the slot is theirs. No process acts as a coordinator; the shared memory segment is the coordinator.',
      },
      {
        problem: 'Token-level conflict detection across concurrent edits',
        solution: 'token_ranges_overlap(col_start_a, col_end_a, col_start_b, col_end_b) checks whether two edits affect overlapping token spans on the same line. When overlap is detected, lww_a_wins compares timestamp_ns and breaks ties on user_id — giving a deterministic total order that produces identical results on every replica regardless of message arrival order.',
      },
      {
        problem: 'Passing Updates between the listener thread and main thread without locks',
        solution: 'The SPSC ring buffer in ringbuffer.h uses two atomic<size_t> indices (head and tail) and a fixed-size array. The listener thread only writes to tail; the main thread only reads from head. No CAS needed — the single-producer single-consumer invariant makes the indices independently owned, so loads and stores with memory_order_acquire/release are sufficient.',
      },
      {
        problem: 'Detecting file changes without inotify or epoll',
        solution: 'The FileWatcher polls stat() on the document path at a fixed interval and compares st_mtime. If the modification time has changed since the last check, it sets an atomic flag that the main thread reads on its next iteration. This avoids a Linux-specific API and works on any POSIX-compliant system.',
      },
      {
        problem: 'Preventing torn document reads during concurrent file access',
        solution: 'Documents are never overwritten in place. Every merge result is written to a .tmp file in the same directory, then renamed over the target path with a single rename() syscall. POSIX guarantees that rename() is atomic with respect to other processes — a peer polling st_mtime will either see the old file or the new one, never a partially written intermediate.',
      },
      {
        problem: 'Serializing Update structs into fixed-size mqueue messages',
        solution: 'POSIX message queues have a fixed maximum message size (set to 1024 bytes). Updates are serialized into a pipe-delimited format: type|line|col_start|col_end|timestamp_ns|user_id|len(old_text)|old_text|len(new_text)|new_text. Length prefixes on variable-length fields allow unambiguous deserialization without dynamic allocation.',
      },
    ],

    impact: [
      { value: '0', label: 'Mutexes used' },
      { value: '5', label: 'Max concurrent peers' },
      { value: '1024', label: 'SPSC queue capacity' },
      { value: 'Token', label: 'CRDT merge granularity' },
    ],
  },

  3: {
    overview: `LinkVault is a full-stack ephemeral link-sharing app where users upload text or files and get back a hard-to-guess nanoid public link (~71 bits of entropy) with fine-grained access controls: TTL expiry, bcrypt-hashed password protection, one-time view destruction, and a max-views cap. Content is never publicly listed — only the link holder can reach it, and it disappears on schedule.

The backend was designed around a single constraint: the API response should never block on I/O. File writes are deferred to a background worker via an async in-memory job queue, so the upload endpoint returns a publicId immediately while the file is being persisted. Auth tokens are custom HMAC-SHA256 JWTs — no jsonwebtoken, no passport, just node:crypto and timingSafeEqual().`,

    modules: [
      { file: 'index.js', role: 'Bootstrap: DB connect → start workers → Express listen' },
      { file: 'routes/', role: 'auth.js · uploads.js · view.js — all API endpoints' },
      { file: 'workers/queue.js', role: 'Async FIFO job queue — processing flag, serial drain' },
      { file: 'workers/uploadWorker.js', role: 'fs.writeFile() buffer to disk → set ACTIVE' },
      { file: 'workers/cleanupWorker.js', role: 'fs.unlink() + Content.deleteOne() teardown' },
      { file: 'workers/expiryScheduler.js', role: 'setInterval 60s sweep → CAS update → enqueue cleanup' },
      { file: 'utils/token.js', role: 'createToken / verifyToken — HMAC-SHA256, timingSafeEqual' },
      { file: 'middleware/', role: 'requireAuth · rateLimit (3 limiters) · securityHeaders' },
    ],

    architecture: `Every upload follows a PENDING → ACTIVE → EXPIRED → DELETED lifecycle. The API handler creates a DB record in PENDING state and responds to the client immediately with the publicId. The upload worker then runs asynchronously: it writes the file buffer to disk via fs.writeFile(), validates the path with buildSafeFilePath() to guard against traversal, and flips the status to ACTIVE. Text content skips the write and goes ACTIVE directly.

The job queue is a plain in-memory FIFO array with a single boolean processing flag. enqueue() pushes a job and calls processQueue(). If already processing, it returns immediately — jobs drain serially, preventing concurrent DB mutations without any locking. The expiry scheduler runs every 60 seconds via setInterval, finds all records with expiresAt ≤ now, and uses a findOneAndUpdate with a status condition as a compare-and-swap — ensuring no record gets double-processed if two sweeps overlap.`,

    features: [
      { name: 'Async Job Queue', syscalls: ['enqueue()', 'processQueue()', 'processing flag'], desc: 'FIFO array with a boolean drain lock. API responds immediately with publicId; file write happens in the background without blocking the event loop.' },
      { name: 'Custom HMAC-SHA256 JWT', syscalls: ['createHmac(sha256)', 'timingSafeEqual'], desc: "No JWT library. header.payload signed with HMAC-SHA256, verified with node:crypto's timingSafeEqual() to prevent timing-based token forgery." },
      { name: 'Content Expiry Scheduler', syscalls: ['setInterval 60s', 'findOneAndUpdate CAS'], desc: 'Sweeps MongoDB every 60s for records past their expiresAt. Uses a CAS update on status to prevent double-processing across overlapping sweep intervals.' },
      { name: 'One-Time View & Max Views', syscalls: ['findOneAndUpdate', '$inc views'], desc: 'View count is incremented atomically via $inc. A query condition on the current count prevents two simultaneous requests from both consuming the last allowed view.' },
      { name: 'Path Traversal Guard', syscalls: ['path.resolve()', 'startsWith check'], desc: 'buildSafeFilePath() resolves the full path and asserts it starts with the uploads directory — blocks ../../../etc/passwd-style attacks before any file I/O.' },
      { name: 'In-Memory Rate Limiter', syscalls: ['Map (name:IP)', 'Date.now()', '429 + Retry-After'], desc: 'Three independent IP-keyed token buckets: auth (20/15min), uploads (60/15min), view (180/15min). Pure Map — no Redis, no middleware library.' },
      { name: 'bcrypt Password Protection', syscalls: ['bcrypt.hash(10)', 'bcrypt.compare'], desc: 'Content passwords hashed at bcrypt cost 10 and stored in the schema. Raw password never persisted. User account passwords follow the same pattern.' },
      { name: 'Deferred File Validation', syscalls: ['multer memoryStorage', 'MIME + ext allowlist'], desc: 'Multer buffers uploads in memory — files never touch disk before validation. A dual MIME type + extension allowlist (txt, png, jpg, gif, pdf) rejects invalid uploads before the queue.' },
    ],

    challenges: [
      {
        problem: 'Preventing concurrent final-view races on one-time and max-views links',
        solution: "MongoDB's findOneAndUpdate is used with a query condition checking the current view count and status. Only the request that matches the condition gets an updated document back — all others see null and are rejected. This makes view-limit enforcement atomic even under burst traffic without application-level locking.",
      },
      {
        problem: 'Decoupling file persistence from the API response',
        solution: 'The upload route creates the Content record in PENDING state, enqueues a job, and responds with publicId immediately — before any file I/O. The upload worker processes the job asynchronously, writes the buffer to disk, and flips status to ACTIVE. Clients polling the view endpoint see PENDING until the file is ready.',
      },
      {
        problem: 'Implementing JWT auth without a library and preventing timing attacks',
        solution: 'createToken() base64url-encodes the header and payload, then computes an HMAC-SHA256 signature using node:crypto. verifyToken() recomputes the expected signature and uses crypto.timingSafeEqual() to compare — a constant-time comparison that prevents attackers from brute-forcing tokens by measuring response latency.',
      },
      {
        problem: 'Preventing double-processing in the 60-second expiry sweep',
        solution: "The scheduler doesn't just query expired records — it updates them. findOneAndUpdate with a { status: { $in: ['PENDING', 'ACTIVE'] }, expiresAt: { $lte: now } } condition acts as a CAS: only records still in an active state get flipped to EXPIRED. If two sweep intervals overlap (e.g. a slow DB), the second sweep finds no matching records and enqueues nothing.",
      },
      {
        problem: 'Path traversal attacks on user-controlled filenames',
        solution: 'buildSafeFilePath() takes the original filename, sanitizes it, and resolves the absolute path. It then checks that the resolved path starts with the configured uploads directory using startsWith(). A filename like ../../etc/passwd resolves outside the directory and is rejected before fs.writeFile() is ever called.',
      },
      {
        problem: 'File type validation without trusting the Content-Type header',
        solution: "Multer uses memoryStorage — the file buffer arrives in memory without touching disk. The middleware then checks both the MIME type from the multipart header and the file extension against an explicit allowlist. Since the MIME type is client-supplied and forgeable, the extension check serves as a second independent gate.",
      },
    ],

    impact: [
      { value: '3', label: 'Background workers' },
      { value: '71 bits', label: 'nanoid link entropy' },
      { value: '60s', label: 'Expiry sweep interval' },
      { value: '0', label: 'JWT libraries used' },
    ],
  },

  4: {
    overview: `This project has two interconnected tasks. The first is implementing a BERT-style Transformer encoder entirely from PyTorch primitives — no nn.MultiheadAttention, no HuggingFace model classes. Every component (Q/K/V projections, scaled dot-product attention, residual connections, LayerNorm, position-wise FFN) is written by hand and verified via shape tracing on a real input. The result is a working 2-layer, 12-head encoder that mirrors bert-base dimensions exactly.

The second task fine-tunes a pretrained bert-base-uncased model on Fakeddit, a large-scale Reddit fake news dataset with 971K labeled posts. Each sample combines the post title with concatenated top-level comments as a text pair, letting BERT's segment embeddings naturally separate the two sources of evidence. The model achieves 89.3% test accuracy and 0.8983 F1-score after 3 epochs — with 94.3% recall, optimized to catch fake posts over precision.`,

    modules: [
      { file: '01 — Token Embeddings', role: 'Token + positional + segment tables summed → LayerNorm input' },
      { file: '02 — Multi-Head Attention', role: 'Q/K/V projections, scaled dot-product, 12 heads × dim 64' },
      { file: '03 — Encoder Layer', role: 'Attention + residual + LayerNorm; FFN 768→1568→768 + residual' },
      { file: '04 — [CLS] Pooler', role: 'Linear 768→768 + tanh — sentence representation from [CLS] output' },
      { file: '05 — Classifier Head', role: 'Linear 768→2 → CrossEntropyLoss; fake/real class logits' },
      { file: '06 — Fakeddit Dataset', role: '971K posts → 618K with comments → stratified 20K sample' },
      { file: '07 — Fine-Tuning Pipeline', role: 'BertForSequenceClassification, AdamW lr=2e-5, batch 8, 3 epochs' },
      { file: '08 — Evaluation', role: 'Precision, recall, F1-macro; confusion matrix on 4K test set' },
    ],

    architecture: `The custom BERT architecture mirrors bert-base dimensions: 768-dimensional embeddings, 12 attention heads (head_dim = 64), 2 encoder layers, and a feed-forward expansion of 768 → 1568 → 768 with GELU activation. Q, K, V are each projected with independent nn.Linear layers, split across heads via view() + permute(), then scores are computed as QKᵀ/√64 and softmaxed. The [CLS] token output passes through a pooler (Linear 768→768, tanh) and then a classifier head (Linear 768→2).

For fine-tuning, BertForSequenceClassification takes a sentence pair: the Reddit post title is sequence A and the concatenated top-level comments (joined with ||) form sequence B. BERT's native [SEP] token and segment IDs naturally separate the two sources without any custom architecture. Training uses AdamW at lr=2e-5, batch size 8, for 3 epochs on a balanced 16K training set — loss dropped from 0.274 to 0.060.`,

    features: [
      { name: 'Multi-Head Self-Attention', syscalls: ['Q/K/V projections', 'scaled dot-product', '12 heads × dim 64'], desc: 'Q, K, V each projected with nn.Linear(embed_dim, embed_dim), split across 12 heads via view() + permute(). Scores scaled by √64, softmaxed, multiplied by V, then heads concatenated and reprojected.' },
      { name: 'Positional & Segment Embeddings', syscalls: ['token + position + segment', 'nn.Embedding', 'sum + LayerNorm'], desc: 'Three embedding tables summed before the encoder: token IDs, position indices (0–511), and segment IDs (0 or 1) to distinguish post title from comments. Summed output normalized by LayerNorm.' },
      { name: 'Position-wise FFN with GELU', syscalls: ['768 → 1568 → 768', 'GELU activation', 'residual + LayerNorm'], desc: 'Two-layer feed-forward network applied independently per token position. Expansion factor ~2× with GELU non-linearity, followed by a residual connection and LayerNorm — matching bert-base architecture.' },
      { name: 'Shape Trace Verification', syscalls: ['torch.Size([1, 29, 768])', 'per-layer print', 'softmax sum = 1'], desc: 'Every sub-module verified by printing output shapes on a real 29-token input. Confirmed [1, 29, 768] throughout all encoder layers and [1, 2] from the classifier. Final softmax probabilities confirmed to sum to 1.' },
      { name: 'Fakeddit Preprocessing', syscalls: ['stratified 20K sample', '10K per class', '80/20 split'], desc: 'Full 971K dataset filtered to 618K posts with at least one comment, then stratified-sampled to 20K for class balance (10K fake, 10K real). Split 80/20 for train/test — fine-tuning tractable on a single GPU.' },
      { name: 'Title + Comments Text Pair', syscalls: ['[SEP] token', 'segment IDs', '256-token truncation'], desc: "Post title is sequence A; concatenated top-level comments (joined with ||) form sequence B. BERT's native NSP-style segment embeddings separate the two sources — no custom architecture needed." },
      { name: 'Fine-Tuning with AdamW', syscalls: ['lr=2e-5', 'batch=8', '3 epochs'], desc: 'Standard BERT fine-tuning recipe: AdamW optimizer, small learning rate, gradient accumulation over batch size 8. Training loss dropped from 0.274 (epoch 1) to 0.060 (epoch 3) — clean convergence.' },
      { name: 'Recall-Optimized Evaluation', syscalls: ['94.3% recall', '85.8% precision', 'F1=0.8983'], desc: 'Fake post detection prioritizes recall over precision — missing a fake post is more costly than a false alarm. Model achieves 94.3% recall and 0.8983 macro F1, catching the vast majority of fake content.' },
    ],

    challenges: [
      {
        problem: 'Implementing Q/K/V attention with correct tensor shapes across 12 heads',
        solution: 'Q, K, V each projected with nn.Linear(embed_dim, embed_dim), then reshaped to (batch, seq_len, num_heads, head_dim) and permuted to (batch, num_heads, seq_len, head_dim). Attention scores computed as QKᵀ/√64 per head, softmaxed, multiplied by V, then heads merged back via permute() + contiguous() + view().',
      },
      {
        problem: 'Verifying the custom BERT implementation without a reference output',
        solution: 'A shape trace was run on a real 29-token input sentence, printing the output tensor shape after every sub-module: embeddings, each attention layer, each FFN, pooler, and classifier. Confirmed [1, 29, 768] throughout and [1, 2] at the classifier output. Final softmax probabilities summing to 1 validated the forward pass end-to-end.',
      },
      {
        problem: 'Class imbalance and scale in the Fakeddit dataset',
        solution: 'The full 618K posts with comments are class-imbalanced. A stratified 20K sample (10K fake, 10K real) was drawn and split 80/20 for train/test. This balances classes, eliminates imbalance bias in loss, and keeps fine-tuning tractable on a single GPU without subsampling signal.',
      },
      {
        problem: 'Using comments as a signal despite high variance in comment counts',
        solution: 'Fake posts average 14.9 comments vs 4.3 for real posts — a strong signal but with high variance (std dev 55.4). Rather than summarizing or averaging sentiment, raw comment text was concatenated and truncated to 256 total tokens, letting BERT attend over joint title+comment context directly through cross-token attention.',
      },
      {
        problem: 'Optimizing for recall over precision in a moderation context',
        solution: "Missing a fake post (false negative) is more harmful than a false alarm. The model trained with standard cross-entropy naturally achieves 94.3% recall and 85.8% precision — no special loss weighting needed. This asymmetry is the correct operating point for a content moderation system where coverage matters more than false alarm rate.",
      },
      {
        problem: 'Encoding a title + comments sentence pair without custom architecture',
        solution: "BERT's native [SEP] token and segment ID embeddings support two-sequence inputs. The post title is sequence A (segment 0); concatenated top-level comments joined with || are sequence B (segment 1). BertForSequenceClassification handles the segment-aware encoding natively — no modifications to the model or tokenizer required.",
      },
    ],

    impact: [
      { value: '89.3%', label: 'Test accuracy on Fakeddit' },
      { value: '0.8983', label: 'F1-score (macro)' },
      { value: '94.3%', label: 'Recall on fake posts' },
      { value: '3', label: 'Epochs to convergence' },
    ],
  },

  5: {
    overview: `This project builds a complete SVM analysis pipeline on the UCI Banknote Authentication dataset — 1,372 banknote images described by four wavelet-transform features (variance, skewness, kurtosis, entropy). The goal was to implement the entire pipeline from scratch: three kernel functions as pure NumPy callables, all evaluation metrics computed manually without sklearn.metrics, and a vectorized Gram matrix cache for the bonus optimization section.

All three kernels — Linear, Polynomial, and RBF — achieve perfect 100% test accuracy. The linear kernel does it with only 19 support vectors (~1.9% of training data), confirming the dataset is linearly separable in wavelet feature space. The analysis goes beyond accuracy: margin width is measured directly as 2/‖w‖ across a C sweep, learning curves confirm convergence at ~25% of training data, and a StandardScaler vs MinMaxScaler comparison was run manually to validate the preprocessing choice.`,

    modules: [
      { file: '01 — Data Loading', role: 'banknote.csv via ucimlrepo · 1,372 samples · 4 features' },
      { file: '02 — EDA', role: 'Histograms · pairplots · correlation heatmap' },
      { file: '03 — Preprocessing', role: 'Dedup · z-score outlier removal · StandardScaler' },
      { file: '04 — Kernels', role: 'Linear · Polynomial · RBF — NumPy callable implementations' },
      { file: '05 — GridSearchCV', role: '5-fold StratifiedKFold · C · degree · γ · F1-macro' },
      { file: '06 — Evaluation', role: 'Manual metrics · confusion matrix · learning curves' },
      { file: '07 — Margin Analysis', role: 'margin = 2/‖w‖ · C sweep · support vector count vs C' },
      { file: '08 — Bonus', role: 'Vectorized Gram matrix cache · O(1) reuse across C sweep' },
    ],

    architecture: `The pipeline runs in seven stages with no shared mutable state between them. Preprocessing deduplicates records, removes z-score outliers (|z| > 3), and fits a StandardScaler on the training split. A manual 5-fold CV comparison confirmed StandardScaler outperforms MinMaxScaler on F1-macro — consistent with SVM's reliance on Euclidean distance, which is distorted by non-zero-centered features.

Each kernel is a callable passed directly to sklearn.svm.SVC via its kernel parameter, bypassing sklearn's built-in kernel computation entirely. GridSearchCV explores 48 combinations across all three kernels. The bonus section adds a vectorized Gram matrix cache: for each γ value, the full N×N RBF matrix is precomputed once using the identity K[i,j] = exp(-γ(‖xi‖² + ‖xj‖² - 2·xiᵀxj)) — expressed as x1_sq + x2_sq - 2·X1@X2.T — and reused across all C values, reducing repeated O(n²) computation to O(1) lookups.`,

    features: [
      { name: 'Linear Kernel', syscalls: ['k(xi,xj) = xiᵀxj', 'dot product', '_ensure_2d'], desc: 'Simplest kernel: pure inner product. Achieves 100% accuracy with 19 support vectors — fewest of all three kernels, confirming linear separability.' },
      { name: 'Polynomial Kernel', syscalls: ['(γ·xiᵀxj + r)^d', 'degree=3', 'C=1, γ=1'], desc: 'Degree-3 polynomial with additive bias r=1. Best params found by grid search: C=1, degree=3, γ=1. Uses 27 support vectors.' },
      { name: 'RBF Kernel (vectorized)', syscalls: ['exp(-γ‖xi-xj‖²)', 'x1_sq + x2_sq - 2·X1@X2.T', 'broadcast'], desc: 'Gaussian kernel vectorized via the squared-distance identity — no Python loop. Best params: C=10, γ=0.1. Uses 21 support vectors.' },
      { name: 'Manual Metrics', syscalls: ['NumPy confusion matrix', 'F1 per-class', 'F1-macro'], desc: 'Accuracy, precision, recall, and F1 (per-class, macro, weighted) all computed from scratch using a NumPy confusion matrix. Verified to match sklearn outputs exactly.' },
      { name: 'Margin Width Analysis', syscalls: ['margin = 2/‖w‖', 'clf.coef_', 'C sweep'], desc: 'Margin width measured directly as 2/‖w‖ across C values from 0.01 to 100. As C increases, ‖w‖ grows and the margin narrows — the bias-variance tradeoff visualized geometrically.' },
      { name: 'Gram Matrix Cache', syscalls: ['precompute once per γ', 'kernel=precomputed', 'O(1) lookup'], desc: 'Vectorized Gram matrix computed once per γ value, then passed to SVC(kernel=\'precomputed\'). Reused across all C values in the sweep — eliminates redundant O(n²) distance recomputation.' },
      { name: 'StratifiedKFold GridSearch', syscalls: ['StratifiedKFold k=5', 'F1-macro', '48 combos'], desc: 'GridSearchCV with stratified 5-fold splits preserves class ratios across folds. Scored on F1-macro to weight classes equally. Explores C, degree, and γ across all three kernels.' },
      { name: 'Learning Curve Analysis', syscalls: ['train size sweep', '25% convergence', 'no overfitting'], desc: 'Training and test accuracy both plateau near 1.0 after ~25% of data. No train/test divergence at larger sizes — the model is not memorizing the boundary.' },
    ],

    challenges: [
      {
        problem: 'Vectorizing the RBF kernel without an explicit pairwise loop',
        solution: 'The squared Euclidean distance ‖xi - xj‖² expands to ‖xi‖² + ‖xj‖² - 2·xiᵀxj. This is computed as x1_sq[:, np.newaxis] + x2_sq[np.newaxis, :] - 2 * X1 @ X2.T — a fully vectorized O(n²) broadcast with no Python-level loop. np.maximum(dist_sq, 0) clips floating-point negatives before the exp.',
      },
      {
        problem: 'Passing custom kernels to sklearn SVC correctly',
        solution: "sklearn's kernel parameter accepts a callable taking (X, Y) and returning a Gram matrix of shape (n_samples_X, n_samples_Y). Each custom kernel wraps its NumPy computation in a function with a _ensure_2d() guard. This integrates cleanly with GridSearchCV without touching sklearn's internals.",
      },
      {
        problem: 'Choosing StandardScaler over MinMaxScaler for SVM',
        solution: 'A manual 5-fold CV loop was run for both scalers. StandardScaler consistently produced higher F1-macro. The reason: SVM decision boundaries depend on Euclidean distance, which is sensitive to the mean and variance of features. MinMaxScaler preserves outlier influence; StandardScaler removes it.',
      },
      {
        problem: 'Computing all evaluation metrics from scratch without sklearn.metrics',
        solution: 'A single NumPy confusion matrix (np.zeros((2,2))) is populated by iterating over predictions. From it, TP, FP, FN, TN are extracted per class. Precision, recall, F1 per class, and macro/weighted averages are then computed by formula. Results were validated against sklearn.metrics to confirm correctness.',
      },
      {
        problem: 'Understanding why C=10 outperforms C=100 on a separable dataset',
        solution: 'A separable dataset does not need a hard margin — with C=100, the model over-constrains the boundary, producing more support vectors and a narrower margin without any accuracy gain. C=10 finds the balance: 19 support vectors, the widest margin that still achieves perfect separation. The margin width plot at 2/‖w‖ makes this tradeoff visually clear.',
      },
      {
        problem: 'Avoiding O(n²) recomputation in the RBF C sweep',
        solution: 'For a fixed γ, the full Gram matrix is identical regardless of C — only the SVC solver changes. The bonus section precomputes gram_cache[γ] = rbf_gram_matrix(X_train, X_train, γ) once per γ, then calls SVC(kernel=\'precomputed\', C=C).fit(gram_cache[best_gamma], y_train) for each C value. This reduces kernel computation from O(k·n²) to O(n²) for k C values.',
      },
    ],

    impact: [
      { value: '100%', label: 'Test accuracy — all 3 kernels' },
      { value: '19', label: 'Support vectors (Linear)' },
      { value: '48', label: 'Hyperparameter combos' },
      { value: '~25%', label: 'Data needed to converge' },
    ],
  },

  6: {
    overview: `This project builds and compares three sequence architectures for next-token prediction on Python source code from Google's CodeXGLUE benchmark. The task: given a sequence of preceding tokens, predict the most likely next one. All models are trained on 100K real Python programs, with a vocabulary of the 10,000 most frequent tokens and sequences padded or truncated to 1,000 tokens.

Three architectures are compared — a vanilla 2-layer RNN, a stacked 2-layer LSTM, and a custom Residual LSTM that adds a skip connection (out1 + out2) between the two LSTM layers. All share the same embedding table, output head, optimizer, and hyperparameters. The comparison isolates the contribution of each recurrent core, making the gains from gating and residual connections directly attributable.`,

    modules: [
      { file: '01 — Dataset & Vocabulary', role: 'CodeXGLUE Python; 10K vocab; <pad>/<unk>; truncate/pad to 1,000' },
      { file: '02 — Vanilla RNN', role: '2-layer RNN, 512 hidden, 0.4 dropout, 6.05M params, best epoch 9' },
      { file: '03 — Stacked LSTM', role: '2-layer LSTM, 512 hidden, 0.4 dropout, 8.81M params, best epoch 25' },
      { file: '04 — Residual LSTM', role: 'LSTM×2 + skip (out1 + out2), 8.81M params, best epoch 15' },
      { file: '05 — Embedding & Head', role: 'Shared nn.Embedding(10K, 256); Linear projection → vocab logits' },
      { file: '06 — Training Loop', role: 'Adam lr=1e-3, CrossEntropyLoss (ignore PAD), batch=64, CUDA' },
      { file: '07 — Early Stopping', role: 'Patience=5 on val loss; best checkpoint saved across all epochs' },
      { file: '08 — Evaluation', role: 'Top-5 accuracy + perplexity; per-epoch tracking on 20K val split' },
    ],

    architecture: `Each model maps token indices through a shared embedding table (vocab=10,000, dim=256), processes the sequence through the recurrent core, and projects each output timestep to a distribution over the vocabulary via a linear layer. Cross-entropy loss with padding index ignored trains all three with Adam at lr=1e-3, batch size 64, on CUDA.

The Residual LSTM adds one operation after the two LSTM layers: residual_out = out1 + out2 — the first layer's output is element-wise added to the second's before the projection head. This skip connection provides a direct gradient path back to the earlier layer. The result: same 8.81M parameters as the stacked LSTM, same optimizer, same training budget — but best checkpoint reached at epoch 15 instead of 25, with higher accuracy and lower perplexity.`,

    features: [
      { name: 'Vanilla RNN Baseline', syscalls: ['2-layer RNN', '512 hidden', '6.05M params'], desc: 'Two-layer vanilla RNN with 512 hidden units and 0.4 dropout. Reaches best checkpoint at epoch 9 with 84.85% Top-5 accuracy — the baseline that exposes vanishing gradient weakness on long code sequences.' },
      { name: 'Stacked LSTM', syscalls: ['2-layer LSTM', '512 hidden', '8.81M params'], desc: 'Two-layer LSTM with gating mechanisms. Needs all 25 epochs to converge, but achieves 89.47% Top-5 accuracy — a 4.6 percentage point gain over the RNN, confirming LSTM gates matter for structured sequences.' },
      { name: 'Residual LSTM', syscalls: ['out1 + out2 skip', '8.81M params', 'epoch 15 peak'], desc: 'Skip connection between LSTM layers: residual_out = out1 + out2. Best checkpoint at epoch 15 — 27% fewer epochs than plain LSTM, same parameter count. Achieves 90.07% Top-5 and 3.37 perplexity.' },
      { name: 'Shared Embedding & Head', syscalls: ['nn.Embedding(10K, 256)', 'Linear → 10K logits', 'shared dims'], desc: 'All three models use identical embedding (10K vocab, 256-dim) and output projection (Linear → vocab size). Differences are isolated to the recurrent core — any performance gap is solely attributable to architecture.' },
      { name: 'Top-5 Accuracy Metric', syscalls: ['logits.topk(5)', 'IDE-style eval', 'per-epoch track'], desc: 'Code completion surfaces ranked suggestions in real IDEs. Top-5 accuracy reflects this: if the correct token appears in the top 5 predictions, it counts as correct. Tracked per epoch alongside perplexity.' },
      { name: 'Early Stopping', syscalls: ['patience=5', 'best checkpoint save', 'val loss criterion'], desc: 'Training halts when validation loss stagnates for 5 consecutive epochs. Best checkpoint restored at end. This is why the RNN stopped at epoch 9 — it genuinely peaked early, not just overfit.' },
      { name: 'CrossEntropy with Padding Mask', syscalls: ['ignore_index=PAD_IDX', 'view(-1, VOCAB)', 'no loss on pad'], desc: 'Padding tokens contribute no gradient. Logits and targets are both flattened to (batch × seq_len, vocab) before loss, handling variable-length sequences without a custom masking loop.' },
      { name: 'Perplexity Tracking', syscalls: ['exp(avg_cross_entropy)', '5.31 → 3.37', 'per-epoch'], desc: 'Perplexity is computed as exp(mean cross-entropy loss) per validation epoch. Tracks model calibration independent of accuracy. Residual LSTM cuts perplexity by 37% relative to the RNN baseline.' },
    ],

    challenges: [
      {
        problem: 'Vanishing gradients on 1,000-token Python sequences',
        solution: "The vanilla RNN's gradient signal degrades exponentially through 1,000 timesteps. LSTM gating mechanisms address this directly — forget, input, and output gates control gradient flow through time. Validation accuracy jumped from 84.85% (RNN) to 89.47% (LSTM), a 4.6pp gain, confirming the gating benefit on structured code sequences.",
      },
      {
        problem: 'Plain LSTM training slowly and requiring all 25 epochs',
        solution: 'The stacked LSTM showed steady improvement across all 25 epochs before early stopping allowed it to stop. Adding the residual skip (out1 + out2) gave the Residual LSTM a direct gradient path to the first layer — it reached a better checkpoint at epoch 15 with identical parameter count, learning rate, and batch size.',
      },
      {
        problem: 'Isolating the residual connection as the sole variable',
        solution: 'Both the stacked LSTM and Residual LSTM use identical architecture, 8.81M parameters, dim=256 embeddings, 512 hidden units, dropout 0.4, Adam lr=1e-3, batch 64, and the same training budget. The only difference is residual_out = out1 + out2. Any performance gap is directly attributable to the gradient flow improvement from the skip connection.',
      },
      {
        problem: 'Vocabulary OOV at inference on real Python files',
        solution: 'A vocabulary of the 10,000 most frequent tokens was built from the training split. All rare tokens map to <unk> during tokenization. The model sees <unk> throughout training and learns a reasonable distribution over it — preventing hard failures on unseen library names or identifiers at inference time.',
      },
      {
        problem: 'Evaluating code completion fairly across architectures',
        solution: 'Top-1 accuracy is too strict for code completion — identifiers have near-synonyms and multiple valid completions exist. Top-5 accuracy reflects real IDE usage where the model surfaces a ranked list. All three models are evaluated on the same 20K validation split with the same metric, ensuring the comparison is apples-to-apples.',
      },
      {
        problem: 'Preventing overfitting across very different model capacities',
        solution: 'The RNN (6.05M params) vs LSTM (8.81M) difference in capacity could cause the larger model to overfit sooner. Early stopping with patience=5 on validation loss handles this automatically — the RNN stopped at epoch 9, the Residual LSTM at 15, and the LSTM at 25. No fixed epoch count was imposed; each model found its own optimal stopping point.',
      },
    ],

    impact: [
      { value: '90.07%', label: 'Top-5 accuracy (Residual LSTM)' },
      { value: '3.37', label: 'Best perplexity (vs 5.31 RNN)' },
      { value: '27%', label: 'Faster convergence than LSTM' },
      { value: '100K', label: 'Python programs trained on' },
    ],
  },

  7: {
    overview: `This project implements n-gram language models entirely from scratch using Python and NumPy — no language modeling library, no NLTK LM module. Three model orders (unigram, bigram, trigram) are trained on approximately 14,000 Wikipedia articles, with both Laplace (add-k) and per-context Good-Turing smoothing implemented as configurable options on a single LanguageModel class. The preprocessing pipeline runs ASCII normalisation, regex cleaning, stopword removal, length filtering, and Porter stemming before any model construction.

The primary research question is cross-domain generalisation: how much does perplexity degrade when a model trained on Wikipedia is evaluated on arXiv papers and financial news? Across 18 model×smoothing×domain combinations, one pattern dominates — trigrams are dramatically more robust than unigrams (+19% vs +428.9% degradation under domain shift), and per-context Good-Turing consistently outperforms Laplace.`,

    modules: [
      { file: 'main.py', role: 'Entry point — runs full pipeline and domain-shift analysis' },
      { file: 'data_loader.py', role: 'CSV reader; 80/20 train/val split; 14K Wikipedia articles' },
      { file: 'preprocessing.py', role: 'ASCII → regex → stopwords → len ≤1 → Porter stem' },
      { file: 'ngram_model.py', role: 'LanguageModel: MLE counts, Laplace, Good-Turing, per-context Nc' },
      { file: 'evaluation.py', role: 'Log-sum perplexity; per-doc and averaged over 100 articles' },
      { file: '01 — Freq Filter', role: '2-pass build; discard n-grams in <1.2% of training articles' },
      { file: '02 — Laplace', role: 'P=(C+k)/(C_h+k×V); uniform 1/V for entirely unseen contexts' },
      { file: '03 — Good-Turing', role: 'c*=(c+1)×N_{c+1}/N_c per history h; n₁/N mass for unseen' },
    ],

    architecture: `The training pipeline builds n-gram frequency tables in two passes: a first pass to identify n-grams appearing in ≥1.2% of training articles (the frequency filter), and a second pass to build count tables from filtered n-grams only. History counts are cached in self.history_freq during training, making perplexity queries O(1) lookups rather than O(n) scans. Boundary tokens (<s>/<s> for trigrams) are prepended per order so the model learns proper sentence-start distributions.

Smoothing is selected at inference time — no retraining needed. Laplace adds k=1 to every count: P(w|h) = (C(h,w)+k) / (C(h)+k×V). Good-Turing applies per-context: for each history h a separate frequency-of-frequency table Nc is built at training time. At inference, c* = (c+1)×(N_{c+1}/N_c) adjusts observed counts, and unseen n-grams get mass proportional to N₁/N for that specific context — not a global average. Perplexity is computed via log-sum: sum(log(p)) across all tokens, then exp() at the end.`,

    features: [
      { name: 'Unigram Model', syscalls: ['P(w) = C(w)/N', 'no context', '11,621 PPL baseline'], desc: 'Zero-context model. Perplexity of 11,621 with Laplace on Wikipedia; degrades +428.9% on arXiv. Exposes the core weakness of frequency-only models when test vocabulary diverges from training.' },
      { name: 'Bigram Model', syscalls: ['P(w|h₁)', 'C(h,w)/C(h)', 'sparse fallback'], desc: 'One-word context. Reduces perplexity to 554 with Good-Turing. Moderate domain shift (+54–109% depending on smoothing) — a middle ground between unigram fragility and trigram robustness.' },
      { name: 'Trigram Model', syscalls: ['P(w|h₁h₂)', '278.6 PPL', '+19% domain shift'], desc: 'Two-word context. Best perplexity of 278.6 with Good-Turing. Only +19% degradation on out-of-domain text — local context carries enough signal to generalise across vocabulary shift.' },
      { name: 'Laplace Smoothing', syscalls: ['P=(C+k)/(C_h+k×V)', 'k=1', '1/V fallback'], desc: 'Add-k smoothing with k=1. Adds 1 to every count in the numerator, k×V to the denominator. Falls back to uniform 1/V when context C(h)=0. Simple but over-smooths high-frequency n-grams.' },
      { name: 'Per-Context Good-Turing', syscalls: ['c*=(c+1)×N_{c+1}/N_c', 'per_history_Nc[h]', 'n₁/N unseen mass'], desc: 'Builds separate frequency-of-frequency tables per history h at training time. Adjusts counts with c* = (c+1)×(N_{c+1}/N_c) for that specific context — calibrated to local rarity, not a global average.' },
      { name: 'Log-Sum Perplexity', syscalls: ['sum(log(p))', 'exp() at end', 'no underflow'], desc: 'Token probabilities multiply to underflow after ~100 tokens. Log-sum computes sum(log(p)) across all tokens, applies exp() once. Numerically stable across documents of any length.' },
      { name: 'N-gram Frequency Filter', syscalls: ['2-pass build', '1.2% doc cutoff', 'sparse Counter'], desc: 'Two-pass construction: first pass identifies n-grams in ≥1.2% of articles; second pass builds count tables from filtered n-grams only. Prevents noise overfitting, cuts memory — counts stored in sparse Counter/defaultdict.' },
      { name: 'Domain Shift Evaluation', syscalls: ['Wikipedia · arXiv · Finance', '100 articles each', '18 combos'], desc: '18 model×smoothing×domain combinations. All three corpora preprocessed identically. Cross-domain perplexity reveals generalisation directly: trigrams stay robust, unigrams collapse. Identical OOV handling ensures fair comparison.' },
    ],

    challenges: [
      {
        problem: 'Floating-point underflow on long document perplexity',
        solution: 'Computing the product of token probabilities directly underflows to zero on sequences longer than ~100 tokens — IEEE 754 double precision cannot represent numbers smaller than ~5×10⁻³²⁴. The fix: compute sum(log(p)) across all tokens and apply exp() once at the end. Numerically stable across documents of any length.',
      },
      {
        problem: 'Standard Good-Turing uses a global Nc table — wrong for conditional models',
        solution: 'A global frequency-of-frequency table averages over all contexts, producing inaccurate unseen mass estimates for low-frequency histories. Per-context Good-Turing builds a separate Counter per history h (per_history_Nc[h][c]) at training time. At inference, c* uses only the Nc counts for that specific history — giving calibrated estimates proportional to each context\'s own distribution.',
      },
      {
        problem: 'Memory and construction time for 14K articles × three n-gram orders',
        solution: 'N-gram counts stored in Python Counter/defaultdict — only observed n-grams held in memory, no dense V×V matrices. The 1.2% doc-frequency filter applied in a first pass discards noise n-grams before the full count pass. History counts cached in self.history_freq so perplexity queries are O(1) lookups rather than scans. Total pipeline: 147s with ~82% in preprocessing.',
      },
      {
        problem: 'Sentence boundary distributions at the start and end of documents',
        solution: 'Without boundary tokens, trigram probabilities at sentence starts are computed against zero-count histories (no preceding tokens), causing perplexity spikes. Boundary markers are prepended per order: two <s> tokens for trigrams, one for bigrams, none for unigrams. The model sees and learns proper start/end distributions as part of the training data.',
      },
      {
        problem: 'Fair cross-domain evaluation despite different vocabularies',
        solution: 'All three test corpora (Wikipedia holdout, arXiv abstracts, financial news) go through the identical preprocessing pipeline — ASCII normalisation, regex cleaning, stopword removal, Porter stemming. OOV tokens are replaced with <unk> using the training vocabulary. This ensures perplexity differences reflect model generalisation, not preprocessing artefacts.',
      },
      {
        problem: 'Choosing the preprocessing trade-off between vocabulary size and model accuracy',
        solution: 'Porter stemming reduces vocabulary by collapsing inflected forms (running → run), but also erases morphological distinctions the model could otherwise capture. The 1.2% doc-frequency cutoff balances memorisation vs generalisation. These parameters were validated against held-out Wikipedia perplexity — not tuned on the out-of-domain sets to avoid leaking domain information.',
      },
    ],

    impact: [
      { value: '278.6', label: 'Best perplexity (Trigram + Good-Turing)' },
      { value: '+428.9%', label: 'Unigram degradation under domain shift' },
      { value: '+19%', label: 'Trigram degradation under domain shift' },
      { value: '14K', label: 'Wikipedia training articles' },
    ],
  },

  8: {
    overview: `This project builds a graph-based extractive summarisation pipeline applied to the 176-sentence plot of The Shawshank Redemption. Rather than relying on keyword frequency alone, the approach treats the document as a fully-connected weighted graph — each sentence is a node, every pair is connected by an edge weighted by their TF-IDF cosine similarity. The result is a complete graph of 15,400 edges with density 1.0.

Two complementary graph-theoretic signals — weighted PageRank for semantic centrality and betweenness centrality for thematic bridge identification — are combined with a TF-IDF lexical ranking via a conservative intersection strategy. Only sentences that rank highly on both axes are extracted, producing a five-sentence summary that captures global narrative structure rather than local term importance.`,

    modules: [
      { file: '01 — Tokenise', role: 'sent_tokenize → 176 sentences from raw narrative text' },
      { file: '02 — Preprocess', role: 'Stopword removal · punctuation strip · PorterStemmer' },
      { file: '03 — TF-IDF Matrix', role: 'TfidfVectorizer → cosine_similarity → 176×176 float matrix' },
      { file: '04 — Build Graph', role: 'nx.Graph(); 15,400 weighted edges; density 1.0; single component' },
      { file: '05 — TF-IDF Ranking', role: 'tfidf.sum(axis=1) row sums — lexical mass per sentence' },
      { file: '06 — PageRank', role: 'nx.pagerank(G, weight=weight) — graph-flow semantic centrality' },
      { file: '07 — Betweenness', role: 'Bridge node detection; values up to 5×10⁴⁵ on dense graph' },
      { file: '08 — Extract', role: 'k-expansion until |TF-IDF ∩ PageRank| ≥ 5; converged at k=7' },
    ],

    architecture: `The pipeline runs in five clean stages with no shared mutable state. NLTK's sent_tokenize splits the raw text into 176 sentences. These are preprocessed — stopword removal, punctuation stripping, PorterStemmer normalization — producing cleaned tokens for vectorization while the original sentences are preserved for output. sklearn's TfidfVectorizer builds the document-term matrix, and cosine_similarity produces the full 176×176 pairwise similarity matrix in a single vectorized call. Every sentence pair becomes a weighted edge in a NetworkX graph — n(n-1)/2 = 15,400 edges.

Two independent rankings are computed and intersected. PageRank (weighted by edge similarity) surfaces sentences that are semantically central to many others — the conceptual gravity wells of the narrative. TF-IDF row sums surface lexically distinctive sentences. Neither ranking alone is sufficient: PageRank can elevate generic sentences with broad similarity, while TF-IDF misses structural centrality. The extraction loop starts at k=5 and increments until the top-k sets share at least 5 sentences. For this document k converged at 7 — only sentences strong on both axes make it through.`,

    features: [
      { name: 'Complete Weighted Graph', syscalls: ['n(n-1)/2 = 15,400 edges', 'density 1.0', 'nx.Graph()'], desc: 'Every sentence pair connected by a cosine similarity edge. Complete graph preserves all pairwise semantic relationships — avg. clustering coefficient 1.0, avg. shortest path 1.0, single connected component.' },
      { name: 'TF-IDF Vectorisation', syscalls: ['TfidfVectorizer', 'cosine_similarity', '176×176 matrix'], desc: 'Cleaned sentences vectorized with sklearn TfidfVectorizer. Cosine similarity computed in one vectorized call — produces the full 176×176 edge weight matrix without a Python-level pairwise loop.' },
      { name: 'Weighted PageRank', syscalls: ['nx.pagerank(G, weight=weight)', 'graph-flow centrality', 'semantic gravity'], desc: 'PageRank run on the cosine-similarity graph. A sentence votes for neighbours proportionally to edge weight — high-PageRank sentences are semantically similar to many others, sitting at the narrative\'s conceptual centre of gravity.' },
      { name: 'Betweenness Centrality', syscalls: ['shortest path count', 'bridge detection', '5×10⁴⁵ peak'], desc: 'Measures how often a node lies on shortest paths between all other pairs. On a dense weighted graph, high-centrality nodes (Node 31: 5×10⁴⁵) are thematic bridges — they connect otherwise disparate segments of the narrative.' },
      { name: 'TF-IDF Score Ranking', syscalls: ['tfidf.sum(axis=1)', 'row sums', 'lexical richness'], desc: 'Each sentence ranked by its total TF-IDF mass — sum of all term weights in its row. Captures how much rare, content-bearing vocabulary a sentence contributes, independent of graph structure.' },
      { name: 'Dual-Signal Intersection', syscalls: ['top-k from both signals', 'k grows until |∩|≥5', 'k=7 converged'], desc: 'Conservative extraction: k starts at 5 and increments until the TF-IDF and PageRank top-k sets share ≥5 sentences. For this document k=7. Only sentences that rank highly on both lexical and structural axes are included.' },
      { name: 'Preprocessing Pipeline', syscalls: ['stopwords', 'PorterStemmer', 'punct strip'], desc: 'Stopword removal, punctuation stripping, and Porter stemming applied for vectorization. Original unstemmed sentences preserved separately — the summary output is fully readable, not stemmed text.' },
      { name: 'Graph Metrics Export', syscalls: ['clustering coeff', 'density + path', 'all 176 BC values'], desc: 'Extracted sentences written in original document order. Full graph metrics (clustering coefficient, density, avg. shortest path, betweenness centrality for all 176 nodes) exported to output.txt alongside the summary.' },
    ],

    challenges: [
      {
        problem: 'Betweenness centrality produces uninterpretable raw values on a complete graph',
        solution: 'With density 1.0, betweenness centrality scores reach magnitudes like 5×10⁴⁵ — far beyond interpretable range. The insight: raw values are irrelevant, only relative ordering matters. Node 31 at 5×10⁴⁵ is simply more central than Node 32 at 4.5×10⁴⁵. The ranking signal is fully preserved regardless of scale.',
      },
      {
        problem: 'Single-signal ranking is insufficient for narrative summarisation',
        solution: 'TF-IDF row sums surface lexically rich sentences but ignore structural position. PageRank can elevate generic sentences that happen to be similar to many neighbours — high connectivity, not high information. The intersection of both top-k sets enforces a double filter: a sentence must be both lexically distinctive and structurally central to be extracted.',
      },
      {
        problem: 'Choosing k for the intersection without a fixed threshold',
        solution: 'A fixed k=5 intersection often yields fewer than 5 sentences because the two rankings disagree at low k. The dynamic k-expansion loop starts at k=5 and increments by 1 each iteration until |intersection| ≥ 5. For this document k converged at 7 — the two signals agree on at least 5 sentences when the top-7 from each ranking are compared.',
      },
      {
        problem: 'Preprocessing for TF-IDF without distorting the output sentences',
        solution: 'Porter stemming and stopword removal reduce vocabulary noise for vectorization, but stemmed text is unreadable as output. The pipeline maintains two parallel lists: cleaned tokens for TF-IDF computation, and original sentences for output. The final summary preserves the narrator\'s exact language — only the vectorization input is preprocessed.',
      },
      {
        problem: 'Building 15,400 weighted edges without a nested Python loop',
        solution: 'cosine_similarity(tfidf) computes the full 176×176 matrix in a single vectorized sklearn call. The upper triangle is then iterated once with G.add_edge(i, j, weight=sim[i][j]) — n(n-1)/2 iterations, no dense intermediate storage, no redundant pair computation. The complete graph is constructed from the matrix in O(n²) with minimal overhead.',
      },
      {
        problem: 'Interpreting PageRank on a fully-connected similarity graph',
        solution: "On a complete graph, every node connects to every other, so PageRank's usual intuition (high-degree = high-rank) is less useful. The edge weights break the symmetry: sentences semantically similar to many high-weight neighbours accumulate more rank. This makes PageRank sensitive to the quality of connections, not just their quantity — the right property for identifying narrative gravity wells.",
      },
    ],

    impact: [
      { value: '176', label: 'Sentence nodes in graph' },
      { value: '15,400', label: 'Weighted edges (complete graph)' },
      { value: '1.0', label: 'Graph density' },
      { value: '5', label: 'Sentences extracted' },
    ],
  },
}

/* ── animation helpers ── */
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (d = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: d },
  }),
}

/* ── main component ── */
export default function ProjectDetail() {
  const { id } = useParams()
  const project = projects.find(p => p.id === Number(id))
  const detail = projectDetails[Number(id)]

  if (!project || !detail) {
    return (
      <main style={{ minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--serif)', fontSize: '3rem', marginBottom: '1rem' }}>404</div>
          <p style={{ color: 'var(--text-dim)', marginBottom: '2rem' }}>Project not found.</p>
          <Link to="/projects" className="btn-primary">Back to Projects</Link>
        </div>
      </main>
    )
  }

  const prevProject = projects.find(p => p.id === project.id - 1)
  const nextProject = projects.find(p => p.id === project.id + 1)

  return (
    <motion.main
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* ── Page Header ── */}
      <div className="page-header">
        <div className="page-header-inner">
          {/* Breadcrumb */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '2rem', fontSize: '0.8rem', color: 'var(--text-dim)' }}
          >
            <Link to="/projects" style={{ transition: 'color 0.3s' }}
              onMouseEnter={e => e.target.style.color = 'var(--text)'}
              onMouseLeave={e => e.target.style.color = 'var(--text-dim)'}
            >
              Projects
            </Link>
            <span>/</span>
            <span style={{ color: 'var(--text-mid)' }}>{project.name.split('—')[0].trim()}</span>
          </motion.div>

          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0.1}>
            <div className="page-tag">{project.label} · {project.num}</div>
          </motion.div>
          <motion.h1 className="page-title" initial="hidden" animate="visible" variants={fadeUp} custom={0.2}
            style={{ fontSize: 'clamp(2.2rem, 5vw, 4.5rem)', maxWidth: '800px' }}>
            {project.name}
          </motion.h1>
          <motion.p className="page-desc" initial="hidden" animate="visible" variants={fadeUp} custom={0.3}>
            {project.desc}
          </motion.p>

          {/* Stack + links */}
          <motion.div initial="hidden" animate="visible" variants={fadeUp} custom={0.4}
            style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '2rem', flexWrap: 'wrap' }}>
            <div className="project-stack" style={{ margin: 0 }}>
              {project.stack.map(s => <span key={s}>{s}</span>)}
            </div>
            <a href={project.github} className="btn-ghost" target="_blank" rel="noreferrer">
              GitHub →
            </a>
          </motion.div>
        </div>
      </div>

      {/* ── Impact stats ── */}
      <section className="section border-top">
        <div className="section-inner">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={fadeUp}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem' }}
            className="impact-grid"
          >
            {detail.impact.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                whileHover={{ borderColor: 'var(--accent)', y: -3 }}
                style={{
                  padding: '1.8rem',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  textAlign: 'center',
                  cursor: 'default',
                  transition: 'border-color 0.25s',
                }}
              >
                <div className="stat-number" style={{ fontSize: '2rem' }}>{s.value}</div>
                <div className="stat-desc">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Overview ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.8fr', gap: '4rem', alignItems: 'start' }}
            className="detail-2col">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <div className="section-label">Overview</div>
              <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>What is it?</h2>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0.1}>
              {detail.overview.split('\n\n').map((para, i) => (
                <p key={i} style={{ fontSize: '1rem', color: 'var(--text-mid)', lineHeight: 1.85, marginBottom: '1.5rem', fontWeight: 300 }}>
                  {para}
                </p>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Project Structure ── */}
      {detail.modules && (
        <section className="section border-top">
          <div className="section-inner">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              style={{ marginBottom: '3rem' }}>
              <div className="section-label">Project Structure</div>
              <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>Modular architecture.</h2>
            </motion.div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1px', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}
              className="modules-grid">
              {detail.modules.map((m, i) => (
                <motion.div
                  key={m.file}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05, duration: 0.5 }}
                  style={{
                    padding: '1.6rem',
                    background: 'var(--bg-card)',
                    borderRight: '1px solid var(--border)',
                    borderBottom: '1px solid var(--border)',
                    transition: 'background 0.25s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(201,255,87,0.03)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'var(--bg-card)'}
                >
                  <div style={{
                    fontFamily: 'monospace', fontSize: '0.82rem', color: 'var(--accent)',
                    marginBottom: '0.75rem', letterSpacing: '-0.01em', fontWeight: 500,
                  }}>{m.file}</div>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-dim)', lineHeight: 1.65, margin: 0 }}>{m.role}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Architecture ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.8fr', gap: '4rem', alignItems: 'start' }}
            className="detail-2col">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
              <div className="section-label">Architecture</div>
              <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>How it works.</h2>
            </motion.div>
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0.1}>
              {detail.architecture.split('\n\n').map((para, i) => (
                <p key={i} style={{ fontSize: '1rem', color: 'var(--text-mid)', lineHeight: 1.85, marginBottom: '1.5rem', fontWeight: 300 }}>
                  {para}
                </p>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      {detail.features && (
        <section className="section border-top">
          <div className="section-inner">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
              style={{ marginBottom: '3rem' }}>
              <div className="section-label">Capabilities</div>
              <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>What it can do.</h2>
            </motion.div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1.5rem' }}
              className="features-grid">
              {detail.features.map((f, i) => (
                <motion.div
                  key={f.name}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-30px' }}
                  transition={{ delay: i * 0.06, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    padding: '1.6rem',
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: '12px',
                    transition: 'border-color 0.25s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,255,87,0.25)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                >
                  <div style={{ fontSize: '0.92rem', fontWeight: 600, marginBottom: '0.9rem', color: 'var(--text)' }}>{f.name}</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '1rem' }}>
                    {f.syscalls.map(s => (
                      <span key={s} style={{
                        fontSize: '0.67rem', padding: '0.18rem 0.5rem',
                        background: 'rgba(201,255,87,0.06)', border: '1px solid rgba(201,255,87,0.14)',
                        borderRadius: '4px', color: 'var(--accent)', fontFamily: 'monospace',
                        letterSpacing: '-0.01em',
                      }}>{s}</span>
                    ))}
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: 1.65, margin: 0 }}>{f.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Challenges & Solutions ── */}
      <section className="section border-top">
        <div className="section-inner">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            style={{ marginBottom: '3rem' }}>
            <div className="section-label">Deep Dive</div>
            <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>Challenges &amp; solutions.</h2>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }} className="challenges-grid">
            {detail.challenges.map((c, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-30px' }}
                transition={{ delay: i * 0.07, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  padding: '2rem',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '12px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1rem',
                  transition: 'border-color 0.25s',
                }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(201,255,87,0.2)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
              >
                <div style={{
                  fontSize: '0.68rem', fontFamily: 'monospace', letterSpacing: '0.1em',
                  color: 'var(--accent)', textTransform: 'uppercase', opacity: 0.8,
                }}>
                  {String(i + 1).padStart(2, '0')} — Problem
                </div>
                <div style={{ fontSize: '0.95rem', fontWeight: 600, lineHeight: 1.45, color: 'var(--text)' }}>
                  {c.problem}
                </div>
                <div style={{ height: '1px', background: 'var(--border)' }} />
                <p style={{ fontSize: '0.85rem', color: 'var(--text-mid)', lineHeight: 1.8, margin: 0, overflowWrap: 'break-word', wordBreak: 'break-word' }}>
                  {c.solution}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Keybindings ── */}
      {detail.keybindings && (
        <section className="section border-top">
          <div className="section-inner">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.8fr', gap: '4rem', alignItems: 'start' }}
              className="detail-2col">
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
                <div className="section-label">Keybindings</div>
                <h2 className="section-title" style={{ fontSize: 'clamp(1.8rem, 3vw, 2.5rem)' }}>Keyboard shortcuts.</h2>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)', lineHeight: 1.7, marginTop: '0.75rem' }}>
                  All shortcuts are active globally — no modifier prefix required.
                </p>
              </motion.div>
              <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} custom={0.1}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0' }} className="keybindings-list">
                  {detail.keybindings.map((kb, i) => (
                    <motion.div
                      key={kb.key}
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: i * 0.04 }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: '0.9rem',
                        padding: '0.85rem 0.5rem',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <kbd style={{
                        fontFamily: 'monospace', fontSize: '0.75rem',
                        padding: '0.22rem 0.55rem',
                        background: 'rgba(255,255,255,0.04)',
                        border: '1px solid var(--border)',
                        borderBottom: '2px solid rgba(255,255,255,0.1)',
                        borderRadius: '5px', color: 'var(--text)',
                        whiteSpace: 'nowrap', flexShrink: 0,
                        letterSpacing: '0.02em',
                      }}>{kb.key}</kbd>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', lineHeight: 1.45 }}>{kb.action}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      )}

      {/* ── Project Navigation ── */}
      <section className="section border-top">
        <div className="section-inner">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
            {/* Prev */}
            <div>
              {prevProject && (
                <motion.div whileHover={{ x: -4 }} transition={{ duration: 0.25 }}>
                  <Link to={`/projects/${prevProject.id}`} style={{
                    display: 'block', padding: '1.8rem',
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: '14px', transition: 'border-color 0.3s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--text-dim)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                      ← Previous project
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 500 }}>{prevProject.name}</div>
                  </Link>
                </motion.div>
              )}
            </div>
            {/* Next */}
            <div>
              {nextProject && (
                <motion.div whileHover={{ x: 4 }} transition={{ duration: 0.25 }}>
                  <Link to={`/projects/${nextProject.id}`} style={{
                    display: 'block', padding: '1.8rem',
                    background: 'var(--bg-card)', border: '1px solid var(--border)',
                    borderRadius: '14px', textAlign: 'right', transition: 'border-color 0.3s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--text-dim)'}
                    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
                  >
                    <div style={{ fontSize: '0.7rem', textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-dim)', marginBottom: '0.5rem' }}>
                      Next project →
                    </div>
                    <div style={{ fontSize: '1rem', fontWeight: 500 }}>{nextProject.name}</div>
                  </Link>
                </motion.div>
              )}
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            style={{ marginTop: '2.5rem', textAlign: 'center' }}
          >
            <Link to="/projects" className="btn-ghost">← Back to All Projects</Link>
          </motion.div>
        </div>
      </section>

      <style>{`
        @media (max-width: 1024px) {
          .modules-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .features-grid { grid-template-columns: repeat(2, 1fr) !important; }
        }
        @media (max-width: 900px) {
          .detail-2col { grid-template-columns: 1fr !important; gap: 2rem !important; }
          .modules-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .features-grid { grid-template-columns: 1fr !important; }
          .challenges-grid { grid-template-columns: 1fr !important; }
          .keybindings-list { grid-template-columns: 1fr !important; }
          .impact-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .modules-grid { grid-template-columns: 1fr !important; }
          .impact-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </motion.main>
  )
}
