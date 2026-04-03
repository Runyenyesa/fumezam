import React, { useEffect, useMemo, useState } from "react";

const API_BASE_URL = "http://localhost:4000/api";

const fallbackPerfumes = [
  {
    id: 1,
    name: "Sauvage Elixir",
    brand: "Dior",
    family: "Woody Aromatic",
    notes: ["Cinnamon", "Lavender", "Licorice"],
    confidence: 92,
    similarity: 96,
    authenticity: "Likely Original",
  },
  {
    id: 2,
    name: "Libre Intense",
    brand: "YSL",
    family: "Amber Fougère",
    notes: ["Vanilla", "Lavender", "Orange Blossom"],
    confidence: 84,
    similarity: 87,
    authenticity: "Needs Review",
  },
  {
    id: 3,
    name: "Baccarat Rouge 540",
    brand: "Maison Francis Kurkdjian",
    family: "Amber Floral",
    notes: ["Saffron", "Amberwood", "Jasmine"],
    confidence: 78,
    similarity: 82,
    authenticity: "Possible Match",
  },
];

const fallbackScans = [
  {
    id: "SCN-1004",
    perfume: "Sauvage Elixir",
    time: "Today, 9:42 AM",
    confidence: 92,
    status: "Matched",
  },
  {
    id: "SCN-1003",
    perfume: "Libre Intense",
    time: "Today, 8:11 AM",
    confidence: 84,
    status: "Matched",
  },
];

const demoFingerprint = [44, 61, 75, 53, 82, 67, 49, 71, 88, 58, 77, 64];

function mapBackendPerfume(item, index) {
  return {
    id: item.id ?? index + 1,
    name: item.name ?? "Unknown Perfume",
    brand: item.brand ?? "Unknown Brand",
    family: item.family ?? "Unknown Family",
    notes: item.notes ?? [],
    confidence: item.confidence ?? item.matchConfidence ?? 80,
    similarity: item.similarity ?? item.matchScore ?? item.confidence ?? 80,
    authenticity: item.authenticity ?? "Likely Original",
  };
}

function cardStyle() {
  return {
    background: "#ffffff",
    border: "1px solid #e5e7eb",
    borderRadius: "18px",
    padding: "20px",
    boxShadow: "0 4px 16px rgba(15, 23, 42, 0.06)",
  };
}

