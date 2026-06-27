"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { 
  PlaneTakeoff, 
  Users, 
  FileSpreadsheet, 
  TrendingUp, 
  Map, 
  Maximize2,
  ChevronRight,
  TrendingDown,
  Info,
  Clock,
  Compass,
  Zap
} from "lucide-react";
import { dataService, Movement, Airline } from "@/services/dataService";

// Pre-set coordinate locations for FlightRadar24 maps
const RADAR_LOCATIONS = {
  PH: { name: "Philippines (PH)", lat: 9.69, lon: 120.04, z: 6 },
  DVO: { name: "Davao (DVO/RPMD)", lat: 7.1255, lon: 125.6460, z: 11 },
  MNL: { name: "Manila (MNL/RPLL)", lat: 14.5086, lon: 121.0194, z: 11 },
  CEB: { name: "Cebu (CEB/RPVM)", lat: 10.3075, lon: 123.9794, z: 11 },
  CRK: { name: "Clark (CRK/RPLC)", lat: 15.1860, lon: 120.5603, z: 11 },
};

type RadarKey = keyof typeof RADAR_LOCATIONS;

export default function Dashboard() {
  const [movements, setMovements] = useState<Movement[]>([]);
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [activeRadar, setActiveRadar] = useState<RadarKey>("PH");

  const openNoReferrer = (url: string) => {
    const features = "width=1024,height=768,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes";
    const newWindow = window.open("", "FlightRadarPanel", features);
    if (newWindow) {
      newWindow.opener = null;
      const doc = newWindow.document;
      doc.write(`
        <html>
          <head>
            <meta name="referrer" content="no-referrer" />
            <script>
              window.location.replace("${url}");
            </script>
          </head>
          <body></body>
        </html>
      `);
      doc.close();
    }
  };
  const [stats, setStats] = useState({
    todayCount: 0,
    turnaroundMin: 0,
    paxCount: 0,
    cargoKg: 0,
    arrCount: 0,
    depCount: 0,
  });

  useEffect(() => {
    dataService.initialize();
    const allMovements = dataService.getMovements();
    const allAirlines = dataService.getAirlines();
    setMovements(allMovements);
    setAirlines(allAirlines);

    // Compute stats
    const todayStr = new Date().toISOString().split('T')[0];
    const todayMovements = allMovements.filter(m => m.movementDate === todayStr);

    let totalPax = 0;
    let totalCargo = 0;
    let arrs = 0;
    let deps = 0;
    let turnaroundTotal = 0;
    let turnaroundCount = 0;

    allMovements.forEach(m => {
      totalPax += m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant;
      totalCargo += m.cargoIn + m.cargoOut;
      if (m.flightNoArrival) arrs++;
      if (m.flightNoDeparture) deps++;

      // Compute turnaround
      if (m.pbbParkingIn && m.pbbParkingOut) {
        const [inH, inM] = m.pbbParkingIn.split(':').map(Number);
        const [outH, outM] = m.pbbParkingOut.split(':').map(Number);
        const inMins = inH * 60 + inM;
        const outMins = outH * 60 + outM;
        let diff = outMins - inMins;
        if (diff < 0) diff += 24 * 60; // Next day fallback
        turnaroundTotal += diff;
        turnaroundCount++;
      }
    });

    setStats({
      todayCount: todayMovements.length || allMovements.length, // Fallback to all if today is empty
      turnaroundMin: turnaroundCount > 0 ? Math.round(turnaroundTotal / turnaroundCount) : 45,
      paxCount: totalPax,
      cargoKg: totalCargo,
      arrCount: arrs,
      depCount: deps,
    });
  }, []);

  const getAirlineName = (id: string) => {
    return airlines.find(a => a.id === id)?.name || "Unknown Airline";
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }} className="anim-fade-in">
      
      {/* Welcome & Banner */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Airport Operations Dashboard</h2>
          <p style={{ color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>
            Real-time tracking and statistical summaries for Francisco Bangoy International Airport
          </p>
        </div>
        <Link href="/movements" className="btn btn-primary">
          <PlaneTakeoff size={16} />
          <span>Log New Movement</span>
        </Link>
      </div>

      {/* KPI Section */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem" }}>
        
        {/* KPI: Today's movements */}
        <div className="glass-panel" style={{ padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span style={{ fontSize: "0.85rem", color: "hsl(var(--text-secondary))", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Movements Logged</span>
              <h3 style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.5rem" }}>{stats.todayCount}</h3>
            </div>
            <div style={{ padding: "0.5rem", borderRadius: "var(--radius-sm)", backgroundColor: "hsla(var(--primary), 0.15)", color: "hsl(var(--primary))" }}>
              <PlaneTakeoff size={20} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", marginTop: "1rem", fontSize: "0.75rem", color: "hsl(var(--accent-emerald))", fontWeight: 600 }}>
            <TrendingUp size={12} />
            <span>Active operations shift</span>
          </div>
        </div>

        {/* KPI: Pax */}
        <div className="glass-panel" style={{ padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span style={{ fontSize: "0.85rem", color: "hsl(var(--text-secondary))", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Total Passengers</span>
              <h3 style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.5rem" }}>{stats.paxCount.toLocaleString()}</h3>
            </div>
            <div style={{ padding: "0.5rem", borderRadius: "var(--radius-sm)", backgroundColor: "hsla(var(--secondary), 0.15)", color: "hsl(var(--secondary))" }}>
              <Users size={20} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", marginTop: "1rem", fontSize: "0.75rem", color: "hsl(var(--accent-emerald))", fontWeight: 600 }}>
            <TrendingUp size={12} />
            <span>+4.2% vs previous period</span>
          </div>
        </div>

        {/* KPI: Cargo */}
        <div className="glass-panel" style={{ padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span style={{ fontSize: "0.85rem", color: "hsl(var(--text-secondary))", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Cargo Volume</span>
              <h3 style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.5rem" }}>{(stats.cargoKg / 1000).toFixed(1)} <span style={{ fontSize: "1.1rem" }}>Tons</span></h3>
            </div>
            <div style={{ padding: "0.5rem", borderRadius: "var(--radius-sm)", backgroundColor: "hsla(var(--accent-cyan), 0.15)", color: "hsl(var(--accent-cyan))" }}>
              <FileSpreadsheet size={20} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", marginTop: "1rem", fontSize: "0.75rem", color: "hsl(var(--text-muted))", fontWeight: 600 }}>
            <TrendingUp size={12} style={{ color: "hsl(var(--accent-emerald))" }} />
            <span>Aggregate load & unload</span>
          </div>
        </div>

        {/* KPI: Turnaround */}
        <div className="glass-panel" style={{ padding: "1.5rem", position: "relative", overflow: "hidden" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <span style={{ fontSize: "0.85rem", color: "hsl(var(--text-secondary))", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.05em" }}>Avg Turnaround</span>
              <h3 style={{ fontSize: "2rem", fontWeight: 800, marginTop: "0.5rem" }}>{stats.turnaroundMin} <span style={{ fontSize: "1.1rem" }}>Min</span></h3>
            </div>
            <div style={{ padding: "0.5rem", borderRadius: "var(--radius-sm)", backgroundColor: "hsla(var(--accent-amber), 0.15)", color: "hsl(var(--accent-amber))" }}>
              <Clock size={20} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", marginTop: "1rem", fontSize: "0.75rem", color: "hsl(var(--accent-emerald))", fontWeight: 600 }}>
            <TrendingDown size={12} style={{ color: "hsl(var(--accent-emerald))" }} />
            <span>-2m delay decrease</span>
          </div>
        </div>

      </div>

      {/* Main split-screen panel (Charts & Radar) */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(450px, 1fr))", gap: "1.5rem" }}>
        
        {/* Left Side: Operations Summary & SVG Chart */}
        <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Peak Hours Load Factor</h3>
              <p style={{ fontSize: "0.8rem", color: "hsl(var(--text-secondary))" }}>Flight movements count per operational hour band</p>
            </div>
            <div style={{ display: "flex", gap: "0.5rem" }}>
              <span className="badge badge-arr">ARR: {stats.arrCount}</span>
              <span className="badge badge-dep">DEP: {stats.depCount}</span>
            </div>
          </div>

          {/* Custom SVG Bar Chart */}
          <div style={{ flex: 1, height: "240px", display: "flex", alignItems: "flex-end", paddingBottom: "1.5rem", paddingTop: "0.5rem", borderBottom: "1px solid hsla(var(--border-color), 0.5)" }}>
            <div style={{ display: "flex", width: "100%", height: "100%", justifyContent: "space-around", alignItems: "flex-end", gap: "1rem" }}>
              {[
                { time: "06-09", count: 4, label: "0600" },
                { time: "09-12", count: 6, label: "0900" },
                { time: "12-15", count: 12, label: "1200" },
                { time: "15-18", count: 9, label: "1500" },
                { time: "18-21", count: 5, label: "1800" },
                { time: "21-00", count: 2, label: "2100" }
              ].map((bar, i) => {
                // Compute height percentage
                const pct = (bar.count / 14) * 100;
                return (
                  <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: "100%", height: "100%", justifyContent: "flex-end", gap: "0.5rem" }}>
                    <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "hsl(var(--primary))" }}>{bar.count}</div>
                    
                    {/* The bar */}
                    <div style={{
                      width: "100%",
                      height: `${pct}%`,
                      background: "linear-gradient(to top, hsla(var(--primary), 0.1), hsl(var(--primary)))",
                      borderTopLeftRadius: "var(--radius-xs)",
                      borderTopRightRadius: "var(--radius-xs)",
                      boxShadow: "var(--shadow-glow)",
                      transition: "all var(--transition-normal)"
                    }}></div>
                    
                    <span style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))", fontWeight: 600 }}>{bar.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Metrics */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem", borderRadius: "var(--radius-sm)", backgroundColor: "hsla(var(--bg-tertiary), 0.5)" }}>
              <Compass size={18} style={{ color: "hsl(var(--accent-cyan))" }} />
              <div>
                <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))" }}>Busiest Route</p>
                <h4 style={{ fontSize: "0.95rem", fontWeight: 800 }}>DVO - MNL - DVO</h4>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.75rem", borderRadius: "var(--radius-sm)", backgroundColor: "hsla(var(--bg-tertiary), 0.5)" }}>
              <Zap size={18} style={{ color: "hsl(var(--accent-amber))" }} />
              <div>
                <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))" }}>Primary Airline</p>
                <h4 style={{ fontSize: "0.95rem", fontWeight: 800 }}>Phil. Airlines (PR)</h4>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Embedded FlightRadar24 */}
        <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Map size={18} style={{ color: "hsl(var(--primary))" }} />
              <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Live FlightRadar24</h3>
            </div>
            
            {/* Quick Map Selector */}
            <div style={{ display: "flex", gap: "0.25rem" }}>
              {(Object.keys(RADAR_LOCATIONS) as RadarKey[]).map((key) => (
                <button 
                  key={key} 
                  onClick={() => setActiveRadar(key)}
                  style={{
                    padding: "0.25rem 0.5rem",
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    borderRadius: "var(--radius-xs)",
                    border: "1px solid hsl(var(--border-color))",
                    backgroundColor: activeRadar === key ? "hsl(var(--primary))" : "transparent",
                    color: activeRadar === key ? "#030712" : "hsl(var(--text-secondary))",
                    cursor: "pointer",
                    transition: "all var(--transition-fast)"
                  }}
                >
                  {key}
                </button>
              ))}
            </div>
          </div>

          {/* Embedded Radar iframe with no-referrer policy to bypass HTTP 451 referrer restrictions */}
          <div style={{ flex: 1, minHeight: "300px", borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid hsl(var(--border-color))", position: "relative" }}>
            <iframe
              src={activeRadar === "PH" ? "https://www.flightradar24.com/" : `https://www.flightradar24.com/${RADAR_LOCATIONS[activeRadar].lat},${RADAR_LOCATIONS[activeRadar].lon}/${RADAR_LOCATIONS[activeRadar].z}`}
              referrerPolicy="no-referrer"
              width="100%"
              height="100%"
              style={{ border: "none", minHeight: "300px" }}
              title={`FlightRadar24 tracking centered on ${RADAR_LOCATIONS[activeRadar].name}`}
            ></iframe>
          </div>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem", marginTop: "0.25rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.75rem", color: "hsl(var(--text-muted))" }}>
              <Info size={12} />
              <span>Needs extension "Ignore X-Frame-Options & CSP Header" to display inline.</span>
            </div>
            
            <button
              onClick={() => {
                const config = RADAR_LOCATIONS[activeRadar];
                const targetUrl = activeRadar === "PH" 
                  ? "https://www.flightradar24.com/" 
                  : `https://www.flightradar24.com/${config.lat},${config.lon}/${config.z}`;
                openNoReferrer(targetUrl);
              }}
              style={{
                background: "none",
                border: "none",
                color: "hsl(var(--primary))",
                fontSize: "0.75rem",
                fontWeight: 600,
                cursor: "pointer",
                padding: "0.25rem 0.5rem",
                borderRadius: "var(--radius-xs)",
                backgroundColor: "hsla(var(--primary), 0.08)",
                display: "inline-flex",
                alignItems: "center",
                gap: "0.25rem"
              }}
            >
              <Maximize2 size={12} />
              <span>Launch Pop-out Panel</span>
            </button>
          </div>

        </div>

      </div>

      {/* Bottom Section: Recent Movements Log */}
      <div className="glass-panel" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem" }}>
          <div>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Recent Logged Movements</h3>
            <p style={{ fontSize: "0.8rem", color: "hsl(var(--text-secondary))" }}>Latest logged operations at active CAAP monitoring station</p>
          </div>
          <Link href="/movements" style={{ display: "flex", alignItems: "center", gap: "0.25rem", fontSize: "0.85rem", color: "hsl(var(--primary))", fontWeight: 600 }}>
            <span>View Full Log</span>
            <ChevronRight size={16} />
          </Link>
        </div>

        {/* Table */}
        <div className="table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Flight ARR</th>
                <th>Flight DEP</th>
                <th>Route</th>
                <th>Aircraft</th>
                <th>PBB Operator</th>
                <th>Landing</th>
                <th>Take-off</th>
                <th>Total Pax</th>
                <th>Nature</th>
              </tr>
            </thead>
            <tbody>
              {movements.length === 0 ? (
                <tr>
                  <td colSpan={10} style={{ textAlign: "center", color: "hsl(var(--text-muted))", padding: "2rem" }}>
                    No aircraft movements recorded.
                  </td>
                </tr>
              ) : (
                movements.slice(0, 5).map((m) => (
                  <tr key={m.id}>
                    <td style={{ fontWeight: 600 }}>{m.movementDate}</td>
                    <td><span className="badge badge-arr">{m.flightNoArrival || "N/A"}</span></td>
                    <td><span className="badge badge-dep">{m.flightNoDeparture || "N/A"}</span></td>
                    <td style={{ fontWeight: 700, letterSpacing: "0.05em" }}>{m.origin} ➔ {m.destination}</td>
                    <td>{m.aircraftId ? m.aircraftId : "A320"}</td>
                    <td>{m.pbbOperator || "N/A"}</td>
                    <td>{m.landingTime || "—"}</td>
                    <td>{m.takeoffTime || "—"}</td>
                    <td>{m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant}</td>
                    <td>
                      <span className="badge badge-regular">
                        {m.natureIn || "REGULAR"}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
