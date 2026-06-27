"use client";

import React, { useEffect, useState } from "react";
import { 
  Users, 
  Plane, 
  User, 
  Building, 
  Plus, 
  Search, 
  Trash2, 
  ShieldAlert,
  FileSpreadsheet,
  Check
} from "lucide-react";
import { dataService, Pilot, CrewMember, Aircraft, Airline, Airport, AircraftType } from "@/services/dataService";

type TabKey = "pilots" | "crew" | "aircraft" | "airlines";

export default function Registries() {
  const [activeTab, setActiveTab] = useState<TabKey>("pilots");
  const [searchVal, setSearchVal] = useState("");

  // Master lists
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [airports, setAirports] = useState<Airport[]>([]);
  const [aircraftTypes, setAircraftTypes] = useState<AircraftType[]>([]);

  // Sliding Form Visibility
  const [showAddForm, setShowAddForm] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  // Input states
  const [pilotForm, setPilotForm] = useState({ fullName: "", licenseNumber: "", licenseType: "ATP", licenseExpiry: "", airlineId: "", contactNumber: "", notes: "" });
  const [crewForm, setCrewForm] = useState({ fullName: "", role: "Cabin Crew Lead", badgeNumber: "", airlineId: "", baseAirportId: "", contactNumber: "" });
  const [aircraftForm, setAircraftForm] = useState({ registryNumber: "", aircraftTypeId: "", airlineId: "", maxPaxCapacity: 180, maxCargoKg: 2500, yearOfManufacture: 2020 });
  const [airlineForm, setAirlineForm] = useState({ name: "", iataCode: "", icaoCode: "", category: "Domestic", country: "Philippines", contactEmail: "", contactPhone: "", address: "" });

  const loadData = () => {
    setPilots(dataService.getPilots());
    setCrew(dataService.getCrew());
    setAircraft(dataService.getAircraft());
    setAirlines(dataService.getAirlines());
    setAirports(dataService.getAirports());
    setAircraftTypes(dataService.getAircraftTypes());
  };

  useEffect(() => {
    dataService.initialize();
    loadData();
  }, []);

  const getAirlineName = (id: string) => {
    return airlines.find(a => a.id === id)?.name || "Unknown Airline";
  };

  const getAirportName = (id: string) => {
    return airports.find(a => a.id === id)?.iataCode || "N/A";
  };

  const getAircraftTypeName = (id: string) => {
    return aircraftTypes.find(t => t.id === id)?.typeCode || "N/A";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMsg("");

    if (activeTab === "pilots") {
      if (!pilotForm.fullName || !pilotForm.licenseNumber || !pilotForm.airlineId) return;
      dataService.addPilot({
        fullName: pilotForm.fullName,
        licenseNumber: pilotForm.licenseNumber,
        licenseType: pilotForm.licenseType,
        licenseExpiry: pilotForm.licenseExpiry || "2028-12-31",
        airlineId: pilotForm.airlineId,
        contactNumber: pilotForm.contactNumber,
        notes: pilotForm.notes,
        status: "active"
      });
      setPilotForm({ fullName: "", licenseNumber: "", licenseType: "ATP", licenseExpiry: "", airlineId: "", contactNumber: "", notes: "" });
      setSuccessMsg("Pilot successfully registered!");
    } else if (activeTab === "crew") {
      if (!crewForm.fullName || !crewForm.badgeNumber || !crewForm.airlineId) return;
      dataService.addCrew({
        fullName: crewForm.fullName,
        role: crewForm.role,
        badgeNumber: crewForm.badgeNumber,
        airlineId: crewForm.airlineId,
        baseAirportId: crewForm.baseAirportId || airports[0]?.id || "ap-1",
        status: "active"
      });
      setCrewForm({ fullName: "", role: "Cabin Crew Lead", badgeNumber: "", airlineId: "", baseAirportId: "", contactNumber: "" });
      setSuccessMsg("Crew member successfully registered!");
    } else if (activeTab === "aircraft") {
      if (!aircraftForm.registryNumber || !aircraftForm.aircraftTypeId || !aircraftForm.airlineId) return;
      dataService.addAircraft({
        registryNumber: aircraftForm.registryNumber,
        aircraftTypeId: aircraftForm.aircraftTypeId,
        airlineId: aircraftForm.airlineId,
        maxPaxCapacity: Number(aircraftForm.maxPaxCapacity) || 180,
        maxCargoKg: Number(aircraftForm.maxCargoKg) || 2500,
        yearOfManufacture: Number(aircraftForm.yearOfManufacture) || 2020,
        status: "active"
      });
      setAircraftForm({ registryNumber: "", aircraftTypeId: "", airlineId: "", maxPaxCapacity: 180, maxCargoKg: 2500, yearOfManufacture: 2020 });
      setSuccessMsg("Aircraft successfully registered to fleet!");
    } else if (activeTab === "airlines") {
      if (!airlineForm.name || !airlineForm.iataCode) return;
      dataService.addAirline({
        name: airlineForm.name,
        iataCode: airlineForm.iataCode,
        icaoCode: airlineForm.icaoCode || airlineForm.iataCode + "X",
        category: airlineForm.category,
        country: airlineForm.country,
        contactEmail: airlineForm.contactEmail,
        contactPhone: airlineForm.contactPhone,
        address: airlineForm.address
      });
      setAirlineForm({ name: "", iataCode: "", icaoCode: "", category: "Domestic", country: "Philippines", contactEmail: "", contactPhone: "", address: "" });
      setSuccessMsg("New Airline Company registered!");
    }

    loadData();
    setShowAddForm(false);
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  // Search Logic
  const filteredPilots = pilots.filter(p => 
    p.fullName.toLowerCase().includes(searchVal.toLowerCase()) || 
    p.licenseNumber.toLowerCase().includes(searchVal.toLowerCase())
  );

  const filteredCrew = crew.filter(c => 
    c.fullName.toLowerCase().includes(searchVal.toLowerCase()) || 
    c.badgeNumber.toLowerCase().includes(searchVal.toLowerCase())
  );

  const filteredAircraft = aircraft.filter(a => 
    a.registryNumber.toLowerCase().includes(searchVal.toLowerCase())
  );

  const filteredAirlines = airlines.filter(al => 
    al.name.toLowerCase().includes(searchVal.toLowerCase()) ||
    al.iataCode.toLowerCase().includes(searchVal.toLowerCase())
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      
      {/* Page Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <h2 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Systems registries</h2>
          <p style={{ color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>
            Manage pilots, crew members, aircraft fleet database, and airlines
          </p>
        </div>
        
        <button className="btn btn-primary" onClick={() => setShowAddForm(true)}>
          <Plus size={16} />
          <span>Add New Registry</span>
        </button>
      </div>

      {/* Seeding success alert */}
      {successMsg && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem", backgroundColor: "hsla(var(--accent-emerald), 0.15)", border: "1px solid hsla(var(--accent-emerald), 0.3)", borderRadius: "var(--radius-sm)", color: "hsl(var(--accent-emerald))", fontSize: "0.85rem" }}>
          <Check size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Tabs list */}
      <div style={{ display: "flex", borderBottom: "1px solid hsl(var(--border-color))", gap: "1rem" }}>
        {[
          { key: "pilots", label: "Pilots Registry", icon: User },
          { key: "crew", label: "Crew Registry", icon: Users },
          { key: "aircraft", label: "Aircraft Fleet", icon: Plane },
          { key: "airlines", label: "Airline Directory", icon: Building },
        ].map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.key;
          return (
            <button
              key={t.key}
              onClick={() => {
                setActiveTab(t.key as TabKey);
                setSearchVal("");
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "1rem 0.5rem",
                background: "none",
                border: "none",
                fontSize: "0.95rem",
                fontWeight: isActive ? 700 : 500,
                color: isActive ? "hsl(var(--primary))" : "hsl(var(--text-secondary))",
                borderBottom: isActive ? "2px solid hsl(var(--primary))" : "2px solid transparent",
                cursor: "pointer",
                transition: "all var(--transition-fast)"
              }}
            >
              <Icon size={16} />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Search Header Bar */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", width: "320px" }}>
          <Search size={16} style={{ position: "absolute", left: "0.75rem", color: "hsl(var(--text-muted))" }} />
          <input 
            type="text" 
            placeholder={`Search ${activeTab}...`} 
            className="form-control"
            style={{ paddingLeft: "2.25rem", width: "100%", paddingBottom: "0.5rem", paddingTop: "0.5rem" }}
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
          />
        </div>
      </div>

      {/* Slide-out Add Form */}
      {showAddForm && (
        <div style={{
          position: "fixed",
          top: 0,
          right: 0,
          bottom: 0,
          width: "420px",
          backgroundColor: "hsl(var(--bg-secondary))",
          borderLeft: "1px solid hsl(var(--border-color))",
          boxShadow: "var(--shadow-lg)",
          zIndex: 100,
          padding: "2rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem"
        }} className="anim-slide-up">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Register New {activeTab.slice(0, -1).toUpperCase()}</h3>
            <button 
              onClick={() => setShowAddForm(false)}
              style={{ background: "none", border: "none", color: "hsl(var(--text-muted))", cursor: "pointer", fontSize: "1rem" }}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem", flex: 1, overflowY: "auto" }}>
            
            {/* Tab-specific Forms */}
            {activeTab === "pilots" && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" placeholder="e.g. ACOSTA, RAMON" value={pilotForm.fullName} onChange={(e) => setPilotForm({ ...pilotForm, fullName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">License Number</label>
                  <input type="text" className="form-control" placeholder="e.g. CAAP-PL-91220" value={pilotForm.licenseNumber} onChange={(e) => setPilotForm({ ...pilotForm, licenseNumber: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">License Type</label>
                  <select className="form-control" value={pilotForm.licenseType} onChange={(e) => setPilotForm({ ...pilotForm, licenseType: e.target.value })}>
                    <option value="ATP">ATP (Airline Transport Pilot)</option>
                    <option value="CPL">CPL (Commercial Pilot)</option>
                    <option value="PPL">PPL (Private Pilot)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Airline Employer</label>
                  <select className="form-control" value={pilotForm.airlineId} onChange={(e) => setPilotForm({ ...pilotForm, airlineId: e.target.value })} required>
                    <option value="">Select airline...</option>
                    {airlines.map(al => (
                      <option key={al.id} value={al.id}>{al.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Contact Phone</label>
                  <input type="text" className="form-control" placeholder="+63 917..." value={pilotForm.contactNumber} onChange={(e) => setPilotForm({ ...pilotForm, contactNumber: e.target.value })} />
                </div>
              </>
            )}

            {activeTab === "crew" && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input type="text" className="form-control" placeholder="e.g. DE LA CRUZ, JUAN" value={crewForm.fullName} onChange={(e) => setCrewForm({ ...crewForm, fullName: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Role</label>
                  <select className="form-control" value={crewForm.role} onChange={(e) => setCrewForm({ ...crewForm, role: e.target.value })}>
                    <option value="Cabin Crew Lead">Cabin Crew Lead</option>
                    <option value="Flight Attendant">Flight Attendant</option>
                    <option value="Purser">Purser</option>
                    <option value="Flight Engineer">Flight Engineer</option>
                    <option value="Loadmaster">Loadmaster</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Badge / Badge ID</label>
                  <input type="text" className="form-control" placeholder="Badge Number" value={crewForm.badgeNumber} onChange={(e) => setCrewForm({ ...crewForm, badgeNumber: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Airline Company</label>
                  <select className="form-control" value={crewForm.airlineId} onChange={(e) => setCrewForm({ ...crewForm, airlineId: e.target.value })} required>
                    <option value="">Select airline...</option>
                    {airlines.map(al => (
                      <option key={al.id} value={al.id}>{al.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Base Airport</label>
                  <select className="form-control" value={crewForm.baseAirportId} onChange={(e) => setCrewForm({ ...crewForm, baseAirportId: e.target.value })} required>
                    <option value="">Select airport...</option>
                    {airports.map(ap => (
                      <option key={ap.id} value={ap.id}>{ap.name} ({ap.iataCode})</option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {activeTab === "aircraft" && (
              <>
                <div className="form-group">
                  <label className="form-label">Registry Number</label>
                  <input type="text" className="form-control" placeholder="e.g. RP-C3224" value={aircraftForm.registryNumber} onChange={(e) => setAircraftForm({ ...aircraftForm, registryNumber: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Aircraft Type Model</label>
                  <select className="form-control" value={aircraftForm.aircraftTypeId} onChange={(e) => setAircraftForm({ ...aircraftForm, aircraftTypeId: e.target.value })} required>
                    <option value="">Select type...</option>
                    {aircraftTypes.map(t => (
                      <option key={t.id} value={t.id}>{t.typeCode} ({t.manufacturer} {t.model})</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Operating Airline</label>
                  <select className="form-control" value={aircraftForm.airlineId} onChange={(e) => setAircraftForm({ ...aircraftForm, airlineId: e.target.value })} required>
                    <option value="">Select airline...</option>
                    {airlines.map(al => (
                      <option key={al.id} value={al.id}>{al.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Max Seating Capacity</label>
                  <input type="number" className="form-control" value={aircraftForm.maxPaxCapacity} onChange={(e) => setAircraftForm({ ...aircraftForm, maxPaxCapacity: Number(e.target.value) })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Year of Manufacture</label>
                  <input type="number" className="form-control" value={aircraftForm.yearOfManufacture} onChange={(e) => setAircraftForm({ ...aircraftForm, yearOfManufacture: Number(e.target.value) })} />
                </div>
              </>
            )}

            {activeTab === "airlines" && (
              <>
                <div className="form-group">
                  <label className="form-label">Airline Company Name</label>
                  <input type="text" className="form-control" placeholder="e.g. Philippine Airlines" value={airlineForm.name} onChange={(e) => setAirlineForm({ ...airlineForm, name: e.target.value })} required />
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                  <div className="form-group">
                    <label className="form-label">IATA Code</label>
                    <input type="text" className="form-control" placeholder="PR" maxLength={2} value={airlineForm.iataCode} onChange={(e) => setAirlineForm({ ...airlineForm, iataCode: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">ICAO Code</label>
                    <input type="text" className="form-control" placeholder="PAL" maxLength={3} value={airlineForm.icaoCode} onChange={(e) => setAirlineForm({ ...airlineForm, icaoCode: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Operating Category</label>
                  <select className="form-control" value={airlineForm.category} onChange={(e) => setAirlineForm({ ...airlineForm, category: e.target.value })}>
                    <option value="Domestic">Domestic</option>
                    <option value="International">International</option>
                    <option value="Cargo">Cargo</option>
                    <option value="Charter">Charter</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Primary Country</label>
                  <input type="text" className="form-control" value={airlineForm.country} onChange={(e) => setAirlineForm({ ...airlineForm, country: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Primary Email Contact</label>
                  <input type="email" className="form-control" placeholder="ops@airline.com" value={airlineForm.contactEmail} onChange={(e) => setAirlineForm({ ...airlineForm, contactEmail: e.target.value })} />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
              Log Registry Item
            </button>

          </form>
        </div>
      )}

      {/* Main Registries Tables */}
      <div className="glass-panel" style={{ padding: "1.5rem" }}>
        
        {/* Active Tab: Pilots */}
        {activeTab === "pilots" && (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Pilot Name</th>
                  <th>License Number</th>
                  <th>License Type</th>
                  <th>Expiration Date</th>
                  <th>Airline Employer</th>
                  <th>Contact Number</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredPilots.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "hsl(var(--text-muted))", padding: "2rem" }}>No pilots found matching query.</td>
                  </tr>
                ) : (
                  filteredPilots.map((p) => (
                    <tr key={p.id}>
                      <td style={{ fontWeight: 700 }}>{p.fullName}</td>
                      <td><code>{p.licenseNumber}</code></td>
                      <td><span className="badge badge-regular">{p.licenseType}</span></td>
                      <td>{p.licenseExpiry}</td>
                      <td>{getAirlineName(p.airlineId)}</td>
                      <td>{p.contactNumber || "—"}</td>
                      <td><span className="badge badge-arr">{p.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Active Tab: Crew */}
        {activeTab === "crew" && (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Assigned Role</th>
                  <th>Badge ID</th>
                  <th>Airline Employer</th>
                  <th>Base Station</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredCrew.length === 0 ? (
                  <tr>
                    <td colSpan={6} style={{ textAlign: "center", color: "hsl(var(--text-muted))", padding: "2rem" }}>No crew members found matching query.</td>
                  </tr>
                ) : (
                  filteredCrew.map((c) => (
                    <tr key={c.id}>
                      <td style={{ fontWeight: 700 }}>{c.fullName}</td>
                      <td>{c.role}</td>
                      <td><code>{c.badgeNumber}</code></td>
                      <td>{getAirlineName(c.airlineId)}</td>
                      <td>{getAirportName(c.baseAirportId)}</td>
                      <td><span className="badge badge-arr">{c.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Active Tab: Aircraft */}
        {activeTab === "aircraft" && (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Registry Number</th>
                  <th>Aircraft Model</th>
                  <th>Operating Airline</th>
                  <th>Max Seat Capacity</th>
                  <th>Max Cargo Load</th>
                  <th>Year of Mfg</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAircraft.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "hsl(var(--text-muted))", padding: "2rem" }}>No fleet registries found matching query.</td>
                  </tr>
                ) : (
                  filteredAircraft.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 700, color: "hsl(var(--primary))" }}>{a.registryNumber}</td>
                      <td>{getAircraftTypeName(a.aircraftTypeId)}</td>
                      <td>{getAirlineName(a.airlineId)}</td>
                      <td>{a.maxPaxCapacity} Seats</td>
                      <td>{a.maxCargoKg} KGS</td>
                      <td>{a.yearOfManufacture}</td>
                      <td><span className="badge badge-arr">{a.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Active Tab: Airlines */}
        {activeTab === "airlines" && (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>Airline Name</th>
                  <th>IATA Code</th>
                  <th>ICAO Code</th>
                  <th>Category</th>
                  <th>Country</th>
                  <th>Primary Contact</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredAirlines.length === 0 ? (
                  <tr>
                    <td colSpan={7} style={{ textAlign: "center", color: "hsl(var(--text-muted))", padding: "2rem" }}>No airline directories found matching query.</td>
                  </tr>
                ) : (
                  filteredAirlines.map((al) => (
                    <tr key={al.id}>
                      <td style={{ fontWeight: 700 }}>{al.name}</td>
                      <td><span className="badge badge-regular">{al.iataCode}</span></td>
                      <td><code>{al.icaoCode}</code></td>
                      <td><span className="badge badge-warning">{al.category}</span></td>
                      <td>{al.country}</td>
                      <td>{al.contactEmail || "—"}</td>
                      <td><span className="badge badge-arr">{al.status}</span></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

      </div>

    </div>
  );
}