function buttonStyle(primary = false) {
  return {
    padding: "12px 18px",
    borderRadius: "12px",
    border: primary ? "none" : "1px solid #cbd5e1",
    background: primary ? "#0f172a" : "#ffffff",
    color: primary ? "#ffffff" : "#0f172a",
    cursor: "pointer",
    fontWeight: 600,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [query, setQuery] = useState("");
  const [perfumes, setPerfumes] = useState(fallbackPerfumes);
  const [results, setResults] = useState(fallbackPerfumes);
  const [scans, setScans] = useState(fallbackScans);
  const [selected, setSelected] = useState(fallbackPerfumes[0]);
  const [apiStatus, setApiStatus] = useState("checking");
  const [message, setMessage] = useState("Checking backend connection...");
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) throw new Error("Health failed");
        setApiStatus("connected");
        setMessage("Backend connected. Ready for live scan.");
      } catch (error) {
        setApiStatus("offline");
        setMessage("Backend offline. Start backend on port 4000.");
      }
    };

    const loadPerfumes = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/perfumes`);
        if (!response.ok) throw new Error("Perfumes failed");
        const data = await response.json();
        const list = (Array.isArray(data) ? data : data.perfumes || []).map(mapBackendPerfume);
        if (list.length) {
          setPerfumes(list);
          setResults(list);
          setSelected(list[0]);
        }
      } catch (error) {}
    };

    const loadScans = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/scans`);
        if (!response.ok) throw new Error("Scans failed");
        const data = await response.json();
        const list = Array.isArray(data) ? data : data.scans || [];
        const mapped = list.map((scan, index) => ({
          id: scan.id ?? `SCN-${1000 + index}`,
          perfume: scan.perfume ?? scan.matchName ?? scan.name ?? "Unknown Sample",
          time: scan.time ?? scan.createdAt ?? "Recent scan",
          confidence: scan.confidence ?? scan.matchConfidence ?? 0,
          status: scan.status ?? "Matched",
        }));
        if (mapped.length) setScans(mapped);
      } catch (error) {}
    };

    checkHealth();
    loadPerfumes();
    loadScans();
  }, []);

  const filteredPerfumes = useMemo(() => {
    const source = activeTab === "scan-results" ? results : perfumes;
    if (!query.trim()) return source;
    const q = query.toLowerCase();
    return source.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q)
    );
  }, [query, perfumes, results, activeTab]);

  const handleScan = async () => {
    setIsScanning(true);
    setActiveTab("scan-results");
    setMessage("Sending scent fingerprint to backend...");

    try {
      const response = await fetch(`${API_BASE_URL}/scans/match`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sampleName: "Demo Store Sample A",
          fingerprint: demoFingerprint,
        }),
      });

      if (!response.ok) throw new Error("Match failed");

      const data = await response.json();
      const matches = (data.matches || data.results || []).map(mapBackendPerfume);
      const liveResults = matches.length ? matches : fallbackPerfumes;

      setResults(liveResults);
      setSelected(liveResults[0]);
      setMessage(`Scan complete. Best match: ${liveResults[0]?.name || "Unknown"}.`);

      const newScan = {
        id: `SCN-${Date.now()}`,
        perfume: liveResults[0]?.name || "Unknown Sample",
        time: "Just now",
        confidence: liveResults[0]?.confidence || 0,
        status: liveResults[0]?.confidence >= 70 ? "Matched" : "Low confidence",
      };
      setScans((prev) => [newScan, ...prev].slice(0, 6));
    } catch (error) {
      setResults(fallbackPerfumes);
      setSelected(fallbackPerfumes[0]);
      setMessage("Live scan failed. Showing fallback results.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", fontFamily: "Arial, sans-serif" }}>
      <div style={{ maxWidth: "1180px", margin: "0 auto", padding: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "16px", marginBottom: "20px", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: "12px", color: "#64748b", letterSpacing: "0.16em", textTransform: "uppercase" }}>Startup MVP</div>
            <h1 style={{ margin: "6px 0 0", fontSize: "30px" }}>Fumezam</h1>
          </div>

          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search perfume library..."
            style={{ padding: "12px 14px", minWidth: "280px", borderRadius: "12px", border: "1px solid #cbd5e1" }}
          />
        </div>

        <div style={{ ...cardStyle(), marginBottom: "20px", padding: "14px 18px", color: "#475569" }}>
          {message}
        </div>

        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "20px" }}>
          {[
            ["dashboard", "Dashboard"],
            ["scan-results", "Scan Results"],
            ["library", "Library"],
            ["analytics", "Analytics"],
          ].map(([value, label]) => (
            <button
              key={value}
              onClick={() => setActiveTab(value)}
              style={{
                ...buttonStyle(activeTab === value),
                background: activeTab === value ? "#0f172a" : "#ffffff",
                color: activeTab === value ? "#ffffff" : "#0f172a",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === "dashboard" && (
          <div style={{ display: "grid", gap: "20px" }}>
            <div style={{ ...cardStyle(), display: "grid", gridTemplateColumns: "1.4fr 1fr", gap: "20px" }}>
              <div>
                <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
                  <span style={{ padding: "6px 10px", background: "#e2e8f0", borderRadius: "999px", fontSize: "12px" }}>Prototype Interface</span>
                  <span style={{ padding: "6px 10px", background: "#f1f5f9", borderRadius: "999px", fontSize: "12px" }}>
                    {apiStatus === "connected" ? "Backend connected" : "Backend offline"}
                  </span>
                </div>
                <h2 style={{ fontSize: "36px", margin: "8px 0" }}>Fumezam detects perfume matches.</h2>
                <p style={{ color: "#475569", lineHeight: 1.7 }}>
                  Capture a fragrance sample, send the fingerprint to your backend, and get the closest perfume matches.
                </p>
                <div style={{ display: "flex", gap: "12px", marginTop: "18px", flexWrap: "wrap" }}>
                  <button style={buttonStyle(true)} onClick={handleScan} disabled={isScanning}>
                    {isScanning ? "Scanning..." : "Start Live Scan"}
                  </button>
                  <button style={buttonStyle(false)}>Upload Sample Data</button>
                </div>
              </div>

              <div style={{ background: "#0f172a", color: "#fff", borderRadius: "18px", padding: "18px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "12px", fontSize: "14px", color: "#cbd5e1" }}>
                  <span>VOC Pattern</span>
                  <span>Session #01024</span>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: "8px", alignItems: "end", minHeight: "180px" }}>
                  {demoFingerprint.map((h, i) => (
                    <div key={i} style={{ background: "rgba(255,255,255,0.08)", borderRadius: "12px", height: "120px", display: "flex", alignItems: "end", padding: "4px" }}>
                      <div style={{ width: "100%", height: `${h}%`, background: "rgba(255,255,255,0.8)", borderRadius: "10px" }} />
                    </div>
                  ))}
                </div>
                <p style={{ fontSize: "12px", color: "#cbd5e1", marginTop: "12px" }}>This demo fingerprint is posted to /api/scans/match.</p>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "16px" }}>
              {[
                ["Scans tracked", scans.length],
                ["Top match confidence", `${selected?.confidence ?? 0}%`],
                ["Perfumes in library", perfumes.length],
                ["Backend status", apiStatus === "connected" ? "Live" : "Offline"],
              ].map(([label, value]) => (
                <div key={label} style={cardStyle()}>
                  <div style={{ color: "#64748b", fontSize: "14px" }}>{label}</div>
                  <div style={{ marginTop: "10px", fontWeight: 700, fontSize: "28px" }}>{value}</div>
                </div>
              ))}
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "20px" }}>
              <div style={cardStyle()}>
                <h3 style={{ marginTop: 0 }}>Recent scans</h3>
                {scans.map((scan) => (
                  <div key={scan.id} style={{ border: "1px solid #e5e7eb", borderRadius: "14px", padding: "14px", marginTop: "12px", display: "flex", justifyContent: "space-between" }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{scan.perfume}</div>
                      <div style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>{scan.time}</div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontWeight: 700 }}>{scan.confidence}%</div>
                      <div style={{ color: "#64748b", fontSize: "14px", marginTop: "4px" }}>{scan.status}</div>
                    </div>
                  </div>
                ))}
              </div>

              <div style={cardStyle()}>
                <h3 style={{ marginTop: 0 }}>Why this startup can work</h3>
                {[
                  "Match perfume samples to known products",
                  "Build a searchable digital scent database",
                  "Help shops compare genuine and suspicious products",
                  "Enable discovery of similar perfumes",
                ].map((item) => (
                  <div key={item} style={{ background: "#f8fafc", borderRadius: "14px", padding: "14px", marginTop: "12px" }}>{item}</div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "scan-results" && (
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "20px" }}>
            <div>
              <h2>Top match results</h2>
              {filteredPerfumes.map((item, index) => (
                <div key={item.id} style={{ ...cardStyle(), marginTop: "14px", border: index === 0 ? "2px solid #0f172a" : "1px solid #e5e7eb", cursor: "pointer" }} onClick={() => setSelected(item)}>
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "16px" }}>
                    <div>
                      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                        <span style={{ padding: "6px 10px", background: "#e2e8f0", borderRadius: "999px", fontSize: "12px" }}>{item.brand}</span>
                        <span style={{ padding: "6px 10px", background: "#f8fafc", border: "1px solid #cbd5e1", borderRadius: "999px", fontSize: "12px" }}>{item.family}</span>
                      </div>
                      <h3 style={{ marginBottom: "8px" }}>{item.name}</h3>
                      <div style={{ color: "#64748b", fontSize: "14px" }}>Top notes: {item.notes.join(", ")}</div>
                    </div>
                    <div style={{ background: "#f8fafc", borderRadius: "14px", padding: "10px 14px", minWidth: "90px", textAlign: "center", height: "fit-content" }}>
                      <div style={{ color: "#64748b", fontSize: "12px" }}>Confidence</div>
                      <div style={{ fontWeight: 700, fontSize: "20px" }}>{item.confidence}%</div>
                    </div>
                  </div>
                  <div style={{ marginTop: "16px" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "14px", marginBottom: "6px" }}>
                      <span style={{ color: "#64748b" }}>Similarity score</span>
                      <span style={{ fontWeight: 600 }}>{item.similarity}%</span>
                    </div>
                    <div style={{ width: "100%", height: "8px", background: "#e2e8f0", borderRadius: "999px" }}>
                      <div style={{ width: `${item.similarity}%`, height: "8px", background: "#0f172a", borderRadius: "999px" }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>Selected perfume</h2>
              <div style={{ background: "#0f172a", color: "#fff", borderRadius: "18px", padding: "18px" }}>
                <div style={{ color: "#cbd5e1", fontSize: "14px" }}>Best detected match</div>
                <h3 style={{ marginBottom: "8px" }}>{selected?.name}</h3>
                <div style={{ color: "#cbd5e1" }}>{selected?.brand} • {selected?.family}</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "16px" }}>
                  <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "12px", padding: "12px" }}>
                    <div style={{ fontSize: "12px", color: "#cbd5e1" }}>Confidence</div>
                    <div style={{ fontWeight: 700, fontSize: "22px", marginTop: "4px" }}>{selected?.confidence}%</div>
                  </div>
                  <div style={{ background: "rgba(255,255,255,0.08)", borderRadius: "12px", padding: "12px" }}>
                    <div style={{ fontSize: "12px", color: "#cbd5e1" }}>Similarity</div>
                    <div style={{ fontWeight: 700, fontSize: "22px", marginTop: "4px" }}>{selected?.similarity}%</div>
                  </div>
                </div>
              </div>

              <div style={{ marginTop: "16px" }}>
                <div style={{ fontWeight: 600, marginBottom: "8px" }}>Detected notes</div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {(selected?.notes || []).map((note) => (
                    <span key={note} style={{ padding: "8px 12px", background: "#f1f5f9", borderRadius: "999px", fontSize: "14px" }}>{note}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "library" && (
          <div>
            <h2>Perfume library</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "16px" }}>
              {filteredPerfumes.map((item) => (
                <div key={item.id} style={cardStyle()}>
                  <div style={{ color: "#64748b", fontSize: "14px" }}>{item.brand}</div>
                  <h3>{item.name}</h3>
                  <div style={{ color: "#64748b", fontSize: "14px", marginBottom: "12px" }}>{item.family}</div>
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    {item.notes.map((note) => (
                      <span key={note} style={{ padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: "999px", fontSize: "12px" }}>{note}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "analytics" && (
          <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: "20px" }}>
            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>Weekly scan activity</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "10px", alignItems: "end", height: "260px", marginTop: "10px" }}>
                {[35, 52, 60, 44, 68, 81, 74].map((v, i) => (
                  <div key={i} style={{ textAlign: "center" }}>
                    <div style={{ height: "220px", background: "#f1f5f9", borderRadius: "12px", display: "flex", alignItems: "end", padding: "6px" }}>
                      <div style={{ width: "100%", height: `${v}%`, background: "#0f172a", borderRadius: "10px" }} />
                    </div>
                    <div style={{ marginTop: "8px", fontSize: "12px", color: "#64748b" }}>D{i + 1}</div>
                  </div>
                ))}
              </div>
            </div>

            <div style={cardStyle()}>
              <h2 style={{ marginTop: 0 }}>System summary</h2>
              {[
                ["Backend", apiStatus === "connected" ? "Connected" : "Offline"],
                ["Library size", perfumes.length],
                ["Recent best match", `${selected?.confidence ?? 0}%`],
              ].map(([label, value]) => (
                <div key={label} style={{ background: "#f8fafc", borderRadius: "14px", padding: "14px", marginTop: "12px" }}>
                  <div style={{ color: "#64748b", fontSize: "14px" }}>{label}</div>
                  <div style={{ marginTop: "6px", fontWeight: 700, fontSize: "24px" }}>{value}</div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
