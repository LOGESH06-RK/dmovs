import { useState, useRef, useEffect } from 'react'

const properties = [
  {
    id: 1,
    title: 'Skyline Penthouse',
    location: 'Manhattan, New York',
    price: '$4,200,000',
    priceNum: 4200000,
    beds: 4,
    baths: 3,
    sqft: '3,200',
    tag: 'Featured',
    img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&q=80',
  },
  {
    id: 2,
    title: 'Coastal Villa',
    location: 'Malibu, California',
    price: '$7,800,000',
    priceNum: 7800000,
    beds: 6,
    baths: 5,
    sqft: '5,400',
    tag: 'New',
    img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80',
  },
  {
    id: 3,
    title: 'Urban Loft',
    location: 'Chicago, Illinois',
    price: '$980,000',
    priceNum: 980000,
    beds: 2,
    baths: 2,
    sqft: '1,800',
    tag: 'Hot',
    img: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80',
  },
  {
    id: 4,
    title: 'Garden Estate',
    location: 'Austin, Texas',
    price: '$2,100,000',
    priceNum: 2100000,
    beds: 5,
    baths: 4,
    sqft: '4,100',
    tag: 'Reduced',
    img: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=800&q=80',
  },
  {
    id: 5,
    title: 'Lakefront Retreat',
    location: 'Seattle, Washington',
    price: '$3,500,000',
    priceNum: 3500000,
    beds: 4,
    baths: 3,
    sqft: '3,800',
    tag: 'Featured',
    img: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800&q=80',
  },
  {
    id: 6,
    title: 'Desert Modern',
    location: 'Scottsdale, Arizona',
    price: '$1,650,000',
    priceNum: 1650000,
    beds: 3,
    baths: 2,
    sqft: '2,600',
    tag: 'New',
    img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80',
  },
]

const stats = [
  { value: '12K+', label: 'Properties Listed' },
  { value: '8.4K', label: 'Happy Clients' },
  { value: '98%', label: 'Satisfaction Rate' },
  { value: '$2.1B', label: 'Total Sales' },
]

const tagColors: Record<string, string> = {
  Featured: '#C9A84C',
  New: '#4CAF8C',
  Hot: '#E05A4E',
  Reduced: '#5A8EE0',
}

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  time: string
}

const SUGGESTIONS = [
  'Show me Featured properties',
  'Under $2M options?',
  'Most bedrooms?',
  'Book a tour',
]

const SYSTEM_PROMPT = `You are DOMVS AI, a friendly and knowledgeable luxury real estate assistant for DOMVS Real Estate. You help users find their perfect property.

Here are the current listings:
${properties
    .map(
      (p) =>
        `- ${p.title} in ${p.location}: ${p.price}, ${p.beds} beds, ${p.baths} baths, ${p.sqft} sqft. Tag: ${p.tag}`
    )
    .join('\n')}

Guidelines:
- Be concise, warm, and professional — like a top-tier real estate agent.
- When recommending properties, mention the title, price, and a key highlight.
- If asked about budgets, filter from the list above.
- If asked to book a tour, say you'll connect them with an agent shortly.
- Keep replies under 120 words. Use line breaks for readability.
- Do not make up properties not in the list above.`

// ─── Chatbot Component ────────────────────────────────────────────────────────

