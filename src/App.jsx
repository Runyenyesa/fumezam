import React, { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Search,
  Sparkles,
  Mic,
  Upload,
  ShieldCheck,
  Star,
  ChevronRight,
  Droplets,
  Cpu,
  BarChart3,
  Plus,
  Bell,
  Filter,
  Menu,
} from 'lucide-react'

const perfumes = [
  {
    id: 1,
    name: 'Sauvage Elixir',
    brand: 'Dior',
    family: 'Woody Aromatic',
    notes: ['Cinnamon', 'Lavender', 'Licorice'],
    confidence: 92,
    authenticity: 'Likely Original',
    similarity: 96,
  },
  {
    id: 2,
    name: 'Libre Intense',
    brand: 'YSL',
    family: 'Amber Fougère',
    notes: ['Vanilla', 'Lavender', 'Orange Blossom'],
    confidence: 84,
    authenticity: 'Needs Review',
    similarity: 87,
  },
  {
    id: 3,
    name: 'Baccarat Rouge 540',
    brand: 'Maison Francis Kurkdjian',
    family: 'Amber Floral',
    notes: ['Saffron', 'Amberwood', 'Jasmine'],
    confidence: 78,
    authenticity: 'Possible Match',
    similarity: 82,
  },
  {
    id: 4,
    name: 'Black Orchid',
    brand: 'Tom Ford',
    family: 'Amber Floral',
    notes: ['Truffle', 'Patchouli', 'Vanilla'],
    confidence: 73,
    authenticity: 'Possible Match',
    similarity: 77,
  },
]

const scans = [
  { id: 'SCN-1004', perfume: 'Sauvage Elixir', time: 'Today, 9:42 AM', confidence: 92, status: 'Matched' },
  { id: 'SCN-1003', perfume: 'Libre Intense', time: 'Today, 8:11 AM', confidence: 84, status: 'Matched' },
  { id: 'SCN-1002', perfume: 'Unknown Sample', time: 'Yesterday, 5:20 PM', confidence: 41, status: 'Low confidence' },
]

function Badge({ children, outline = false, dark = false }) {
  return <span className={`badge ${outline ? 'badge-outline' : ''} ${dark ? 'badge-dark' : ''}`}>{children}</span>
}

function Card({ children, className = '' }) {
  return <div className={`card ${className}`}>{children}</div>
}

function Button({ children, variant = 'primary', onClick, className = '', type = 'button' }) {
  return (
    <button type={type} className={`button button-${variant} ${className}`} onClick={onClick}>
      {children}
    </button>
  )
}

function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="section-title-row">
      <div>
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </div>
      {action}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <Card>
      <div className="stat-card">
        <div>
          <p className="muted">{label}</p>
          <h3>{value}</h3>
          <p className="tiny muted">{hint}</p>
        </div>
        <div className="icon-box">
          <Icon size={20} />
        </div>
      </div>
    </Card>
  )
}

