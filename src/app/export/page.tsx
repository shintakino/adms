"use client";

import React, { useEffect, useState } from "react";
import { 
  Download, 
  FileSpreadsheet, 
  Users, 
  Plane, 
  Building, 
  History, 
  Calendar, 
  CheckCircle,
  FileText,
  Clock
} from "lucide-react";
import { dataService, Pilot, CrewMember, Aircraft, Airline, Movement } from "@/services/dataService";
import ExcelJS from "exceljs";

interface ExportHistoryItem {
  id: string;
  filename: string;
  format: "xlsx" | "csv" | "pdf";
  category: string;
  recordCount: number;
  timestamp: string;
}

export default function ExportCenter() {
  const [exportType, setExportType] = useState("movements");
  const [format, setFormat] = useState<"xlsx" | "csv">("xlsx");
  const [successMsg, setSuccessMsg] = useState("");
  const [history, setHistory] = useState<ExportHistoryItem[]>([]);

  // Load datasets
  const [movements, setMovements] = useState<Movement[]>([]);
  const [pilots, setPilots] = useState<Pilot[]>([]);
  const [crew, setCrew] = useState<CrewMember[]>([]);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [airlines, setAirlines] = useState<Airline[]>([]);

  useEffect(() => {
    dataService.initialize();
    setMovements(dataService.getMovements());
    setPilots(dataService.getPilots());
    setCrew(dataService.getCrew());
    setAircraft(dataService.getAircraft());
    setAirlines(dataService.getAirlines());

    // Set mock history
    setHistory([
      { id: "ex-1", filename: "CAAP_DVO_MOVEMENTS_LOG_2026-06-26.xlsx", format: "xlsx", category: "Movements Log", recordCount: 14, timestamp: "2026-06-26 17:30" },
      { id: "ex-2", filename: "CAAP_PILOT_REGISTRY_EXPORT.xlsx", format: "xlsx", category: "Pilots Registry", recordCount: 846, timestamp: "2026-06-26 15:45" },
      { id: "ex-3", filename: "CAAP_AIRLINE_DIRECTORY_EXPORT.csv", format: "csv", category: "Airlines Directory", recordCount: 27, timestamp: "2026-06-25 11:20" },
    ]);
  }, []);

  const triggerDownload = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleExport = async (category: string) => {
    setSuccessMsg("");
    const timestampStr = new Date().toISOString().split('T')[0];
    const filename = `CAAP_${category.toUpperCase()}_EXPORT_${timestampStr}.${format}`;
    
    if (format === "xlsx") {
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("EXPORT DATA");

      // Add Headers
      let headers: string[] = [];
      let rows: any[][] = [];

      if (category === "movements") {
        headers = ["Date", "Flight ARR", "Flight DEP", "Route", "PBB Operator", "Landing", "Take-off", "Pax ARR", "Pax DEP", "Cargo (KG)"];
        rows = movements.map(m => [
          m.movementDate,
          m.flightNoArrival || "—",
          m.flightNoDeparture || "—",
          `${m.origin}-${m.destination}`,
          m.pbbOperator || "—",
          m.landingTime || "—",
          m.takeoffTime || "—",
          m.paxInAdult + m.paxInInfant,
          m.paxOutAdult + m.paxOutInfant,
          m.cargoIn + m.cargoOut
        ]);
      } else if (category === "pilots") {
        headers = ["Pilot Name", "License Number", "License Type", "Expiration Date", "Status"];
        rows = pilots.map(p => [p.fullName, p.licenseNumber, p.licenseType, p.licenseExpiry, p.status]);
      } else if (category === "crew") {
        headers = ["Full Name", "Role Badge ID", "Base Airport ID", "Status"];
        rows = crew.map(c => [c.fullName, c.role, c.badgeNumber, c.baseAirportId, c.status]);
      } else if (category === "aircraft") {
        headers = ["Registry Number", "Aircraft Type", "Airline", "Seat Capacity", "Max Cargo (KG)", "Status"];
        rows = aircraft.map(a => [a.registryNumber, a.aircraftTypeId, a.airlineId, a.maxPaxCapacity, a.maxCargoKg, a.status]);
      } else if (category === "airlines") {
        headers = ["Airline Name", "IATA", "ICAO", "Category", "Country", "Status"];
        rows = airlines.map(al => [al.name, al.iataCode, al.icaoCode, al.category, al.country, al.status]);
      }

      sheet.addRow(headers);
      rows.forEach(r => sheet.addRow(r));
      sheet.columns.forEach(col => col.width = 18);

      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
      triggerDownload(blob, filename);

      // Add to history
      setHistory(prev => [
        {
          id: "ex-" + Math.floor(Math.random() * 10000),
          filename,
          format: "xlsx",
          category: category.toUpperCase(),
          recordCount: rows.length,
          timestamp: new Date().toISOString().substring(0, 16).replace('T', ' ')
        },
        ...prev
      ]);

    } else {
      // CSV Export
      let csvContent = "";
      if (category === "movements") {
        csvContent = "Date,Flight ARR,Flight DEP,Route,PBB Operator,Landing,Take-off,Pax,Cargo\n" + 
          movements.map(m => `${m.movementDate},${m.flightNoArrival || "—"},${m.flightNoDeparture || "—"},${m.origin}-${m.destination},${m.pbbOperator || "—"},${m.landingTime || "—"},${m.takeoffTime || "—"},${m.paxInAdult + m.paxInInfant},${m.cargoIn}`).join("\n");
      } else if (category === "pilots") {
        csvContent = "Name,License,Type,Expiry,Status\n" + 
          pilots.map(p => `${p.fullName},${p.licenseNumber},${p.licenseType},${p.licenseExpiry},${p.status}`).join("\n");
      } else if (category === "crew") {
        csvContent = "Name,Role,Badge,Base,Status\n" + 
          crew.map(c => `${c.fullName},${c.role},${c.badgeNumber},${c.baseAirportId},${c.status}`).join("\n");
      } else if (category === "aircraft") {
        csvContent = "Registry,Type,Airline,Capacity,Cargo,Status\n" + 
          aircraft.map(a => `${a.registryNumber},${a.aircraftTypeId},${a.airlineId},${a.maxPaxCapacity},${a.maxCargoKg},${a.status}`).join("\n");
      } else if (category === "airlines") {
        csvContent = "Name,IATA,ICAO,Category,Country,Status\n" + 
          airlines.map(al => `${al.name},${al.iataCode},${al.icaoCode},${al.category},${al.country},${al.status}`).join("\n");
      }

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      triggerDownload(blob, filename);

      setHistory(prev => [
        {
          id: "ex-" + Math.floor(Math.random() * 10000),
          filename,
          format: "csv",
          category: category.toUpperCase(),
          recordCount: category === "movements" ? movements.length : pilots.length,
          timestamp: new Date().toISOString().substring(0, 16).replace('T', ' ')
        },
        ...prev
      ]);
    }

    setSuccessMsg(`Database records exported: ${filename}`);
    
    // Add in-app notification
    dataService.addNotification({
      type: "export_ready",
      title: "Data Export Generated",
      message: `Successfully generated and downloaded registry export: ${filename}`,
      severity: "success"
    });

    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Export Center</h2>
        <p style={{ color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>
          Export system databases, registries, and logs to formatted Excel workbooks or CSV files
        </p>
      </div>

      {/* Success feedback */}
      {successMsg && (
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem", backgroundColor: "hsla(var(--accent-emerald), 0.15)", border: "1px solid hsla(var(--accent-emerald), 0.3)", borderRadius: "var(--radius-sm)", color: "hsl(var(--accent-emerald))", fontSize: "0.85rem" }}>
          <CheckCircle size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Grid: Quick Cards Left | Custom Builder Right */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "1.5rem" }}>
        
        {/* Left Side: Quick Cards */}
        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Quick Export Registries</h3>
          
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "1.25rem" }}>
            
            {/* Movements Quick Export */}
            <div className="glass-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "160px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h4 style={{ fontSize: "1rem", fontWeight: 800 }}>Movements Log</h4>
                  <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>{movements.length} logged flight entries</p>
                </div>
                <div style={{ padding: "0.375rem", borderRadius: "var(--radius-xs)", backgroundColor: "hsla(var(--primary), 0.15)", color: "hsl(var(--primary))" }}>
                  <FileSpreadsheet size={16} />
                </div>
              </div>
              <button onClick={() => handleExport("movements")} className="btn btn-secondary" style={{ width: "100%", padding: "0.5rem", fontSize: "0.8rem", display: "flex", justifyContent: "center", gap: "0.25rem" }}>
                <Download size={14} />
                <span>Export Excel</span>
              </button>
            </div>

            {/* Pilots Quick Export */}
            <div className="glass-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "160px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h4 style={{ fontSize: "1rem", fontWeight: 800 }}>Pilots database</h4>
                  <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>{pilots.length} registered pilots</p>
                </div>
                <div style={{ padding: "0.375rem", borderRadius: "var(--radius-xs)", backgroundColor: "hsla(var(--primary), 0.15)", color: "hsl(var(--primary))" }}>
                  <Users size={16} />
                </div>
              </div>
              <button onClick={() => handleExport("pilots")} className="btn btn-secondary" style={{ width: "100%", padding: "0.5rem", fontSize: "0.8rem", display: "flex", justifyContent: "center", gap: "0.25rem" }}>
                <Download size={14} />
                <span>Export Excel</span>
              </button>
            </div>

            {/* Fleet Quick Export */}
            <div className="glass-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "160px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h4 style={{ fontSize: "1rem", fontWeight: 800 }}>Aircraft Fleet</h4>
                  <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>{aircraft.length} aircraft registries</p>
                </div>
                <div style={{ padding: "0.375rem", borderRadius: "var(--radius-xs)", backgroundColor: "hsla(var(--primary), 0.15)", color: "hsl(var(--primary))" }}>
                  <Plane size={16} />
                </div>
              </div>
              <button onClick={() => handleExport("aircraft")} className="btn btn-secondary" style={{ width: "100%", padding: "0.5rem", fontSize: "0.8rem", display: "flex", justifyContent: "center", gap: "0.25rem" }}>
                <Download size={14} />
                <span>Export Excel</span>
              </button>
            </div>

          </div>
        </div>

        {/* Right Side: Custom Export Builder */}
        <div className="glass-panel" style={{ padding: "1.5rem", height: "fit-content" }}>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1.25rem" }}>Export Configuration</h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            
            <div className="form-group">
              <label className="form-label">Database Table</label>
              <select className="form-control" value={exportType} onChange={(e) => setExportType(e.target.value)}>
                <option value="movements">Flight Movements Log</option>
                <option value="pilots">Pilots Registry</option>
                <option value="crew">Crew Registry</option>
                <option value="aircraft">Aircraft Fleet</option>
                <option value="airlines">Airlines Directory</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Export Format</label>
              <select className="form-control" value={format} onChange={(e) => setFormat(e.target.value as "xlsx" | "csv")}>
                <option value="xlsx">Excel Workbook (.xlsx)</option>
                <option value="csv">Comma-Separated Values (.csv)</option>
              </select>
            </div>

            <button onClick={() => handleExport(exportType)} className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
              <Download size={16} />
              <span>Compile & Download</span>
            </button>

          </div>
        </div>

      </div>

      {/* Export History section */}
      <div className="glass-panel" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1.25rem" }}>
          <History size={18} style={{ color: "hsl(var(--primary))" }} />
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Export Generation Logs</h3>
        </div>

        <div className="table-container">
          <table className="custom-table" style={{ fontSize: "0.85rem" }}>
            <thead>
              <tr>
                <th>Generated Filename</th>
                <th>Category</th>
                <th>Format</th>
                <th>Records Count</th>
                <th>Compiled Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id}>
                  <td style={{ fontWeight: 700, fontFamily: "monospace", color: "hsl(var(--text-secondary))" }}>{h.filename}</td>
                  <td>{h.category}</td>
                  <td><span className="badge badge-regular">{h.format.toUpperCase()}</span></td>
                  <td>{h.recordCount} rows</td>
                  <td>{h.timestamp}</td>
                  <td><span className="badge badge-arr">READY</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
