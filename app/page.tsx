'use client';

import { Fragment, useEffect, useMemo, useState, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig, type Variants } from 'framer-motion';
import WorldMap from '../components/WorldMap';
import ReactMarkdown from 'react-markdown';
import { DOMAIN_LABELS, projects, techStack, type Domain, type Project } from './portfolio-data';

// ─── Animation Variants ───────────────────────────────────────────────────────

const listVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};


// ─── Shared Style Helper ──────────────────────────────────────────────────────

const computeContainerStyle = (hovered: boolean, glowOpacity: string) => ({
  position: 'relative' as const,
  background: hovered
    ? 'linear-gradient(#0e1b30, #0e1b30) padding-box, linear-gradient(135deg, rgba(100,255,218,0.25), rgba(129,140,248,0.15)) border-box'
    : 'linear-gradient(#0a1326, #0a1326) padding-box, linear-gradient(135deg, rgba(255,255,255,0.03), rgba(255,255,255,0.03)) border-box',
  border: '1px solid transparent',
  boxShadow: hovered ? `0 12px 40px ${glowOpacity}` : 'none',
  transition: 'background 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease',
});


// ─── Reusable Components ──────────────────────────────────────────────────────

function Reveal({ children, delay = 0, className = '' }: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-72px' }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function HoverBorder({ hovered }: { hovered: boolean }) {
  return (
    <motion.div
      className="absolute inset-0 rounded-xl pointer-events-none"
      animate={{ opacity: hovered ? 1 : 0 }}
      transition={{ duration: 0.25 }}
      style={{
        background: 'linear-gradient(#0d1f35,#0d1f35) padding-box, linear-gradient(135deg,rgba(100,255,218,0.3),rgba(129,140,248,0.15)) border-box',
        border: '1px solid transparent',
      }}
    />
  );
}