function ResultCard({ item, featured = false, onSelect }) {
  return (
    <button className={`result-button ${featured ? 'result-featured' : ''}`} onClick={onSelect}>
      <Card>
        <div className="result-header">
          <div>
            <div className="badge-row">
              <Badge>{item.brand}</Badge>
              <Badge outline>{item.family}</Badge>
            </div>
            <h3>{item.name}</h3>
            <p className="muted">Top notes: {item.notes.join(', ')}</p>
          </div>
          <div className="score-box">
            <span className="tiny muted">Confidence</span>
            <strong>{item.confidence}%</strong>
          </div>
        </div>

        <div className="progress-wrap">
          <div className="progress-head">
            <span className="muted">Similarity score</span>
            <span>{item.similarity}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${item.similarity}%` }} />
          </div>
        </div>

        <div className="badge-row space-top">
          <Badge>{item.authenticity}</Badge>
          <Badge outline>
            <ShieldCheck size={14} /> Fingerprint stored
          </Badge>
        </div>
      </Card>
    </button>
  )
}

function ScanPanel({ onScan }) {
  return (
    <Card>
      <div className="hero-grid">
        <div>
          <Badge>Prototype Interface</Badge>
          <h1>Fumezam</h1>
          <p className="hero-copy">
            A Shazam-like perfume discovery interface that captures a fragrance sample, turns it into a scent
            fingerprint, and matches it to known perfumes.
          </p>

          <div className="button-row">
            <Button onClick={onScan}>
              <Mic size={16} /> Start Scan Demo
            </Button>
            <Button variant="secondary">
              <Upload size={16} /> Upload Sample Data
            </Button>
          </div>

          <div className="feature-grid">
            <div className="mini-feature">
              <Cpu size={18} />
              <h4>Sensor-ready</h4>
              <p>Prepared for future ESP32 or e-nose integration.</p>
            </div>
            <div className="mini-feature">
              <Search size={18} />
              <h4>Fast matching</h4>
              <p>Returns top fragrance matches with confidence scores.</p>
            </div>
            <div className="mini-feature">
              <ShieldCheck size={18} />
              <h4>Authenticity checks</h4>
              <p>Leaves room for fake-vs-original detection later.</p>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="fingerprint-panel"
        >
          <div className="panel-head">
            <div>
              <p className="tiny muted">Live sample session</p>
              <h3>Current fingerprint preview</h3>
            </div>
            <Droplets size={22} />
          </div>

          <div className="fingerprint-graph-shell">
            <div className="panel-head small-head">
              <span>VOC Pattern</span>
              <span>Session #01024</span>
            </div>
            <div className="graph-bars">
              {[44, 61, 75, 53, 82, 67, 49, 71, 88, 58, 77, 64].map((height, index) => (
                <div key={index} className="graph-bar-col">
                  <div className="graph-bar-fill" style={{ height: `${height}%` }} />
                </div>
              ))}
            </div>
            <p className="tiny graph-note">
              Mock visualization of sensor response across the scent fingerprint array.
            </p>
          </div>

          <div className="two-grid">
            <div className="soft-box">
              <p className="tiny muted">Top likely family</p>
              <strong>Woody / Amber</strong>
            </div>
            <div className="soft-box">
              <p className="tiny muted">Model confidence</p>
              <strong>92.4%</strong>
            </div>
          </div>
        </motion.div>
      </div>
    </Card>
  )
}

function App() {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [selected, setSelected] = useState(perfumes[0])

  const filteredPerfumes = useMemo(() => {
    if (!query.trim()) return perfumes
    const q = query.toLowerCase()
    return perfumes.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.brand.toLowerCase().includes(q) ||
        item.family.toLowerCase().includes(q),
    )
  }, [query])

  const handleScan = () => {
    setSelected(perfumes[0])
    setActiveTab('scan-results')
  }

  return (
    <div className="app-shell">
      <div className="container">
        <header className="topbar">
          <div className="brand-group">
            <div className="brand-icon">
              <Sparkles size={20} />
            </div>
            <div>
              <p className="eyebrow">Startup MVP</p>
              <h2 className="brand-name">Fumezam</h2>
            </div>
          </div>

          <div className="desktop-actions">
            <div className="search-box">
              <Search size={16} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search perfume library..."
              />
            </div>
            <Button variant="secondary" className="icon-only">
              <Bell size={16} />
            </Button>
            <Button>
              <Plus size={16} /> Add Perfume
            </Button>
          </div>

          <Button variant="secondary" className="mobile-only icon-only">
            <Menu size={16} />
          </Button>
        </header>

        <div className="tabs">
          {[
            ['dashboard', 'Dashboard'],
            ['scan-results', 'Scan Results'],
            ['library', 'Library'],
            ['analytics', 'Analytics'],
          ].map(([value, label]) => (
            <button
              key={value}
              className={`tab ${activeTab === value ? 'tab-active' : ''}`}
              onClick={() => setActiveTab(value)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'dashboard' && (
          <div className="page-stack">
            <ScanPanel onScan={handleScan} />

            <div className="stats-grid">
              <StatCard icon={Search} label="Scans today" value="24" hint="+8 from yesterday" />
              <StatCard icon={ShieldCheck} label="High-confidence matches" value="18" hint="75% success rate" />
              <StatCard icon={Droplets} label="Perfumes in library" value="126" hint="Ready for matching" />
              <StatCard icon={BarChart3} label="Model accuracy" value="91.3%" hint="Testing environment only" />
            </div>

            <div className="split-grid">
              <Card>
                <div className="card-pad">
                  <SectionTitle
                    title="Recent scans"
                    subtitle="Latest recognition attempts"
                    action={<Button variant="secondary">View all</Button>}
                  />
                  <div className="list-stack">
                    {scans.map((scan) => (
                      <div key={scan.id} className="scan-row">
                        <div>
                          <h4>{scan.perfume}</h4>
                          <p className="muted small">{scan.time}</p>
                        </div>
                        <div className="right-align">
                          <strong>{scan.confidence}%</strong>
                          <p className="muted small">{scan.status}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card>
                <div className="card-pad">
                  <h3>Why this startup can work</h3>
                  <p className="muted section-copy">Simple, clear value for an early prototype.</p>
                  <div className="list-stack space-top">
                    {[
                      'Match perfume samples to known products',
                      'Build a searchable digital scent database',
                      'Help shops compare genuine and suspicious products',
                      'Enable discovery of similar perfumes',
                    ].map((item) => (
                      <div key={item} className="idea-row">
                        <Star size={16} />
                        <p>{item}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'scan-results' && (
          <div className="split-grid">
            <div className="page-stack">
              <SectionTitle
                title="Top match results"
                subtitle="Closest perfumes from the scent database"
                action={
                  <Button variant="secondary">
                    <Filter size={16} /> Filter
                  </Button>
                }
              />

              {filteredPerfumes.map((item, index) => (
                <ResultCard
                  key={item.id}
                  item={item}
                  featured={index === 0}
                  onSelect={() => setSelected(item)}
                />
              ))}
            </div>

            <Card>
              <div className="card-pad page-stack">
                <div>
                  <h3>Selected perfume</h3>
                  <p className="muted section-copy">Detailed result view</p>
                </div>

                <div className="selected-hero">
                  <p className="tiny muted-light">Best detected match</p>
                  <h2>{selected.name}</h2>
                  <p className="muted-light">{selected.brand} • {selected.family}</p>
                  <div className="two-grid space-top">
                    <div className="selected-metric">
                      <p className="tiny muted-light">Confidence</p>
                      <strong>{selected.confidence}%</strong>
                    </div>
                    <div className="selected-metric">
                      <p className="tiny muted-light">Similarity</p>
                      <strong>{selected.similarity}%</strong>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="small strong-label">Detected notes</p>
                  <div className="badge-row space-top-small">
                    {selected.notes.map((note) => (
                      <Badge key={note}>{note}</Badge>
                    ))}
                  </div>
                </div>

                <div className="soft-box">
                  <p className="small strong-label">Startup demo insight</p>
                  <p className="muted section-copy">
                    In the real system, this section would show live sensor readings, chamber conditions, and the ML
                    model version used for matching.
                  </p>
                </div>

                <div className="two-grid">
                  <Button>Save result</Button>
                  <Button variant="secondary">Compare again</Button>
                </div>
              </div>
            </Card>
          </div>
        )}

        {activeTab === 'library' && (
          <div className="page-stack">
            <SectionTitle
              title="Perfume library"
              subtitle="Known fragrances stored in your recognition database"
              action={
                <Button>
                  <Plus size={16} /> Add new entry
                </Button>
              }
            />
            <div className="library-grid">
              {filteredPerfumes.map((item) => (
                <Card key={item.id}>
                  <div className="card-pad">
                    <div className="library-head">
                      <div>
                        <p className="muted small">{item.brand}</p>
                        <h3>{item.name}</h3>
                      </div>
                      <ChevronRight size={18} />
                    </div>
                    <p className="muted section-copy">{item.family}</p>
                    <div className="badge-row space-top">
                      {item.notes.map((note) => (
                        <Badge key={note} outline>
                          {note}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="page-stack">
            <SectionTitle title="Recognition analytics" subtitle="Simple startup metrics for the MVP" />
            <div className="analytics-grid">
              <Card className="wide-card">
                <div className="card-pad">
                  <h3>Weekly scan activity</h3>
                  <p className="muted section-copy">Mock data for investor or product demo screens.</p>
                  <div className="activity-chart">
                    {[35, 52, 60, 44, 68, 81, 74].map((value, index) => (
                      <div key={index} className="activity-col">
                        <div className="activity-bar" style={{ height: `${value}%` }} />
                        <span>D{index + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </Card>

              <Card>
                <div className="card-pad page-stack">
                  <div>
                    <h3>Model summary</h3>
                    <p className="muted section-copy">For demo only.</p>
                  </div>
                  <div className="soft-box">
                    <p className="tiny muted">Top-1 accuracy</p>
                    <strong>91.3%</strong>
                  </div>
                  <div className="soft-box">
                    <p className="tiny muted">Average confidence</p>
                    <strong>83.7%</strong>
                  </div>
                  <div className="soft-box">
                    <p className="tiny muted">Low-confidence flags</p>
                    <strong>7</strong>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