function Chatbot() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Welcome to DOMVS! 👋 I'm your personal property advisor. Ask me anything — budgets, locations, bedrooms, or to book a tour.",
      time: now(),
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [unread, setUnread] = useState(1)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  function now() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  function handleOpen() {
    setOpen(true)
    setUnread(0)
  }

  async function sendMessage(text: string) {
    if (!text.trim() || loading) return
    const userMsg: ChatMessage = { role: 'user', content: text.trim(), time: now() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
      if (!apiKey) {
        console.warn('VITE_ANTHROPIC_API_KEY is not defined in the environment.')
      }

      const history = [...messages, userMsg].map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey || ''}`
        },
        body: JSON.stringify({
          model: 'anthropic/claude-sonnet-4',
          max_tokens: 1000,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...history
          ]
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        console.error('API Error details:', data)
        throw new Error(data?.error?.message || 'Failed to fetch response')
      }

      const reply =
        data?.choices?.[0]?.message?.content ?? "Sorry, I couldn't fetch a response. Please try again."

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: reply, time: now() },
      ])
    } catch (err) {
      console.error('Chatbot error:', err)
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Oops! Something went wrong. Please try again in a moment.',
          time: now(),
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  function handleKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') sendMessage(input)
  }

  return (
    <>
      {/* Chat Panel */}
      <div className={`chat-panel ${open ? '' : 'chat-hidden'}`}>
        {/* Header */}
        <div className="chat-header">
          <div className="chat-avatar">◈</div>
          <div className="chat-header-text">
            <div className="chat-name">DOMVS AI</div>
            <div className="chat-status">
              <span className="chat-dot" /> Property Advisor · Online
            </div>
          </div>
          <button className="chat-close-btn" onClick={() => setOpen(false)} aria-label="Close chat">
            ✕
          </button>
        </div>

        {/* Messages */}
        <div className="chat-messages">
          {messages.map((m, i) => (
            <div key={i} className={`chat-msg ${m.role}`}>
              {m.role === 'assistant' && <div className="chat-msg-avatar">◈</div>}
              <div className="chat-msg-body">
                <div className="chat-bubble">{m.content}</div>
                <div className="chat-time">{m.time}</div>
              </div>
            </div>
          ))}
          {loading && (
            <div className="chat-msg assistant">
              <div className="chat-msg-avatar">◈</div>
              <div className="chat-msg-body">
                <div className="chat-bubble typing-bubble">
                  <span /><span /><span />
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Suggestions */}
        <div className="chat-suggestions">
          {SUGGESTIONS.map((s) => (
            <button key={s} className="chat-chip" onClick={() => sendMessage(s)}>
              {s}
            </button>
          ))}
        </div>

        {/* Input */}
        <div className="chat-input-row">
          <input
            className="chat-input"
            type="text"
            placeholder="Ask about properties…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
            disabled={loading}
          />
          <button className="chat-send-btn" onClick={() => sendMessage(input)} aria-label="Send">
            ➤
          </button>
        </div>
      </div>

      {/* FAB */}
      <button className="chat-fab" onClick={handleOpen} aria-label="Open chat">
        {open ? '✕' : '💬'}
        {!open && unread > 0 && <span className="chat-badge">{unread}</span>}
      </button>
    </>
  )
}

// ─── Main App ─────────────────────────────────────────────────────────────────

export default function App() {
  const [activeFilter, setActiveFilter] = useState('All')
  const [savedIds, setSavedIds] = useState<number[]>([])
  const filters = ['All', 'Featured', 'New', 'Hot', 'Reduced']

  const filtered =
    activeFilter === 'All'
      ? properties
      : properties.filter((p) => p.tag === activeFilter)

  const toggleSave = (id: number) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    )
  }

  return (
    <div className="re-root">
      {/* NAV */}
      <nav className="re-nav">
        <div className="re-nav-inner">
          <div className="re-logo">
            <span className="re-logo-mark">◈</span>
            <span className="re-logo-text">DOMVS</span>
          </div>
          <ul className="re-nav-links">
            <li><a href="#">Buy</a></li>
            <li><a href="#">Rent</a></li>
            <li><a href="#">Sell</a></li>
            <li><a href="#">Agents</a></li>
          </ul>
          <button className="re-nav-cta">Book a Tour</button>
        </div>
      </nav>

      {/* HERO */}
      <section className="re-hero">
        <div className="re-hero-bg" />
        <div className="re-hero-content">
          <p className="re-hero-eyebrow">Premium Real Estate</p>
          <h1 className="re-hero-title">
            Find Your<br /><em>Perfect Home</em>
          </h1>
          <p className="re-hero-sub">
            Curated luxury properties across the world's most sought-after destinations.
          </p>
          <div className="re-search">
            <input
              className="re-search-input"
              type="text"
              placeholder="City, neighborhood, or address…"
            />
            <select className="re-search-select">
              <option>Any Type</option>
              <option>House</option>
              <option>Apartment</option>
              <option>Villa</option>
            </select>
            <select className="re-search-select">
              <option>Any Price</option>
              <option>Under $1M</option>
              <option>$1M – $5M</option>
              <option>$5M+</option>
            </select>
            <button className="re-search-btn">Search</button>
          </div>
        </div>
        <div className="re-hero-card">
          <span className="re-hero-card-num">340+</span>
          <span className="re-hero-card-label">New listings this week</span>
        </div>
      </section>

      {/* STATS */}
      <section className="re-stats">
        {stats.map((s) => (
          <div className="re-stat" key={s.label}>
            <span className="re-stat-val">{s.value}</span>
            <span className="re-stat-label">{s.label}</span>
          </div>
        ))}
      </section>

      {/* LISTINGS */}
      <section className="re-listings-section">
        <div className="re-listings-header">
          <div>
            <p className="re-section-eyebrow">Handpicked for You</p>
            <h2 className="re-section-title">Featured Properties</h2>
          </div>
          <div className="re-filters">
            {filters.map((f) => (
              <button
                key={f}
                className={`re-filter-btn ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
        <div className="re-grid">
          {filtered.map((p) => (
            <div className="re-card" key={p.id}>
              <div className="re-card-img-wrap">
                <img src={p.img} alt={p.title} className="re-card-img" />
                <span
                  className="re-card-tag"
                  style={{ background: tagColors[p.tag] }}
                >
                  {p.tag}
                </span>
                <button
                  className={`re-save-btn ${savedIds.includes(p.id) ? 'saved' : ''}`}
                  onClick={() => toggleSave(p.id)}
                  aria-label="Save property"
                >
                  {savedIds.includes(p.id) ? '♥' : '♡'}
                </button>
              </div>
              <div className="re-card-body">
                <div className="re-card-top">
                  <span className="re-card-price">{p.price}</span>
                  <span className="re-card-loc">📍 {p.location}</span>
                </div>
                <h3 className="re-card-title">{p.title}</h3>
                <div className="re-card-meta">
                  <span>🛏 {p.beds} Beds</span>
                  <span>🚿 {p.baths} Baths</span>
                  <span>📐 {p.sqft} sqft</span>
                </div>
                <button className="re-card-btn">View Details →</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="re-cta-banner">
        <div className="re-cta-inner">
          <h2 className="re-cta-title">Ready to find your dream home?</h2>
          <p className="re-cta-sub">
            Connect with one of our expert agents today — no pressure, just possibilities.
          </p>
          <div className="re-cta-btns">
            <button className="re-cta-primary">Get Started Free</button>
            <button className="re-cta-secondary">Talk to an Agent</button>
          </div>
        </div>
        <div className="re-cta-deco" />
      </section>

      {/* FOOTER */}
      <footer className="re-footer">
        <div className="re-footer-inner">
          <div className="re-footer-brand">
            <div className="re-logo">
              <span className="re-logo-mark">◈</span>
              <span className="re-logo-text">DOMVS</span>
            </div>
            <p>Premium real estate for discerning buyers.</p>
          </div>
          <div className="re-footer-links">
            <strong>Company</strong>
            <a href="#">About Us</a>
            <a href="#">Careers</a>
            <a href="#">Press</a>
          </div>
          <div className="re-footer-links">
            <strong>Services</strong>
            <a href="#">Buy</a>
            <a href="#">Rent</a>
            <a href="#">Sell</a>
          </div>
          <div className="re-footer-links">
            <strong>Legal</strong>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Use</a>
            <a href="#">Cookies</a>
          </div>
        </div>
        <div className="re-footer-bottom">
          © {new Date().getFullYear()} DOMVS Real Estate. All rights reserved.
        </div>
      </footer>

      {/* ── CHATBOT ── */}
      <Chatbot />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;1,400;1,600&family=DM+Sans:wght@300;400;500;600&display=swap');

        :root {
          --cream: #F8F5EF;
          --dark: #1A1612;
          --gold: #C9A84C;
          --gold-light: #E8D5A3;
          --muted: #7A7268;
          --card-bg: #FFFFFF;
          --border: #E8E2D9;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .re-root {
          font-family: 'DM Sans', sans-serif;
          background: var(--cream);
          color: var(--dark);
          min-height: 100vh;
        }

        /* ── NAV ── */
        .re-nav {
          position: sticky; top: 0; z-index: 100;
          background: rgba(248,245,239,0.92);
          backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--border);
        }
        .re-nav-inner {
          max-width: 1280px; margin: 0 auto;
          padding: 0 2rem; height: 68px;
          display: flex; align-items: center; gap: 2.5rem;
        }
        .re-logo { display: flex; align-items: center; gap: 0.5rem; }
        .re-logo-mark { font-size: 1.4rem; color: var(--gold); }
        .re-logo-text {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.5rem; font-weight: 600;
          letter-spacing: 0.18em; color: var(--dark);
        }
        .re-nav-links { list-style: none; display: flex; gap: 2rem; margin-left: auto; }
        .re-nav-links a {
          text-decoration: none; color: var(--muted);
          font-size: 0.875rem; font-weight: 500;
          letter-spacing: 0.04em; transition: color 0.2s;
        }
        .re-nav-links a:hover { color: var(--dark); }
        .re-nav-cta {
          margin-left: 1rem;
          background: var(--dark); color: var(--cream);
          border: none; border-radius: 4px;
          padding: 0.55rem 1.4rem;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem; font-weight: 500;
          letter-spacing: 0.06em; cursor: pointer;
          transition: background 0.2s;
        }
        .re-nav-cta:hover { background: var(--gold); }

        /* ── HERO ── */
        .re-hero {
          position: relative; min-height: 88vh;
          display: flex; align-items: center; overflow: hidden;
        }
        .re-hero-bg {
          position: absolute; inset: 0;
          background: url('https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1600&q=80') center/cover no-repeat;
        }
        .re-hero-bg::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(100deg, rgba(26,22,18,0.82) 40%, rgba(26,22,18,0.3) 100%);
        }
        .re-hero-content {
          position: relative; z-index: 2;
          max-width: 1280px; margin: 0 auto;
          padding: 5rem 2rem; width: 100%;
        }
        .re-hero-eyebrow {
          font-size: 0.78rem; font-weight: 500;
          letter-spacing: 0.22em; text-transform: uppercase;
          color: var(--gold); margin-bottom: 1.2rem;
        }
        .re-hero-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(3.2rem, 7vw, 6rem);
          font-weight: 600; line-height: 1.05;
          color: #F8F5EF; margin-bottom: 1.4rem;
        }
        .re-hero-title em { font-style: italic; color: var(--gold-light); }
        .re-hero-sub {
          color: rgba(248,245,239,0.72);
          font-size: 1.05rem; font-weight: 300;
          max-width: 480px; line-height: 1.7; margin-bottom: 2.8rem;
        }
        .re-search {
          display: flex; flex-wrap: wrap;
          background: #fff; border-radius: 6px; overflow: hidden;
          max-width: 760px;
          box-shadow: 0 8px 40px rgba(0,0,0,0.25);
        }
        .re-search-input, .re-search-select {
          border: none; outline: none;
          padding: 1rem 1.2rem;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem; color: var(--dark);
          background: transparent;
          border-right: 1px solid var(--border);
        }
        .re-search-input { flex: 1; min-width: 200px; }
        .re-search-select { cursor: pointer; min-width: 130px; }
        .re-search-btn {
          background: var(--gold); color: var(--dark);
          border: none; padding: 1rem 2rem;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem; font-weight: 600;
          letter-spacing: 0.06em; cursor: pointer;
          transition: background 0.2s; white-space: nowrap;
        }
        .re-search-btn:hover { background: #B8942E; }
        .re-hero-card {
          position: absolute; right: 4rem; bottom: 4rem; z-index: 2;
          background: rgba(201,168,76,0.15);
          border: 1px solid rgba(201,168,76,0.4);
          backdrop-filter: blur(16px);
          border-radius: 8px; padding: 1.4rem 2rem;
          display: flex; flex-direction: column; align-items: center;
        }
        .re-hero-card-num {
          font-family: 'Cormorant Garamond', serif;
          font-size: 2.4rem; font-weight: 600; color: var(--gold-light);
        }
        .re-hero-card-label {
          font-size: 0.78rem; color: rgba(248,245,239,0.7);
          letter-spacing: 0.08em; margin-top: 0.2rem;
        }

        /* ── STATS ── */
        .re-stats {
          display: grid; grid-template-columns: repeat(4, 1fr);
          background: var(--dark);
        }
        .re-stat {
          padding: 2rem;
          display: flex; flex-direction: column; align-items: center;
          border-right: 1px solid rgba(255,255,255,0.07);
        }
        .re-stat:last-child { border-right: none; }
        .re-stat-val {
          font-family: 'Cormorant Garamond', serif;
          font-size: 2.4rem; font-weight: 600; color: var(--gold);
        }
        .re-stat-label {
          font-size: 0.8rem; color: rgba(248,245,239,0.5);
          letter-spacing: 0.08em; margin-top: 0.3rem; text-transform: uppercase;
        }

        /* ── LISTINGS ── */
        .re-listings-section {
          max-width: 1280px; margin: 0 auto; padding: 5rem 2rem;
        }
        .re-listings-header {
          display: flex; justify-content: space-between;
          align-items: flex-end; flex-wrap: wrap; gap: 1.5rem;
          margin-bottom: 3rem;
        }
        .re-section-eyebrow {
          font-size: 0.75rem; font-weight: 500;
          letter-spacing: 0.2em; text-transform: uppercase;
          color: var(--gold); margin-bottom: 0.5rem;
        }
        .re-section-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 2.8rem; font-weight: 600; color: var(--dark);
        }
        .re-filters { display: flex; gap: 0.5rem; flex-wrap: wrap; }
        .re-filter-btn {
          padding: 0.45rem 1.1rem;
          border: 1px solid var(--border); border-radius: 999px;
          background: transparent; color: var(--muted);
          font-family: 'DM Sans', sans-serif;
          font-size: 0.82rem; cursor: pointer; transition: all 0.2s;
        }
        .re-filter-btn:hover, .re-filter-btn.active {
          background: var(--dark); color: #fff; border-color: var(--dark);
        }
        .re-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 2rem;
        }
        .re-card {
          background: var(--card-bg); border-radius: 10px; overflow: hidden;
          border: 1px solid var(--border);
          transition: transform 0.3s, box-shadow 0.3s;
        }
        .re-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 24px 60px rgba(26,22,18,0.12);
        }
        .re-card-img-wrap { position: relative; height: 240px; overflow: hidden; }
        .re-card-img {
          width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s;
        }
        .re-card:hover .re-card-img { transform: scale(1.05); }
        .re-card-tag {
          position: absolute; top: 14px; left: 14px;
          color: #fff; font-size: 0.7rem; font-weight: 600;
          letter-spacing: 0.1em; text-transform: uppercase;
          padding: 0.3rem 0.75rem; border-radius: 999px;
        }
        .re-save-btn {
          position: absolute; top: 12px; right: 12px;
          width: 36px; height: 36px; border-radius: 50%;
          border: none; background: rgba(255,255,255,0.9);
          font-size: 1.1rem; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          transition: background 0.2s, color 0.2s; color: var(--muted);
        }
        .re-save-btn.saved { color: #E05A4E; background: #fff; }
        .re-card-body { padding: 1.4rem 1.5rem 1.6rem; }
        .re-card-top {
          display: flex; justify-content: space-between;
          align-items: baseline; margin-bottom: 0.3rem;
        }
        .re-card-price {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.5rem; font-weight: 600; color: var(--dark);
        }
        .re-card-loc { font-size: 0.75rem; color: var(--muted); }
        .re-card-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: 1.35rem; font-weight: 600;
          margin-bottom: 0.8rem; color: var(--dark);
        }
        .re-card-meta {
          display: flex; gap: 1rem;
          font-size: 0.78rem; color: var(--muted); margin-bottom: 1.2rem;
        }
        .re-card-btn {
          width: 100%; padding: 0.7rem;
          background: transparent; border: 1.5px solid var(--dark);
          border-radius: 5px; color: var(--dark);
          font-family: 'DM Sans', sans-serif;
          font-size: 0.85rem; font-weight: 600;
          letter-spacing: 0.04em; cursor: pointer;
          transition: background 0.2s, color 0.2s;
        }
        .re-card-btn:hover { background: var(--dark); color: var(--cream); }

        /* ── CTA ── */
        .re-cta-banner {
          position: relative; overflow: hidden;
          background: var(--dark); padding: 5rem 2rem; text-align: center;
        }
        .re-cta-inner { position: relative; z-index: 2; max-width: 640px; margin: 0 auto; }
        .re-cta-title {
          font-family: 'Cormorant Garamond', serif;
          font-size: clamp(2rem, 4vw, 3rem);
          font-weight: 600; color: var(--cream); margin-bottom: 1rem;
        }
        .re-cta-sub {
          color: rgba(248,245,239,0.6);
          font-size: 1rem; line-height: 1.7; margin-bottom: 2.4rem;
        }
        .re-cta-btns { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; }
        .re-cta-primary {
          padding: 0.85rem 2.2rem;
          background: var(--gold); color: var(--dark);
          border: none; border-radius: 5px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem; font-weight: 600;
          letter-spacing: 0.05em; cursor: pointer; transition: background 0.2s;
        }
        .re-cta-primary:hover { background: #B8942E; }
        .re-cta-secondary {
          padding: 0.85rem 2.2rem;
          background: transparent; color: var(--cream);
          border: 1.5px solid rgba(248,245,239,0.3); border-radius: 5px;
          font-family: 'DM Sans', sans-serif;
          font-size: 0.9rem; font-weight: 500;
          cursor: pointer; transition: border-color 0.2s;
        }
        .re-cta-secondary:hover { border-color: var(--cream); }
        .re-cta-deco {
          position: absolute; right: -10%; bottom: -40%;
          width: 500px; height: 500px; border-radius: 50%;
          background: radial-gradient(circle, rgba(201,168,76,0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        /* ── FOOTER ── */
        .re-footer { background: #120F0C; color: rgba(248,245,239,0.5); padding: 4rem 2rem 0; }
        .re-footer-inner {
          max-width: 1280px; margin: 0 auto;
          display: grid; grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: 3rem; padding-bottom: 3rem;
          border-bottom: 1px solid rgba(255,255,255,0.06);
        }
        .re-footer-brand p {
          margin-top: 0.8rem; font-size: 0.85rem; line-height: 1.6; max-width: 220px;
        }
        .re-footer-links { display: flex; flex-direction: column; gap: 0.7rem; }
        .re-footer-links strong {
          color: var(--cream); font-size: 0.8rem;
          letter-spacing: 0.12em; text-transform: uppercase; margin-bottom: 0.3rem;
        }
        .re-footer-links a {
          color: rgba(248,245,239,0.45); text-decoration: none;
          font-size: 0.875rem; transition: color 0.2s;
        }
        .re-footer-links a:hover { color: var(--cream); }
        .re-footer-bottom {
          max-width: 1280px; margin: 0 auto;
          padding: 1.4rem 0;
          font-size: 0.78rem; color: rgba(248,245,239,0.25);
        }

        /* ── CHATBOT ── */
        .chat-fab {
          position: fixed; bottom: 28px; right: 28px;
          width: 58px; height: 58px; border-radius: 50%;
          background: var(--gold); border: none; cursor: pointer;
          font-size: 1.5rem;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 6px 30px rgba(201,168,76,0.45);
          z-index: 9999; transition: transform 0.2s, box-shadow 0.2s;
        }
        .chat-fab:hover {
          transform: scale(1.08);
          box-shadow: 0 10px 40px rgba(201,168,76,0.55);
        }
        .chat-badge {
          position: absolute; top: -4px; right: -4px;
          width: 20px; height: 20px; border-radius: 50%;
          background: #E05A4E; color: #fff;
          font-size: 0.65rem; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          font-family: 'DM Sans', sans-serif;
          border: 2px solid var(--cream);
        }

        .chat-panel {
          position: fixed; bottom: 100px; right: 28px;
          width: 370px; height: 560px;
          background: var(--cream); border-radius: 16px;
          border: 1px solid var(--border);
          display: flex; flex-direction: column;
          box-shadow: 0 16px 60px rgba(26,22,18,0.18);
          z-index: 9998; overflow: hidden;
          animation: chatSlideIn 0.25s ease;
        }
        .chat-hidden { display: none !important; }

        @keyframes chatSlideIn {
          from { opacity: 0; transform: translateY(16px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }

        .chat-header {
          background: var(--dark);
          padding: 14px 16px;
          display: flex; align-items: center; gap: 10px;
          flex-shrink: 0;
        }
        .chat-avatar {
          width: 36px; height: 36px; border-radius: 50%;
          background: var(--gold);
          display: flex; align-items: center; justify-content: center;
          font-size: 1rem; color: var(--dark);
          font-family: 'Cormorant Garamond', serif; font-weight: 600;
          flex-shrink: 0;
        }
        .chat-header-text { flex: 1; }
        .chat-name {
          color: var(--cream); font-size: 0.9rem; font-weight: 600;
          letter-spacing: 0.04em;
        }
        .chat-status {
          color: rgba(248,245,239,0.5); font-size: 0.72rem;
          display: flex; align-items: center; gap: 5px; margin-top: 1px;
        }
        .chat-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: #4CAF8C; display: inline-block;
        }
        .chat-close-btn {
          background: none; border: none;
          color: rgba(248,245,239,0.4); cursor: pointer;
          font-size: 1rem; padding: 4px; border-radius: 4px;
          transition: color 0.2s;
        }
        .chat-close-btn:hover { color: var(--cream); }

        .chat-messages {
          flex: 1; overflow-y: auto; padding: 14px;
          display: flex; flex-direction: column; gap: 12px;
          background: #F0EDE6;
        }
        .chat-messages::-webkit-scrollbar { width: 4px; }
        .chat-messages::-webkit-scrollbar-track { background: transparent; }
        .chat-messages::-webkit-scrollbar-thumb { background: var(--border); border-radius: 2px; }

        .chat-msg {
          display: flex; align-items: flex-end; gap: 8px;
        }
        .chat-msg.user { flex-direction: row-reverse; }
        .chat-msg-avatar {
          width: 28px; height: 28px; border-radius: 50%;
          background: var(--gold); color: var(--dark);
          font-family: 'Cormorant Garamond', serif;
          font-size: 0.85rem; font-weight: 600;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; margin-bottom: 14px;
        }
        .chat-msg-body { display: flex; flex-direction: column; gap: 3px; max-width: 82%; }
        .chat-msg.user .chat-msg-body { align-items: flex-end; }

        .chat-bubble {
          padding: 9px 13px; border-radius: 14px;
          font-size: 0.84rem; line-height: 1.55;
          font-family: 'DM Sans', sans-serif;
          white-space: pre-wrap;
        }
        .chat-msg.assistant .chat-bubble {
          background: #fff; color: var(--dark);
          border: 1px solid var(--border);
          border-bottom-left-radius: 4px;
        }
        .chat-msg.user .chat-bubble {
          background: var(--dark); color: var(--cream);
          border-bottom-right-radius: 4px;
        }
        .chat-time {
          font-size: 0.68rem; color: var(--muted);
          padding: 0 2px;
        }

        .typing-bubble {
          display: flex; align-items: center; gap: 5px;
          padding: 12px 16px !important;
        }
        .typing-bubble span {
          width: 7px; height: 7px; border-radius: 50%;
          background: var(--gold); display: block;
          animation: typingBounce 1.1s infinite ease-in-out;
        }
        .typing-bubble span:nth-child(2) { animation-delay: 0.18s; }
        .typing-bubble span:nth-child(3) { animation-delay: 0.36s; }
        @keyframes typingBounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }

        .chat-suggestions {
          display: flex; gap: 6px; flex-wrap: wrap;
          padding: 8px 12px; background: #F0EDE6;
          border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .chat-chip {
          background: #fff; border: 1px solid var(--border);
          border-radius: 999px; padding: 4px 11px;
          font-size: 0.72rem; color: var(--dark);
          font-family: 'DM Sans', sans-serif;
          cursor: pointer; transition: all 0.15s;
          white-space: nowrap;
        }
        .chat-chip:hover {
          background: var(--gold); border-color: var(--gold); color: var(--dark);
        }

        .chat-input-row {
          display: flex; gap: 8px; padding: 10px 12px;
          background: #fff; border-top: 1px solid var(--border);
          flex-shrink: 0;
        }
        .chat-input {
          flex: 1; border: 1px solid var(--border); border-radius: 999px;
          padding: 8px 14px; font-size: 0.84rem;
          font-family: 'DM Sans', sans-serif;
          outline: none; background: var(--cream); color: var(--dark);
          transition: border-color 0.2s;
        }
        .chat-input:focus { border-color: var(--gold); }
        .chat-input:disabled { opacity: 0.6; cursor: not-allowed; }
        .chat-send-btn {
          width: 36px; height: 36px; border-radius: 50%;
          background: var(--gold); border: none; cursor: pointer;
          font-size: 0.85rem; color: var(--dark);
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0; transition: background 0.2s;
        }
        .chat-send-btn:hover { background: #B8942E; }

        /* ── RESPONSIVE ── */
        @media (max-width: 768px) {
          .re-stats { grid-template-columns: repeat(2, 1fr); }
          .re-grid { grid-template-columns: 1fr; }
          .re-hero-card { display: none; }
          .re-footer-inner { grid-template-columns: 1fr 1fr; }
          .re-nav-links { display: none; }
          .chat-panel { width: calc(100vw - 32px); right: 16px; bottom: 90px; }
          .chat-fab { right: 16px; bottom: 16px; }
        }
      `}</style>
    </div>
  )
}