function SectionHeader({ whiteText, tealText, subtitle }: {
  whiteText: string;
  tealText: string;
  subtitle?: string;
}) {
  return (
    <Reveal className="mb-10 text-left font-sans">
      <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-100">
        {whiteText}{' '}
        <span className="bg-gradient-to-r from-teal-400 to-cyan-400 bg-clip-text text-transparent">
          {tealText}
        </span>
      </h2>
      {subtitle && (
        <p className="text-xs sm:text-sm mt-2.5 max-w-xl leading-relaxed text-slate-400 font-normal">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}


// ─── Ambient Orbs ─────────────────────────────────────────────────────────────

function AmbientOrbs() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div className="absolute rounded-full" style={{ width: 600, height: 600, top: -120, right: -100, background: 'radial-gradient(circle,rgba(100,255,218,0.06) 0%,transparent 70%)' }} />
      <div className="absolute rounded-full" style={{ width: 500, height: 500, bottom: -100, left: -80,  background: 'radial-gradient(circle,rgba(129,140,248,0.07) 0%,transparent 70%)' }} />
    </div>
  );
}


// ─── AI Chat Orb ──────────────────────────────────────────────────────────────

function AIChatOrb() {
  const [open, setOpen]       = useState(false);
  const [input, setInput]     = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [didDrag, setDidDrag]   = useState(false);
  const [pos, setPos]           = useState({ x: 0, y: 0 });
  const [isExpanded, setIsExpanded] = useState(false);

  const [messages, setMessages] = useState<{ role: 'user' | 'assistant'; content: string }[]>([
    { role: 'assistant', content: "Hi! I'm Jay's portfolio assistant. Ask me about his work, projects or skills!" },
  ]);

  const dragStart      = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef       = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPos({ x: window.innerWidth - 80, y: window.innerHeight - 80 });
    setMounted(true);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
  }, [messages, open]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('.chat-inner')) return;
    setDragging(true);
    setDidDrag(false);
    dragStart.current = { mx: e.clientX, my: e.clientY, ox: pos.x, oy: pos.y };
    e.preventDefault();
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent) => {
      const dx = e.clientX - dragStart.current.mx;
      const dy = e.clientY - dragStart.current.my;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) setDidDrag(true);
      setPos({ x: dragStart.current.ox + dx, y: dragStart.current.oy + dy });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [dragging]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const res  = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, { role: 'user', content: userMsg }].map(m => ({ role: m.role, content: m.content })),
        }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply || 'Sorry, try again.' }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Connection error. Please try again.' }]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  if (!mounted) return null;

    // --- REPLACE YOUR OLD panelLeft AND panelTop WITH THIS: ---
    const winWidth = typeof window !== 'undefined' ? window.innerWidth : 1200;
    const winHeight = typeof window !== 'undefined' ? window.innerHeight : 800;

    const chatWidth = Math.min(isExpanded ? 480 : 340, winWidth - 24);
    const chatHeight = Math.max(160, Math.min(isExpanded ? 640 : 430, winHeight - 100));

    const panelLeft = Math.min(Math.max(pos.x - chatWidth + 20, 12), winWidth - chatWidth - 12);
    const panelTop = Math.max(12, Math.min(pos.y - chatHeight - 50, winHeight - chatHeight - 12));
    // ----------------------------------------------------------

  return (
    <>
      {/* Tooltip bubble */}
      <AnimatePresence>
        {!open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            transition={{ delay: 1.5, duration: 0.4 }}
            className="fixed z-[59] pointer-events-none hidden sm:block"
            style={{ left: pos.x - 240, top: pos.y - 88 }}
          >
            <motion.div
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              className="flex items-center gap-2 px-3 py-2 rounded-xl text-[11px] font-medium whitespace-nowrap"
              style={{ background: 'rgba(10,25,47,0.95)', border: '1px solid rgba(100,255,218,0.2)', color: '#94a3b8', boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }}
            >
              <span style={{ color: '#64ffda' }}>✦</span>
              Questions about my work?
              <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(100,255,218,0.1)', color: '#64ffda' }}>Ask me</span>
            </motion.div>
            <div className="absolute right-6 top-full w-0 h-0" style={{ borderLeft: '5px solid transparent', borderRight: '5px solid transparent', borderTop: '5px solid rgba(100,255,218,0.2)' }} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Orb button */}
      <div
        onMouseDown={handleMouseDown}
        onClick={() => { if (!didDrag) setOpen(o => !o); }}
        className="fixed z-[60] select-none"
        style={{ left: pos.x - 28, top: pos.y - 28, cursor: dragging ? 'grabbing' : 'grab' }}
      >
        <motion.div
          animate={open ? { scale: 1.1 } : { scale: 1 }}
          whileHover={{ scale: 1.08 }}
          className="relative w-14 h-14 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#0f2744,#1a3a5c)', boxShadow: open ? '0 0 0 2px #64ffda,0 0 32px rgba(100,255,218,0.3),0 8px 32px rgba(0,0,0,0.5)' : '0 0 0 1px rgba(100,255,218,0.25),0 0 20px rgba(100,255,218,0.1),0 8px 24px rgba(0,0,0,0.4)' }}
        >
          {!open && (
            <motion.div
              animate={{ scale: [1, 1.7], opacity: [0.5, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
              className="absolute inset-0 rounded-full"
              style={{ border: '1px solid rgba(100,255,218,0.5)' }}
            />
          )}
          <AnimatePresence mode="wait">
            {open
              ? <motion.svg key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }} className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#64ffda" strokeWidth="2" strokeLinecap="round"><path d="M18 6L6 18M6 6l12 12" /></motion.svg>
              : <motion.svg key="chat" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.2 }} className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#64ffda" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></motion.svg>
            }
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Chat panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            className="chat-inner fixed z-[59] flex flex-col rounded-2xl overflow-hidden"
            initial={{ opacity: 0, scale: 0.9, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 12 }}
            transition={{ type: 'spring', duration: 0.4, bounce: 0.2 }}
            style={{ left: panelLeft, top: panelTop, width: chatWidth, height: chatHeight, background: 'linear-gradient(180deg,#071424,#050d1a)', border: '1px solid rgba(100,255,218,0.15)', boxShadow: '0 24px 64px rgba(0,0,0,0.7)' }}
          >
{/* Header */}
            <div className="flex items-center gap-3 px-4 py-3 flex-shrink-0" style={{ borderBottom: '1px solid rgba(100,255,218,0.08)' }}>
              <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(100,255,218,0.1)', border: '1px solid rgba(100,255,218,0.2)' }}>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="#64ffda" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" /><path d="M12 1v4M12 19v4M4.22 4.22l2.83 2.83M16.95 16.95l2.83 2.83M1 12h4M19 12h4M4.22 19.78l2.83-2.83M16.95 7.05l2.83-2.83" />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-bold tracking-wide" style={{ color: '#e2e8f0' }}>Jay's AI Assistant</div>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} className="w-1.5 h-1.5 rounded-full" style={{ background: '#64ffda' }} />
                  <span className="text-[9px] font-mono" style={{ color: '#94a3b8' }}>personal-agent · online</span>
                </div>
              </div>

              {/* --- NEW EXPAND/COMPRESS BUTTON --- */}
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="hidden sm:flex w-6 h-6 rounded items-center justify-center transition-colors flex-shrink-0"
                style={{ color: '#94a3b8' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = '#64ffda'; e.currentTarget.style.background = 'rgba(100,255,218,0.1)'; }}
                onMouseLeave={(e) => { e.currentTarget.style.color = '#94a3b8'; e.currentTarget.style.background = 'transparent'; }}
                aria-label={isExpanded ? "Minimize chat" : "Expand chat"}
              >
                {isExpanded ? (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="4 14 10 14 10 20" /><polyline points="20 10 14 10 14 4" /><line x1="14" y1="10" x2="21" y2="3" /><line x1="3" y1="21" x2="10" y2="14" />
                  </svg>
                ) : (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="15 3 21 3 21 9" /><polyline points="9 21 3 21 3 15" /><line x1="21" y1="3" x2="14" y2="10" /><line x1="3" y1="21" x2="10" y2="14" />
                  </svg>
                )}
              </button>
              {/* ---------------------------------- */}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3" style={{ scrollbarWidth: 'none' }}>
              {messages.map((msg, i) => (
                <motion.div key={i} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] text-[11px] leading-relaxed px-3 py-2 rounded-xl"
                    style={msg.role === 'user'
                      ? { background: 'rgba(100,255,218,0.12)', color: '#e2e8f0', borderRadius: '12px 12px 3px 12px', border: '1px solid rgba(100,255,218,0.15)' }
                      : { background: 'rgba(255,255,255,0.04)', color: '#94a3b8', borderRadius: '12px 12px 12px 3px', border: '1px solid rgba(255,255,255,0.06)' }}
                  >
                    {/* THE FIX IS HERE */}
                    {msg.role === 'user' ? (
                      msg.content
                    ) : (
                      <div className="space-y-2 flex flex-col">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
                  <div className="px-3 py-2.5 rounded-xl flex gap-1.5" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    {[0, 1, 2].map(i => (
                      <motion.span key={i} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} className="w-1.5 h-1.5 rounded-full block" style={{ background: '#64ffda' }} />
                    ))}
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="flex-shrink-0 px-3 pb-3">
              <div className="flex gap-2 items-center px-3 py-2 rounded-xl focus-within:ring-1 focus-within:ring-teal-300/60" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(100,255,218,0.12)' }}>
                <input
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && sendMessage()}
                  placeholder="Ask about Jay..."
                  className="flex-1 bg-transparent text-[11px] outline-none font-mono placeholder:opacity-30"
                  style={{ color: '#e2e8f0' }}
                />
                <motion.button
                  whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 disabled:opacity-30"
                  style={{ background: input.trim() ? 'rgba(100,255,218,0.15)' : 'transparent' }}
                >
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="#64ffda" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
                  </svg>
                </motion.button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}


// ─── Experience Card ──────────────────────────────────────────────────────────

function ExpCard({ period, title, company, bullets, tags }: {
  period: string;
  title: string;
  company: string;
  bullets: string[];
  tags: string[];
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group relative flex flex-col gap-3 p-4 sm:p-5 rounded-xl cursor-default"
      variants={itemVariants}
      style={computeContainerStyle(hovered, 'rgba(100,255,218,0.04)')}
    >
      <HoverBorder hovered={hovered} />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: hovered ? 'rgba(100,255,218,0.1)' : 'rgba(100,255,218,0.05)',
              border: '1px solid rgba(100,255,218,0.15)',
              transition: 'all 0.3s'
            }}
          >
            <svg
              className="w-5 h-5"
              style={{
                color: hovered ? '#64ffda' : 'rgba(100,255,218,0.8)',
                transition: 'color 0.2s'
              }}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
            </svg>
          </div>

          <div className="pt-0.5">
            <h3
              className="font-bold text-[15px]"
              style={{
                color: hovered ? '#64ffda' : '#e2e8f0',
                transition: 'color 0.2s'
              }}
            >
              {title}
            </h3>

            <div className="text-[13px] mt-0.5" style={{ color: '#94a3b8' }}>
              {company}
            </div>
          </div>
        </div>

        <div
          className="text-[10px] font-bold tracking-widest uppercase font-mono sm:text-right mt-1 sm:mt-0 pt-1"
          style={{ color: '#94a3b8' }}
        >
          {period}
        </div>
      </div>

      <ul className="relative z-10 mt-1 space-y-2">
        {bullets.slice(0, 3).map((bullet, i) => (
          <li key={i} className="flex items-start gap-2 text-sm leading-relaxed text-slate-300">
            <span aria-hidden="true" className="mt-2 w-1 h-1 rounded-full flex-shrink-0 bg-teal-300" />
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
      {bullets.length > 3 && <details className="relative z-10 mt-3 text-sm text-slate-300">
        <summary className="cursor-pointer text-teal-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300">More experience details</summary>
        <ul className="mt-3 list-disc pl-5 space-y-2 leading-relaxed">
          {bullets.slice(3).map((bullet, i) => <li key={i}>{bullet}</li>)}
        </ul>
      </details>}

      {/* Tags */}
      <div className="relative z-10 flex flex-wrap gap-1.5 mt-2">
        {tags.map(t => (
          <span
            key={t}
            className="text-[10px] px-2.5 py-0.5 rounded-full font-medium tracking-wide"
            style={{
              background: hovered ? 'rgba(100,255,218,0.1)' : 'rgba(100,255,218,0.05)',
              color: '#64ffda',
              border: '1px solid rgba(100,255,218,0.15)',
              transition: 'background 0.2s'
            }}
          >
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  );
}


// ─── Project Card ─────────────────────────────────────────────────────────────

const projectCardVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: (i % 2) * 0.08 },
  }),
};

/** Gives the phrase "Agentic AI" an accent so it stands out in summaries. */
function Emphasize({ text, phrase = 'Agentic AI' }: { text: string; phrase?: string }) {
  const parts = text.split(phrase);
  return (
    <>
      {parts.map((part, i) => (
        <Fragment key={i}>
          {i > 0 && <strong className="font-semibold text-teal-300">{phrase}</strong>}
          {part}
        </Fragment>
      ))}
    </>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const active = hovered || focused;
  const { title, icon, date, summary, result, context, tags, highlightTags = [], details, repo, repoLabel, repoNote } = project;

  return (
    <motion.article
      custom={index}
      variants={projectCardVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-40px' }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      className="relative p-5 rounded-xl flex flex-col h-full"
      style={computeContainerStyle(active, 'rgba(100,255,218,0.04)')}
    >
      <HoverBorder hovered={active} />
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-xs text-teal-300">{icon}</span>
          <span className="text-xs text-slate-400">{date}</span>
        </div>
        <h3 className="mt-3 text-base font-bold" style={{ color: active ? '#64ffda' : '#e2e8f0', transition: 'color 0.2s' }}>{title}</h3>
        <p className="mt-3 text-sm leading-relaxed text-slate-300"><Emphasize text={summary} /></p>
        <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-slate-100">
          <span aria-hidden="true" className="mt-2 w-1 h-1 rounded-full flex-shrink-0 bg-teal-300" />
          <span>{result}</span>
        </p>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">{context}</p>

        <details className="mt-4 text-sm text-slate-300">
          <summary className="cursor-pointer text-teal-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-300">Technical details</summary>
          <ul className="mt-3 space-y-2 leading-relaxed">
            {details.map(d => (
              <li key={d} className="flex items-start gap-2">
                <span aria-hidden="true" className="mt-2 w-1 h-1 rounded-full flex-shrink-0 bg-teal-300" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </details>

        <div className="mt-auto pt-4">
          <div className="flex flex-wrap gap-1.5">
            {tags.map(tag => {
              const highlighted = highlightTags.includes(tag);
              return (
                <span
                  key={tag}
                  className={`text-xs px-2 py-1 rounded-full border ${highlighted
                    ? 'bg-teal-400/15 border-teal-300/60 text-teal-200 font-semibold'
                    : 'bg-teal-400/5 border-teal-400/15 text-teal-200'}`}
                >
                  {tag}
                </span>
              );
            })}
          </div>
          {repo ? (
            <a href={repo} target="_blank" rel="noopener noreferrer" className="mt-4 inline-block text-sm text-teal-300 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-teal-300">
              {repoLabel ?? 'View source'} <span aria-hidden="true">↗</span><span className="sr-only"> for {title} (opens in a new tab)</span>
            </a>
          ) : repoNote ? (
            <p className="mt-4 text-xs text-slate-400">{repoNote}</p>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}


// ─── Projects Section (filters + view more) ───────────────────────────────────

type ProjectFilter = 'featured' | Domain;

const PROJECT_FILTERS: { id: ProjectFilter; label: string }[] = [
  { id: 'featured', label: 'Featured' },
  { id: 'backend',  label: DOMAIN_LABELS.backend },
  { id: 'ai',       label: DOMAIN_LABELS.ai },
  { id: 'devtools', label: DOMAIN_LABELS.devtools },
];

const DOMAIN_DEFAULT_COUNT = 4;

/** Newest first. Equal dates keep their original order. */
function sortNewestFirst(list: Project[]) {
  return list
    .map((project, order) => ({ project, order }))
    .sort((a, b) => b.project.sortKey.localeCompare(a.project.sortKey) || a.order - b.order)
    .map(x => x.project);
}

function ProjectsSection() {
  const [filter, setFilter] = useState<ProjectFilter>('featured');
  const [expanded, setExpanded] = useState(false);
  const filterBarRef = useRef<HTMLDivElement>(null);

  const all = useMemo(() => sortNewestFirst(projects), []);
  const featured = useMemo(() => all.filter(p => p.featured), [all]);

  // Featured view: the featured projects first, then the rest, each newest first.
  // Domain views: every matching project, newest first.
  const list = useMemo(
    () => (filter === 'featured'
      ? [...featured, ...all.filter(p => !p.featured)]
      : all.filter(p => p.domains.includes(filter))),
    [all, featured, filter],
  );

  const defaultCount = Math.min(list.length, filter === 'featured' ? featured.length : DOMAIN_DEFAULT_COUNT);
  const hiddenCount = list.length - defaultCount;
  const visible = expanded ? list : list.slice(0, defaultCount);

  const countFor = (f: ProjectFilter) => (f === 'featured' ? featured.length : all.filter(p => p.domains.includes(f)).length);

  const selectFilter = (next: ProjectFilter) => {
    if (next === filter) return;
    setFilter(next);
    setExpanded(false); // each view starts collapsed
  };

  const collapse = () => {
    setExpanded(false);
    const bar = filterBarRef.current;
    if (bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });
  };

  const activeLabel = PROJECT_FILTERS.find(f => f.id === filter)?.label ?? '';

  return (
    <>
      <div ref={filterBarRef} className="scroll-mt-24 mb-6 flex flex-wrap gap-2" role="group" aria-label="Filter projects by domain">
        {PROJECT_FILTERS.map(({ id, label }) => {
          const isActive = filter === id;
          return (
            <motion.button
              key={id}
              type="button"
              aria-pressed={isActive}
              onClick={() => selectFilter(id)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="px-3.5 py-1.5 rounded-full font-mono text-[11px] font-bold tracking-wide border cursor-pointer"
              style={{
                borderColor: isActive ? 'rgba(100,255,218,0.5)' : 'rgba(148,163,184,0.25)',
                background: isActive ? 'rgba(100,255,218,0.1)' : 'transparent',
                color: isActive ? '#64ffda' : '#94a3b8',
                transition: 'color 0.2s, background 0.2s, border-color 0.2s',
              }}
            >
              {label} <span style={{ opacity: 0.7 }}>{countFor(id)}</span>
            </motion.button>
          );
        })}
      </div>

      <p className="sr-only" role="status" aria-live="polite">
        Showing {visible.length} of {list.length} projects in {activeLabel}
      </p>

      <div id="project-list" key={filter} className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {visible.map((project, i) => (
          <ProjectCard key={`${filter}-${project.id}`} project={project} index={i} />
        ))}
      </div>

      {hiddenCount > 0 && (
        <div className="mt-6 flex justify-center">
          <motion.button
            type="button"
            aria-expanded={expanded}
            aria-controls="project-list"
            onClick={() => (expanded ? collapse() : setExpanded(true))}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl font-mono text-[11px] font-bold tracking-wide cursor-pointer"
            style={{ border: '1px solid rgba(100,255,218,0.25)', background: 'rgba(100,255,218,0.07)', color: '#64ffda' }}
          >
            {expanded ? 'Show fewer projects' : `View more projects (${hiddenCount})`}
            <svg className="w-3 h-3" style={{ transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </motion.button>
        </div>
      )}
    </>
  );
}


// ─── Education Card ───────────────────────────────────────────────────────────

function EducationCard({ degree, school, period, gpa, highlights }: {
  degree: string;
  school: string;
  period: string;
  gpa?: string;
  highlights: string[];
}) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="relative p-4 rounded-xl cursor-default"
      variants={itemVariants}
      style={computeContainerStyle(hovered, 'rgba(100,255,218,0.05)')}
    >
      <HoverBorder hovered={hovered} />

      {/* Header */}
      <div className="flex items-start justify-between gap-4 flex-wrap relative z-10">
        <div className="flex items-start gap-3.5">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5"
            style={{ background: hovered ? 'rgba(100,255,218,0.1)' : 'rgba(100,255,218,0.05)', border: '1px solid rgba(100,255,218,0.15)', transition: 'all 0.3s' }}
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="#64ffda" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
          </div>
          <div>
            <h3 className="font-bold text-[14px] sm:text-[15px]" style={{ color: hovered ? '#64ffda' : '#e2e8f0', transition: 'color 0.2s' }}>
              {degree}
            </h3>
            <div className="text-[13px] mt-0.5" style={{ color: '#94a3b8' }}>{school}</div>
          </div>
        </div>
        <div className="sm:text-right mt-1 sm:mt-0">
          <div className="text-[10px] font-mono font-bold tracking-widest uppercase" style={{ color: '#94a3b8' }}>{period}</div>
          {gpa && (
            <div className="text-[10px] mt-1.5 px-2 py-0.5 rounded-full inline-block font-mono" style={{ background: 'rgba(100,255,218,0.08)', color: '#64ffda', border: '1px solid rgba(100,255,218,0.15)' }}>
              GPA {gpa}
            </div>
          )}
        </div>
      </div>

      {/* Highlights */}
      <ul className={highlights.length ? "mt-3 space-y-1.5 relative z-10" : "hidden"}>
        {highlights.map((h, i) => (
          <li key={i} className="flex items-start gap-2.5 text-[12px] sm:text-[13px] leading-relaxed" style={{ color: '#94a3b8' }}>
            <span className="mt-2 w-1 h-1 rounded-full flex-shrink-0" style={{ background: '#64ffda' }} />
            {h}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}


// ─── Tech Stack ───────────────────────────────────────────────────────────────

function TechBadge({ name, category }: { name: string; category: string }) {
  const [isHovered, setIsHovered] = useState(false);

  const colors: Record<string, { color: string; border: string; bg: string }> = {
    'Programming Languages':  { color: '#ffd166', border: 'rgba(255,209,102,0.5)', bg: 'rgba(255,209,102,0.1)' },
    'Backend & Systems':      { color: '#4ade80', border: 'rgba(74,222,128,0.5)',  bg: 'rgba(74,222,128,0.1)'  },
    'Cloud & DevOps':         { color: '#38bdf8', border: 'rgba(56,189,248,0.5)',  bg: 'rgba(56,189,248,0.1)'  },
    'Databases & Data Stores':{ color: '#a855f7', border: 'rgba(168,85,247,0.5)', bg: 'rgba(168,85,247,0.1)' },
    'ML & AI':                { color: '#818cf8', border: 'rgba(129,140,248,0.5)', bg: 'rgba(129,140,248,0.1)' },
    'Frameworks & UI':        { color: '#f43f5e', border: 'rgba(244,63,94,0.5)',   bg: 'rgba(244,63,94,0.1)'   },
    'Software Engineering':   { color: '#fb923c', border: 'rgba(251,146,60,0.5)',  bg: 'rgba(251,146,60,0.1)'  },
    'Testing & Reliability':  { color: '#f472b6', border: 'rgba(244,114,182,0.5)', bg: 'rgba(244,114,182,0.1)' },
  };

  const { color, border, bg } = colors[category] ?? { color: '#64ffda', border: 'rgba(100,255,218,0.45)', bg: 'rgba(100,255,218,0.08)' };

  return (
    <motion.span
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="text-[11px] px-3 py-1 rounded-full font-medium tracking-wide border transition-all duration-200 font-sans cursor-default"
      style={{
        background:   isHovered ? bg                          : '#131e31',
        color:        isHovered ? color                       : '#94a3b8',
        borderColor:  isHovered ? border                      : 'rgba(255,255,255,0.05)',
        boxShadow:    isHovered ? `0 0 14px ${border}`        : 'none',
      }}
    >
      {name}
    </motion.span>
  );
}

function TechCard({ category, icon, items }: { category: string; icon: string; items: { name: string }[] }) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      variants={itemVariants}
      className="p-5 rounded-2xl cursor-default text-left"
      style={computeContainerStyle(hovered, 'rgba(100,255,218,0.03)')}
    >
      <div className="flex items-center gap-3 mb-4 relative z-10">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm bg-slate-900/60 border border-slate-800 text-teal-400 font-mono">{icon}</div>
        <span className="text-[13px] font-bold text-slate-200 tracking-wide font-sans">{category}</span>
      </div>
      <div className="flex flex-wrap gap-2 relative z-10">
        {items.map(item => <TechBadge key={item.name} name={item.name} category={category} />)}
      </div>
    </motion.div>
  );
}

// ─── Award / Cert Card ────────────────────────────────────────────────────────

function AwardCard({ year, title, org, href, desc }: {
  year: string;
  title: string;
  org: string;
  href?: string;
  desc: string;
}) {
  const [hovered, setHovered] = useState(false);
  const Wrapper = href ? motion.a : motion.div;

  return (
    <Wrapper
      {...(href ? { href, target: '_blank', rel: 'noopener noreferrer' } : {})}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group relative flex flex-col gap-2 p-4 rounded-xl no-underline cursor-pointer"
      variants={itemVariants}
      style={computeContainerStyle(hovered, 'rgba(100,255,218,0.04)')}
    >
      <HoverBorder hovered={hovered} />

      {/* Header */}
      <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: hovered ? 'rgba(100,255,218,0.1)' : 'rgba(100,255,218,0.05)', border: '1px solid rgba(100,255,218,0.15)', transition: 'all 0.3s' }}
          >
            <svg className="w-[18px] h-[18px]" style={{ color: hovered ? '#64ffda' : 'rgba(100,255,218,0.8)', transition: 'color 0.2s' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          </div>
          <div className="pt-0.5">
            <h3 className="font-bold text-[14px] flex items-center gap-1.5 flex-wrap" style={{ color: hovered ? '#64ffda' : '#e2e8f0', transition: 'color 0.2s' }}>
              {title}
              {href && (
                <motion.span
                  aria-hidden="true"
                  animate={hovered ? { opacity: 1, x: 0, y: 0 } : { opacity: 0, x: -4, y: 4 }}
                  transition={{ duration: 0.18 }}
                  style={{ color: '#64ffda' }}
                >↗</motion.span>
              )}
              {href && <span className="sr-only"> (opens in a new tab)</span>}
            </h3>
            <div className="text-[12px] mt-0.5" style={{ color: '#94a3b8' }}>{org}</div>
          </div>
        </div>
        <div className="text-[10px] font-bold tracking-widest uppercase font-mono sm:text-right sm:pt-1" style={{ color: '#94a3b8' }}>
          {year}
        </div>
      </div>

      <p className="relative z-10 text-[12.5px] leading-relaxed pl-[50px]" style={{ color: '#94a3b8' }}>
        {desc}
      </p>
    </Wrapper>
  );
}


// ─── Sidebar Social Links ─────────────────────────────────────────────────────
const EMAIL_ADDRESS = 'jayadmit456@gmail.com';
const socialLinks: { label: string; href: string; display?: string; icon: JSX.Element }[] = [
  {
    label: 'GitHub',
    href: 'https://github.com/Jaypath456',
    icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" /></svg>,
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/jaypathare3/',
    icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>,
  },
  {
    label: 'Email',
    href: `mailto:${EMAIL_ADDRESS}`,
    display: EMAIL_ADDRESS,
    icon: <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></svg>,
  },
];
function CopyableRow({ icon, iconColor, value, displayValue, href }: {
  icon: string;
  iconColor: string;
  value: string;
  displayValue?: string;
  href?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(value);
      ok = true;
    } catch {
      // Clipboard API can be blocked (insecure origin or permissions). Fall back to a hidden textarea.
      try {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand('copy');
        document.body.removeChild(ta);
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    }
  };

  const label = displayValue ?? value;

  return (
    <div className="p-3 rounded-xl bg-[#0a1326] border border-slate-800/80 flex items-start gap-3 shadow-lg">
      <span className="text-sm flex-shrink-0 mt-0.5" style={{ color: iconColor }}>{icon}</span>
      {href ? (
        <a href={href} className="text-slate-200 flex-1 min-w-0 text-left leading-relaxed break-all hover:text-teal-300 transition-colors">{label}</a>
      ) : (
        <span className="text-slate-200 flex-1 min-w-0 text-left leading-relaxed">{label}</span>
      )}
      <motion.button
        type="button"
        onClick={handleCopy}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        aria-label={`Copy ${label}`}
        className="flex-shrink-0 w-6 h-6 rounded-md flex items-center justify-center mt-0.5"
        style={{
          background: copied ? 'rgba(100,255,218,0.15)' : 'rgba(255,255,255,0.04)',
          border: `1px solid ${copied ? 'rgba(100,255,218,0.4)' : 'rgba(255,255,255,0.08)'}`,
          transition: 'background 0.2s, border-color 0.2s',
        }}
      >
        <AnimatePresence mode="wait">
          {copied ? (
            <motion.svg key="check" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.15 }}
              className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#64ffda" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </motion.svg>
          ) : (
            <motion.svg key="copy" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.15 }}
              className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </motion.svg>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
function ContactStrip() {
  return (
    <div className="pt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="text-[10px] font-bold uppercase tracking-widest mb-3 text-slate-400">Connect</div>
      <div className="flex items-center gap-5 flex-wrap">
        {socialLinks.map(({ label, href, display, icon }) => {
          const external = href.startsWith('http');
          return (
            <motion.a
              key={label}
              href={href}
              {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              aria-label={external ? `${label} (opens in a new tab)` : label}
              whileHover={{ y: -3, color: '#64ffda' }}
              transition={{ duration: 0.2 }}
              className="group relative"
              style={{ color: '#94a3b8', display: 'flex', alignItems: 'center' }}
            >
              {icon}
              <span
                aria-hidden="true"
                className="absolute -top-8 left-0 px-2.5 py-1 rounded-md text-[9px] font-mono opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 pointer-events-none whitespace-nowrap z-50"
                style={{ background: '#0a1326', border: '1px solid rgba(100,255,218,0.2)', color: '#64ffda', boxShadow: '0 4px 12px rgba(0,0,0,0.5)' }}
              >
                {display ?? href.replace('https://', '')}
              </span>
            </motion.a>
          );
        })}
      </div>
    </div>
  );
}

/** Small fixed shortcut. It only appears while the full resume card is scrolled out of view. */
function ResumeShortcut({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.a
          href="/resume.pdf"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Open resume.pdf in a new tab"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.2 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          className="fixed top-3 right-3 z-50 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg font-mono text-[11px] font-bold tracking-wide no-underline cursor-pointer"
          style={{ border: '1px solid rgba(100,255,218,0.35)', background: 'rgba(7,20,36,0.92)', color: '#64ffda', backdropFilter: 'blur(6px)', boxShadow: '0 6px 20px rgba(0,0,0,0.45)' }}
        >
          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
          </svg>
          resume.pdf
        </motion.a>
      )}
    </AnimatePresence>
  );
}


// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [mousePos, setMousePos]       = useState({ x: 0, y: 0 });
  const loaded = true;
  const [activeSection, setActiveSection] = useState('about');
  const [resumeInView, setResumeInView]   = useState(true);
  const resumeBtnRef = useRef<HTMLAnchorElement>(null);
  const [shortcutReady, setShortcutReady] = useState(false);

  const navItems = ['about', 'experience', 'projects', 'education', 'stack', 'awards', 'contact'];
  const desktopNavLabels: Record<string, string> = {
    about: 'About Me', experience: 'experience', projects: 'projects', education: 'education',
    stack: 'Technical Competencies', awards: 'Certificates & Awards', contact: 'Get In Touch',
  };
  const mobileNavLabels: Record<string, string> = {
    about: 'about', experience: 'experience', projects: 'projects', education: 'education',
    stack: 'skills', awards: 'awards', contact: 'contact',
  };

  const sidebarVariants = { hidden: {}, visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } } };
  const sidebarItem     = { hidden: { opacity: 0, x: -20 }, visible: { opacity: 1, x: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } } };

  useEffect(() => {
    const onMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const obs = new IntersectionObserver(
      entries => { entries.forEach(e => { if (e.isIntersecting) setActiveSection(e.target.id); }); },
      { rootMargin: '-30% 0px -60% 0px' },
    );
    const raf = requestAnimationFrame(() => {
      navItems.forEach(id => { const el = document.getElementById(id); if (el) obs.observe(el); });
    });
    return () => { obs.disconnect(); cancelAnimationFrame(raf); };
  }, [loaded]);

  // The floating shortcut shows only when the main resume button is clipped or outside the visible area.
  // It waits for the sidebar entrance animation so a sliding button is not mistaken for a clipped one.
  useEffect(() => {
    const t = setTimeout(() => setShortcutReady(true), 1600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const el = resumeBtnRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(([entry]) => setResumeInView(entry.intersectionRatio >= 0.98), { threshold: [0, 0.5, 0.98, 1] });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {loaded && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }}
            className="relative min-h-screen antialiased"
            style={{ background: '#050d1a', color: '#94a3b8' }}
          >
            <style>{`*{-webkit-font-smoothing:antialiased}::-webkit-scrollbar{display:none}html{scroll-behavior:smooth}.no-underline{text-decoration:none}`}</style>

            <AmbientOrbs />

            {/* Mouse glow */}
            <div className="pointer-events-none fixed inset-0 z-0 hidden md:block" style={{ background: `radial-gradient(600px circle at ${mousePos.x}px ${mousePos.y}px,rgba(100,255,218,0.03) 0%,transparent 70%)` }} />

            {/* Dot grid */}
            <div className="pointer-events-none fixed inset-0 z-0" style={{ backgroundImage: 'radial-gradient(circle,rgba(148,163,184,0.05) 1px,transparent 1px)', backgroundSize: '32px 32px' }} />

            <ResumeShortcut visible={shortcutReady && !resumeInView} />

            <div className="container mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-10 xl:px-12 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 xl:gap-14">


                {/* ══ SIDEBAR ══════════════════════════════════════════════════ */}
                <motion.aside
                  variants={sidebarVariants} initial="hidden" animate="visible"
                  className="sidebar-compact lg:col-span-5 lg:sticky lg:top-0 lg:max-h-screen lg:max-h-[100dvh] lg:overflow-y-auto flex flex-col py-8 sm:py-10 lg:py-14 lg:pl-3 lg:pr-6 gap-6"
                  style={{ scrollbarWidth: 'none' }}
                >
                  {/* Profile */}
                  <motion.div variants={sidebarItem} className="flex flex-col sm:flex-row sm:items-center gap-6 mb-2">
                    <div className="relative flex-shrink-0 w-max">
                      <div className="absolute -inset-[3px] rounded-full" style={{ background: 'linear-gradient(135deg, rgba(100,255,218,0.5), rgba(129,140,248,0.3))', filter: 'blur(5px)' }} />
                      <div className="relative w-32 h-[188px] rounded-full overflow-hidden border-[3px] flex-shrink-0" style={{ borderColor: 'rgba(100,255,218,0.3)' }}>
                        <img src="/jay.png" alt="Jay Niketan Pathare" className="w-full h-full object-cover" style={{ objectPosition: '38% 15%', transform: 'scale(0.92)', transformOrigin: '50% 100%' }} />
                      </div>
                    </div>
                    <div>
                      <div className="font-mono text-[10px] tracking-widest mb-2" style={{ color: 'rgba(100,255,218,0.5)' }}>// software engineer</div>
                      <h1 className="text-2xl sm:text-3xl xl:text-[2.2rem] font-extrabold tracking-tight leading-tight" style={{ color: '#e2e8f0', letterSpacing: '-0.02em' }}>
                        Jay Niketan <span style={{ color: '#64ffda', textShadow: '0 0 40px rgba(100,255,218,0.25)' }}>Pathare</span>
                      </h1>
                      <div className="mt-3 flex items-center gap-2.5">
                        <motion.span animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: '#64ffda', boxShadow: '0 0 8px rgba(100,255,218,0.6)' }} />
                        <span className="text-[12px] font-semibold tracking-wide" style={{ color: '#94a3b8' }}>Software engineering · Backend &amp; applied AI</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Metrics */}
                  <motion.div variants={sidebarItem} className="grid grid-cols-3 gap-2.5">
                    {[{ n: '3.85', label: 'GPA / 4.0' }, { n: '1+', label: 'yrs exp.' }, { n: "Dec '26", label: 'Graduation' }].map(({ n, label }) => (
                      <div key={label} className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                        <div className="text-[17px] font-extrabold" style={{ color: '#e2e8f0' }}>{n}</div>
                        <div className="text-[9px] uppercase tracking-widest font-bold mt-0.5" style={{ color: '#94a3b8' }}>{label}</div>
                      </div>
                    ))}
                  </motion.div>

                  {/* Resume widget (after the tiles and before the section navigation) */}
                  <motion.div variants={sidebarItem}>
                    <div className="w-full relative overflow-hidden rounded-xl p-4" style={{ background: 'linear-gradient(135deg,rgba(15,39,68,0.9),rgba(7,20,36,0.95))', border: '1px solid rgba(100,255,218,0.1)' }}>
                      <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: 'linear-gradient(90deg,transparent,rgba(100,255,218,0.3),transparent)' }} />
                      <div className="flex justify-between items-center gap-4">
                        <div className="space-y-1.5 font-mono text-xs flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span style={{ color: '#64ffda', fontWeight: 700 }}>$</span>
                            <span style={{ color: '#e2e8f0' }}>resume.pdf</span>
                            <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.8, repeatType: 'reverse' }} className="inline-block w-[5px] h-3.5 ml-0.5 rounded-sm" style={{ background: '#64ffda' }} />
                          </div>
                          <div className="text-[11px]" style={{ color: '#94a3b8' }}>Experience, projects and technical skills.</div>
                        </div>
                        <div className="w-20 h-20 rounded-xl overflow-hidden border border-teal-500/20 shadow-lg relative z-10 bg-slate-900 flex-shrink-0 flex items-center justify-center" style={{ boxShadow: '0 0 12px rgba(100,255,218,0.1)' }}>
                          <img src="/cat-glasses.png" alt="Hacker Cat" className="w-full h-full object-cover brightness-90 contrast-110" onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        </div>
                      </div>
                      <div className="mt-3.5 flex items-center justify-between gap-2 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <motion.a ref={resumeBtnRef} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} href="/resume.pdf" target="_blank" rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg font-mono text-[11px] font-bold tracking-wide no-underline cursor-pointer"
                          style={{ border: '1px solid rgba(100,255,218,0.25)', background: 'rgba(100,255,218,0.07)', color: '#64ffda' }}>
                          <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                          </svg>
                          VIEW RESUME
                        </motion.a>
                        {/* <span className="text-[10px] font-mono italic" style={{ color: '#94a3b8' }}>(not a virus, promise)</span> */}
                      </div>
                    </div>
                  </motion.div>

                  {/* Desktop nav */}
                  <motion.nav variants={sidebarItem} aria-label="Sections" className="hidden lg:block space-y-0.5">
                    {navItems.map(item => {
                      const isActive = activeSection === item;
                      return (
                        <a
                          key={item}
                          href={`#${item}`}
                          aria-current={isActive ? 'true' : undefined}
                          className="group flex items-center gap-4 py-1.5 text-[11px] font-bold uppercase tracking-widest"
                          style={{ color: isActive ? '#e2e8f0' : '#94a3b8', transition: 'color 0.2s', textDecoration: 'none' }}
                        >
                          <motion.span animate={{ width: isActive ? 48 : 24 }} transition={{ duration: 0.3 }} className="h-[1px] block flex-shrink-0" style={{ background: isActive ? '#64ffda' : '#475569' }} />
                          <span style={{ transition: 'color 0.2s' }} className={isActive ? '' : 'group-hover:text-slate-100'}>
                            {desktopNavLabels[item]}
                          </span>
                          {isActive && (
                            <motion.span
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              exit={{ opacity: 0 }}
                              className="ml-auto w-1.5 h-1.5 rounded-full"
                              style={{ background: '#64ffda' }}
                            />
                          )}
                        </a>
                      );
                    })}
                  </motion.nav>

                  {/* Mobile nav */}
                  <motion.nav variants={sidebarItem} aria-label="Sections" className="flex lg:hidden gap-2 flex-wrap">
                    {navItems.map(item => {
                      const isActive = activeSection === item;
                      return (
                        <a key={item} href={`#${item}`} aria-current={isActive ? 'true' : undefined} className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border"
                          style={{ borderColor: isActive ? '#64ffda' : 'rgba(148,163,184,0.35)', color: isActive ? '#64ffda' : '#94a3b8', background: isActive ? 'rgba(100,255,218,0.05)' : 'transparent', textDecoration: 'none' }}>
                          {mobileNavLabels[item]}
                        </a>
                      );
                    })}
                  </motion.nav>

                  <motion.div variants={sidebarItem}><ContactStrip /></motion.div>
                </motion.aside>


                {/* ══ MAIN CONTENT ═════════════════════════════════════════════ */}
                <main className="lg:col-span-7 py-8 sm:py-12 lg:py-20 space-y-16 sm:space-y-20 lg:border-l lg:pl-10 xl:pl-14" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>

                  {/* About */}
                  <section id="about" className="scroll-mt-24">
                    <SectionHeader whiteText="About" tealText="Me" subtitle="I build backend systems, developer tools and AI agents" />
                    <motion.div className="space-y-5 text-[14px] sm:text-[15px] leading-relaxed" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={listVariants} style={{ color: '#94a3b8' }}>
                      <motion.p variants={itemVariants}>
                        I'm a software engineer focused on backend systems and applied AI. I build APIs, data pipelines and agent workflows. I like services that keep working when requests repeat, data arrives incomplete or a job gets interrupted. I test them against those cases on purpose.
                      </motion.p>
                      <motion.p variants={itemVariants}>
                        My strongest experience so far is at Thesis Mumbai Tech, where I led a team of four on healthcare software covering 10,000+ patient records. At HeinOnline I built a metadata pipeline that cut manual entry by about 90%.
                      </motion.p>
                      <motion.p variants={itemVariants}>
                        Outside work I study chess and tinker with Linux. I enjoy finding the one detail that explains why something doesn't work.
                      </motion.p>
                      <motion.div variants={itemVariants}>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] font-mono" style={{ background: 'rgba(100,255,218,0.06)', border: '1px solid rgba(100,255,218,0.15)', color: '#64ffda' }}>
                          📍 Buffalo, NY · Open to relocation
                        </div>
                      </motion.div>
                    </motion.div>
                  </section>

                  {/* Experience */}
                  <section id="experience" className="scroll-mt-24">
                    <SectionHeader whiteText="Professional" tealText="Experience" subtitle="Healthcare software, data pipelines and cloud services" />
                    <motion.div className="space-y-2" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={listVariants}>
                      <ExpCard
                        period="Jan 2026 – Apr 2026" title="Software Engineer Practicum" company="HeinOnline (University at Buffalo)"
                        bullets={[
                          "Built an API, web scraping and OCR/LLM pipeline that extracts metadata from 28,000+ law journal pages.",
                          "Merged all three sources with fuzzy matching, cutting manual entry by about 90% and reaching about 91% extraction accuracy over five rounds of testing.",
                          "Ran journals in parallel through a shared worker queue, cutting processing time by over 80% and flagging uncertain fields for human review.",
                          "Matched author names to HeinOnline's 500+ authors in PostgreSQL even when spelled differently."
                        ]}
                        tags={['Python', 'Tesseract-OCR', 'Qwen', 'CrossRef API', 'Fuzzy Matching', 'Docker', 'PostgreSQL', 'Team of 5']}
                      />
                      <ExpCard
                        period="Aug 2024 – Aug 2025" title="Software Engineer" company="Thesis Mumbai Tech"
                        bullets={[
                          "Led a team of four, turning client requirements into prototypes and implementation tasks.",
                          "Delivered Patient Management and Consent modules for 10k+ records and streamed baby-warmer readings through WebSockets and Redis into PostgreSQL for live monitoring about every 2 seconds.",
                          "Added WebRTC calls so remote doctors could review results with patients and nurses, plus PDF reports and a color-blindness test with 95%+ accuracy.",
                          "Packaged 3+ production projects with Docker Compose so local, staging and deployment environments used the same setup.",
                          "Built a heartbeat dashboard that checks 4 production sites every 5 minutes.",
                          "Interviewed about 20 student candidates and ran weekly coding sessions for new hires over their first 3 weeks."
                        ]}
                        tags={['Python', 'Django', 'PostgreSQL', 'Redis', 'Docker', 'ReactJS', 'WebRTC', 'WebSockets', 'IoT', 'Agile / Scrum']}
                      />
                      <ExpCard
                        period="Nov 2023 – May 2024" title="Cloud Engineer Intern" company="Data Maven Pvt Ltd"
                        bullets={[
                          "Deployed backend services on AWS EC2 and RDS, using VPC networking and security groups to restrict access.",
                          "Automated cloud setup, cutting setup time by about 40% and reducing deployment issues."
                        ]}
                        tags={['AWS', 'EC2', 'RDS', 'VPC', 'Security Groups', 'Cloud Infrastructure']}
                      />
                      <ExpCard
                        period="Jun 2023 – Aug 2023" title="Data Engineer Intern" company="Go Digital Technology Consulting"
                        bullets={[
                          "Built a Python (Pandas, NumPy) and MySQL ETL workflow that cleans transaction data and automates anomaly reports for the compliance and audit team."
                        ]}
                        tags={['Python', 'Pandas', 'NumPy', 'MySQL', 'ETL']}
                      />
                    </motion.div>
                  </section>

                  {/* Projects */}
                  <section id="projects" className="scroll-mt-24">
                    <SectionHeader whiteText="Featured" tealText="Projects" subtitle="Projects I built, tested and kept improving" />
                    <ProjectsSection />
                  </section>

                  {/* Education */}
                  <section id="education" className="scroll-mt-24">
                    <SectionHeader whiteText="Academic" tealText="Background" subtitle="Degrees and academic background" />
                    <motion.div className="space-y-2" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={listVariants}>
                      <EducationCard
                        degree="M.S. Computer Science (AI/ML track)" school="University at Buffalo, SUNY"
                        period="Aug 2025 – Dec 2026" gpa="3.85 / 4.0"
                        highlights={[
                          "Graduating December 2026.",
                          "Planned full-time availability from February 2027 (F-1 OPT, subject to approval)."
                        ]}
                      />
                      <EducationCard
                        degree="B.E. Information Technology" school="VESIT · Mumbai University, India"
                        period="Aug 2019 – May 2023" gpa="7.83 / 10"
                        highlights={[]}
                      />
                    </motion.div>
                  </section>

                  {/* Technical Competencies */}
                  <section id="stack" className="scroll-mt-24">
                    <SectionHeader whiteText="Technical" tealText="Competencies" subtitle="Core technologies; specialist tools are listed with each project" />
                    <motion.div className="grid grid-cols-1 sm:grid-cols-2 gap-4" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={listVariants}>
                      {techStack.map(t => <TechCard key={t.category} {...t} />)}
                    </motion.div>
                  </section>

                  {/* Certs, Awards & Publications */}
                  <section id="awards" className="scroll-mt-24">
                    <SectionHeader whiteText="Certificates, Awards &amp;" tealText="Publications" subtitle="Awards, certifications and published work" />
                    <motion.div className="space-y-2" initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={listVariants}>
                      <AwardCard
                        year="Oct 2026" title="1st Place, ACV Auctions + Copart Challenge" org="AI for Good Hackathon Design Challenge · University at Buffalo"
                        href="https://github.com/raunakpandey1/goingonce"
                        desc="For GoingOnce, a car marketplace prototype built with a team of four."
                      />
                      <AwardCard
                        year="Feb 2026" title="Certificate of Appreciation" org="University at Buffalo"
                        href="https://drive.google.com/file/d/15yVN_8Dbgkt-B_pCi7V1fGcuibhWLiNA/view?usp=sharing"
                        desc="For organizing the CS department’s hands-on Git and GitHub workshop."
                      />
                      <AwardCard
                        year="Jul 2024" title="AWS Cloud Practitioner" org="Amazon Web Services"
                        href="https://www.credly.com/badges/6a3649a7-3e17-487b-bff4-b27c6b69ff62/public_url"
                        desc="Covers AWS cloud concepts, services, security and pricing, including EC2, RDS, VPC, S3 and IAM."
                      />
                      <AwardCard
                        year="Apr 2023" title="Research Publication" org="IJRAR"
                        href="https://www.ijrar.org/papers/IJRAR23B1728.pdf"
                        desc='Co-authored "Music Genre Classification" in IJRAR, Vol. 10, Issue 2. Reported 97.68% accuracy using CatBoost and KNN.'
                      />
                    </motion.div>
                  </section>

                  {/* Contact */}
                  <section id="contact" className="scroll-mt-24 space-y-6">
                    <SectionHeader whiteText="Get In" tealText="Touch" subtitle="Open to full-time software engineering, backend and applied AI roles" />
                    <div className="w-full rounded-2xl p-6 relative overflow-hidden bg-slate-950/40 border border-slate-900 shadow-2xl">
                      <div className="mb-6"><WorldMap /></div>
                      <div className="text-center max-w-md mx-auto space-y-4 relative z-10 pt-2 font-sans">
                        <p className="text-xs leading-relaxed font-normal" style={{ color: '#94a3b8' }}>
                          I graduate in December 2026 and plan to be available for full-time work from February 2027 (F-1 OPT, subject to approval).
                        </p>
                        <div className="grid grid-cols-1 gap-2.5 text-left text-xs font-mono max-w-xs mx-auto pt-2">
                          <CopyableRow icon="✉" iconColor="#2dd4bf" value={EMAIL_ADDRESS} href={`mailto:${EMAIL_ADDRESS}`} />
                          <CopyableRow icon="📍" iconColor="#818cf8" value="Buffalo, NY, USA" displayValue="Buffalo, NY, USA · Open to relocation" />
                          <CopyableRow icon="📞" iconColor="#facc15" value="+17163039924" displayValue="+1 (716) 303-9924" href="tel:+17163039924" />
                        </div>
                        <div className="flex flex-wrap items-center justify-center gap-3 mt-3">
                          <motion.a
                            whileHover={{ scale: 1.02, boxShadow: '0 0 24px rgba(100,255,218,0.3)' }} whileTap={{ scale: 0.98 }}
                            href={`mailto:${EMAIL_ADDRESS}`}
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider transition-colors"
                            style={{ background: '#64ffda', color: '#050d1a' }}
                          >
                            ⚡ SEND MESSAGE
                          </motion.a>
                          <motion.a
                            whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            href="/resume.pdf" target="_blank" rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold font-mono tracking-wider no-underline"
                            style={{ border: '1px solid rgba(100,255,218,0.35)', background: 'rgba(100,255,218,0.07)', color: '#64ffda' }}
                          >
                            VIEW RESUME
                          </motion.a>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Footer */}
                  <Reveal>
                    <footer className="text-[11px] pt-12 sm:pt-16 font-mono leading-relaxed" style={{ borderTop: '1px solid rgba(255,255,255,0.04)', color: '#94a3b8' }}>
                      Jay Niketan Pathare. Built with <span style={{ color: '#cbd5e1' }}>Next.js</span>, <span style={{ color: '#cbd5e1' }}>Tailwind CSS</span> &amp; <span style={{ color: '#cbd5e1' }}>Framer Motion</span>.
                    </footer>
                  </Reveal>

                </main>
              </div>
            </div>

            <AIChatOrb />
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
