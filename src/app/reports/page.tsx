"use client";

import React, { useEffect, useState } from "react";
import { 
  FileText, 
  Calendar, 
  FileSpreadsheet, 
  Download, 
  Printer, 
  RefreshCw,
  Building,
  CheckCircle,
  AlertTriangle
} from "lucide-react";
import { dataService, Movement, Airline } from "@/services/dataService";
import ExcelJS from "exceljs";

type ReportType = "daily" | "monthly" | "yearly" | "airline-summary";

export default function Reports() {
  const [reportType, setReportType] = useState<ReportType>("daily");
  
  // Date parameter states
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7)); // YYYY-MM
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  const [selectedAirlineId, setSelectedAirlineId] = useState("");

  // Master lists
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [movements, setMovements] = useState<Movement[]>([]);
  const [reportData, setReportData] = useState<any>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    dataService.initialize();
    setAirlines(dataService.getAirlines());
    setMovements(dataService.getMovements());
  }, []);

  // Compute and compile the report details
  const handleGenerateReport = () => {
    setIsGenerating(true);
    setMsg("");
    
    // Simulate generation latency
    setTimeout(() => {
      const allMovements = dataService.getMovements();
      
      if (reportType === "daily") {
        // Daily Report compiled details
        const filtered = allMovements.filter(m => m.movementDate === selectedDate);
        
        let totalPaxIn = 0;
        let totalPaxOut = 0;
        let totalCargoIn = 0;
        let totalCargoOut = 0;
        const natureCount: Record<string, { arr: number, dep: number }> = {};

        filtered.forEach(m => {
          totalPaxIn += m.paxInAdult + m.paxInInfant;
          totalPaxOut += m.paxOutAdult + m.paxOutInfant;
          totalCargoIn += m.cargoIn;
          totalCargoOut += m.cargoOut;

          // ARR
          if (m.flightNoArrival && m.natureIn) {
            if (!natureCount[m.natureIn]) natureCount[m.natureIn] = { arr: 0, dep: 0 };
            natureCount[m.natureIn].arr++;
          }
          // DEP
          if (m.flightNoDeparture && m.natureOut) {
            if (!natureCount[m.natureOut]) natureCount[m.natureOut] = { arr: 0, dep: 0 };
            natureCount[m.natureOut].dep++;
          }
        });

        setReportData({
          type: "daily",
          title: `Daily Aircraft Movement Summary Report`,
          subtitle: `Date: ${selectedDate} | Francisco Bangoy International Airport (DVO)`,
          date: selectedDate,
          movements: filtered,
          totals: {
            arrCount: filtered.filter(m => m.flightNoArrival).length,
            depCount: filtered.filter(m => m.flightNoDeparture).length,
            paxIn: totalPaxIn,
            paxOut: totalPaxOut,
            cargoIn: totalCargoIn,
            cargoOut: totalCargoOut,
          },
          natureCount
        });
      } else if (reportType === "monthly") {
        // Monthly Report compiled details
        const filtered = allMovements.filter(m => m.movementDate.startsWith(selectedMonth));
        
        // Group by day of month
        const dailyTotals: Record<string, { count: number, pax: number, cargo: number }> = {};
        let totalPax = 0;
        let totalCargo = 0;

        filtered.forEach(m => {
          const date = m.movementDate;
          const pax = m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant;
          const cargo = m.cargoIn + m.cargoOut;

          if (!dailyTotals[date]) dailyTotals[date] = { count: 0, pax: 0, cargo: 0 };
          dailyTotals[date].count++;
          dailyTotals[date].pax += pax;
          dailyTotals[date].cargo += cargo;

          totalPax += pax;
          totalCargo += cargo;
        });

        setReportData({
          type: "monthly",
          title: `Monthly Aircraft Movement Report`,
          subtitle: `Period: ${selectedMonth} | Francisco Bangoy International Airport (DVO)`,
          month: selectedMonth,
          dailyTotals,
          totals: {
            movements: filtered.length,
            pax: totalPax,
            cargo: totalCargo,
            avgDaily: Math.round(filtered.length / 30) || 0
          }
        });
      } else if (reportType === "yearly") {
        // Yearly Report compiled details
        const filtered = allMovements.filter(m => m.movementDate.startsWith(selectedYear));
        
        // Group by month
        const monthlyTotals: Record<string, { count: number, pax: number, cargo: number }> = {};
        let totalPax = 0;
        let totalCargo = 0;

        filtered.forEach(m => {
          const monthKey = m.movementDate.substring(0, 7); // YYYY-MM
          const pax = m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant;
          const cargo = m.cargoIn + m.cargoOut;

          if (!monthlyTotals[monthKey]) monthlyTotals[monthKey] = { count: 0, pax: 0, cargo: 0 };
          monthlyTotals[monthKey].count++;
          monthlyTotals[monthKey].pax += pax;
          monthlyTotals[monthKey].cargo += cargo;

          totalPax += pax;
          totalCargo += cargo;
        });

        setReportData({
          type: "yearly",
          title: `Yearly Operations Summary Report`,
          subtitle: `Year: ${selectedYear} | Francisco Bangoy International Airport (DVO)`,
          year: selectedYear,
          monthlyTotals,
          totals: {
            movements: filtered.length,
            pax: totalPax,
            cargo: totalCargo,
          }
        });
      } else if (reportType === "airline-summary") {
        // Route breakdown per airline
        const targetAirline = airlines.find(a => a.id === selectedAirlineId);
        const filtered = allMovements.filter(m => m.airlineId === selectedAirlineId);
        
        // Group by route
        const routeTotals: Record<string, { count: number, pax: number, cargo: number }> = {};
        
        filtered.forEach(m => {
          const route = `${m.origin}-${m.destination}`;
          const pax = m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant;
          const cargo = m.cargoIn + m.cargoOut;

          if (!routeTotals[route]) routeTotals[route] = { count: 0, pax: 0, cargo: 0 };
          routeTotals[route].count++;
          routeTotals[route].pax += pax;
          routeTotals[route].cargo += cargo;
        });

        setReportData({
          type: "airline-summary",
          title: `Airline Summary Operations Report`,
          subtitle: `Airline: ${targetAirline?.name || "All"} | Station: DVO`,
          airlineName: targetAirline?.name || "Select Airline",
          routeTotals,
          totals: {
            movements: filtered.length,
            pax: filtered.reduce((acc, m) => acc + m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant, 0),
            cargo: filtered.reduce((acc, m) => acc + m.cargoIn + m.cargoOut, 0)
          }
        });
      }

      setIsGenerating(false);
    }, 800);
  };

  // Excel Export Handler using ExcelJS
  const handleExportToExcel = async () => {
    if (!reportData) return;
    
    setMsg("Compiling Excel Workbook...");
    const workbook = new ExcelJS.Workbook();
    
    // Add dynamic sheets
    const sheet = workbook.addWorksheet(reportData.type.toUpperCase() + " REPORT");
    
    // Header Style styling
    sheet.mergeCells("A1:H1");
    const titleCell = sheet.getCell("A1");
    titleCell.value = "CIVIL AVIATION AUTHORITY OF THE PHILIPPINES";
    titleCell.font = { name: "Arial", size: 14, bold: true, color: { argb: "FF00BFFF" } };
    titleCell.alignment = { horizontal: "center" };

    sheet.mergeCells("A2:H2");
    const subCell = sheet.getCell("A2");
    subCell.value = reportData.title;
    subCell.font = { name: "Arial", size: 12, bold: true };
    subCell.alignment = { horizontal: "center" };

    sheet.mergeCells("A3:H3");
    const detailsCell = sheet.getCell("A3");
    detailsCell.value = reportData.subtitle;
    detailsCell.font = { name: "Arial", size: 10, italic: true };
    detailsCell.alignment = { horizontal: "center" };

    sheet.addRow([]); // Blank row
    
    // Populate data based on report type
    if (reportData.type === "daily") {
      // Table headers
      const headers = ["Date", "Flight ARR", "Flight DEP", "Route", "PBB Operator", "Landing Time", "Take-off Time", "Total Pax"];
      sheet.addRow(headers);
      
      // Add records
      reportData.movements.forEach((m: any) => {
        sheet.addRow([
          m.movementDate,
          m.flightNoArrival || "—",
          m.flightNoDeparture || "—",
          `${m.origin}-${m.destination}`,
          m.pbbOperator || "—",
          m.landingTime || "—",
          m.takeoffTime || "—",
          m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant
        ]);
      });
      
      sheet.addRow([]);
      sheet.addRow(["SUMMARY TOTALS"]);
      sheet.addRow(["Total Movements", reportData.movements.length]);
      sheet.addRow(["Total Pax In", reportData.totals.paxIn]);
      sheet.addRow(["Total Pax Out", reportData.totals.paxOut]);
      sheet.addRow(["Total Cargo Load", reportData.totals.cargoIn + " kg"]);
      sheet.addRow(["Total Cargo Unload", reportData.totals.cargoOut + " kg"]);

    } else if (reportData.type === "monthly") {
      sheet.addRow(["Date", "Movement Count", "Total Pax", "Total Cargo (KG)"]);
      Object.entries(reportData.dailyTotals).forEach(([date, totals]: any) => {
        sheet.addRow([date, totals.count, totals.pax, totals.cargo]);
      });

      sheet.addRow([]);
      sheet.addRow(["SUMMARY TOTALS"]);
      sheet.addRow(["Total Month Movements", reportData.totals.movements]);
      sheet.addRow(["Total Month Passengers", reportData.totals.pax]);
      sheet.addRow(["Total Month Cargo Load", reportData.totals.cargo + " kg"]);
      sheet.addRow(["Avg Daily Movements", reportData.totals.avgDaily]);

    } else if (reportData.type === "yearly") {
      sheet.addRow(["Month", "Movement Count", "Total Passengers", "Total Cargo (KG)"]);
      Object.entries(reportData.monthlyTotals).forEach(([month, totals]: any) => {
        sheet.addRow([month, totals.count, totals.pax, totals.cargo]);
      });

      sheet.addRow([]);
      sheet.addRow(["SUMMARY TOTALS"]);
      sheet.addRow(["Total Year Movements", reportData.totals.movements]);
      sheet.addRow(["Total Year Passengers", reportData.totals.pax]);
      sheet.addRow(["Total Year Cargo", reportData.totals.cargo + " kg"]);

    } else if (reportData.type === "airline-summary") {
      sheet.addRow(["Route Pair", "Movements Count", "Total Passengers", "Total Cargo Load (KG)"]);
      Object.entries(reportData.routeTotals).forEach(([route, totals]: any) => {
        sheet.addRow([route, totals.count, totals.pax, totals.cargo]);
      });

      sheet.addRow([]);
      sheet.addRow(["AIRLINE DETAILS"]);
      sheet.addRow(["Airline Operator", reportData.airlineName]);
      sheet.addRow(["Total Aggregate Movements", reportData.totals.movements]);
      sheet.addRow(["Total Flight Passengers", reportData.totals.pax]);
      sheet.addRow(["Total Cargo Carried", reportData.totals.cargo + " kg"]);
    }

    // Set Column widths
    sheet.columns.forEach(column => {
      column.width = 20;
    });

    // Write file
    const buffer = await workbook.xlsx.writeBuffer();
    const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `CAAP_ADMS_${reportData.type.toUpperCase()}_REPORT_${new Date().toISOString().split('T')[0]}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    setMsg("Export Completed Successfully!");
    
    // Log as notification
    dataService.addNotification({
      type: "export_ready",
      title: "Excel Report Exported",
      message: `Operational ${reportData.type.toUpperCase()} report successfully compiled to Excel file.`,
      severity: "success"
    });

    setTimeout(() => setMsg(""), 3000);
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      
      {/* Page Header */}
      <div>
        <h2 style={{ fontSize: "1.75rem", fontWeight: 800 }}>Reports Center</h2>
        <p style={{ color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>
          Generate, preview, and download compliance-ready Excel sheets for CAAP records
        </p>
      </div>

      {/* Grid: Inputs Form Left | Preview Screen Right */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: "1.5rem" }}>
        
        {/* Left Side: Parameters Select Panel */}
        <div className="glass-panel" style={{ padding: "1.5rem", height: "fit-content" }}>
          <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "1.25rem" }}>Report Parameters</h3>
          
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            
            {/* Report Type Selection */}
            <div className="form-group">
              <label className="form-label">Report Interval / Type</label>
              <select 
                className="form-control"
                value={reportType}
                onChange={(e) => {
                  setReportType(e.target.value as ReportType);
                  setReportData(null);
                }}
              >
                <option value="daily">Daily Movement Report</option>
                <option value="monthly">Monthly Aggregate Summary</option>
                <option value="yearly">Yearly Operations Report</option>
                <option value="airline-summary">Airline Summary (per Route)</option>
              </select>
            </div>

            {/* Dynamic Parameter Fields */}
            {reportType === "daily" && (
              <div className="form-group">
                <label className="form-label">Choose Date</label>
                <input 
                  type="date" 
                  className="form-control"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>
            )}

            {reportType === "monthly" && (
              <div className="form-group">
                <label className="form-label">Choose Month</label>
                <input 
                  type="month" 
                  className="form-control"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>
            )}

            {reportType === "yearly" && (
              <div className="form-group">
                <label className="form-label">Choose Year</label>
                <input 
                  type="number" 
                  min="2020" 
                  max="2035" 
                  className="form-control"
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                />
              </div>
            )}

            {reportType === "airline-summary" && (
              <div className="form-group">
                <label className="form-label">Select Airline Operator</label>
                <select 
                  className="form-control"
                  value={selectedAirlineId}
                  onChange={(e) => setSelectedAirlineId(e.target.value)}
                  required
                >
                  <option value="">Choose airline...</option>
                  {airlines.map(al => (
                    <option key={al.id} value={al.id}>{al.name} ({al.iataCode})</option>
                  ))}
                </select>
              </div>
            )}

            {/* Action buttons */}
            <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem", marginTop: "1rem" }}>
              <button 
                onClick={handleGenerateReport} 
                className="btn btn-primary"
                disabled={isGenerating || (reportType === "airline-summary" && !selectedAirlineId)}
              >
                <RefreshCw size={16} className={isGenerating ? "anim-spin" : ""} />
                <span>{isGenerating ? "Compiling..." : "Compile Report Preview"}</span>
              </button>

              {reportData && (
                <button onClick={handleExportToExcel} className="btn btn-secondary" style={{ color: "hsl(var(--accent-emerald))", borderColor: "hsla(var(--accent-emerald), 0.3)" }}>
                  <FileSpreadsheet size={16} />
                  <span>Download Excel Workbook</span>
                </button>
              )}
            </div>

            {/* Message alert feedback */}
            {msg && (
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.75rem", backgroundColor: "hsla(var(--accent-emerald), 0.15)", border: "1px solid hsla(var(--accent-emerald), 0.3)", borderRadius: "var(--radius-sm)", color: "hsl(var(--accent-emerald))", fontSize: "0.85rem" }}>
                <CheckCircle size={16} />
                <span>{msg}</span>
              </div>
            )}

          </div>
        </div>

        {/* Right Side: Format Preview window */}
        <div className="glass-panel" style={{ padding: "1.5rem", display: "flex", flexDirection: "column", minHeight: "450px" }}>
          
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid hsl(var(--border-color))", paddingBottom: "1rem", marginBottom: "1.5rem" }}>
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700 }}>Formatted Report Preview</h3>
            <span style={{ fontSize: "0.75rem", color: "hsl(var(--text-muted))", fontWeight: 600 }}>CAAP Standard Layout</span>
          </div>

          {!reportData ? (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "hsl(var(--text-muted))", gap: "1rem" }}>
              <FileText size={48} style={{ opacity: 0.3 }} />
              <p style={{ fontSize: "0.95rem" }}>Select parameters and click Compile to display preview.</p>
            </div>
          ) : (
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1.5rem" }} className="anim-fade-in">
              
              {/* Header Box (Mocking Excel Title Header) */}
              <div style={{ 
                border: "1px dashed hsl(var(--border-color))", 
                padding: "1rem", 
                borderRadius: "var(--radius-sm)",
                textAlign: "center",
                backgroundColor: "hsla(var(--bg-tertiary), 0.3)"
              }}>
                <h4 style={{ fontSize: "0.8rem", color: "hsl(var(--primary))", letterSpacing: "0.15em", textTransform: "uppercase" }}>Civil Aviation Authority of the Philippines</h4>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.title}</h3>
                <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))", marginTop: "0.25rem" }}>{reportData.subtitle}</p>
              </div>

              {/* Dynamic Preview Tables */}
              {reportData.type === "daily" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Flight ARR</th>
                          <th>Flight DEP</th>
                          <th>Route</th>
                          <th>Parking Time</th>
                          <th>Total Pax</th>
                          <th>Nature</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reportData.movements.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ textAlign: "center", color: "hsl(var(--text-muted))" }}>No flights logged on this date.</td>
                          </tr>
                        ) : (
                          reportData.movements.map((m: any) => (
                            <tr key={m.id}>
                              <td><span className="badge badge-arr">{m.flightNoArrival || "N/A"}</span></td>
                              <td><span className="badge badge-dep">{m.flightNoDeparture || "N/A"}</span></td>
                              <td style={{ fontWeight: 700 }}>{m.origin}➔{m.destination}</td>
                              <td>{m.pbbParkingIn || "—"} / {m.pbbParkingOut || "—"}</td>
                              <td>{m.paxInAdult + m.paxInInfant + m.paxOutAdult + m.paxOutInfant}</td>
                              <td><span className="badge badge-regular">{m.natureIn}</span></td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Summary Totals */}
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", fontSize: "0.8rem" }}>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Flights</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.movements.length}</h4>
                    </div>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Pax In/Out</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.paxIn} / {reportData.totals.paxOut}</h4>
                    </div>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Cargo Load</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.cargoIn + reportData.totals.cargoOut} kg</h4>
                    </div>
                  </div>
                </div>
              )}

              {reportData.type === "monthly" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Date</th>
                          <th>Flights count</th>
                          <th>Pax carried</th>
                          <th>Cargo Load (KG)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(reportData.dailyTotals).length === 0 ? (
                          <tr>
                            <td colSpan={4} style={{ textAlign: "center", color: "hsl(var(--text-muted))" }}>No data logged for this month.</td>
                          </tr>
                        ) : (
                          Object.entries(reportData.dailyTotals).map(([date, t]: any) => (
                            <tr key={date}>
                              <td style={{ fontWeight: 700 }}>{date}</td>
                              <td>{t.count} movements</td>
                              <td>{t.pax.toLocaleString()} pax</td>
                              <td>{t.cargo} kgs</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "0.75rem", fontSize: "0.8rem" }}>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Month Movements</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.movements}</h4>
                    </div>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Month Pax</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.pax.toLocaleString()}</h4>
                    </div>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Avg Daily Movements</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.avgDaily} / day</h4>
                    </div>
                  </div>
                </div>
              )}

              {reportData.type === "yearly" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Month</th>
                          <th>Flights count</th>
                          <th>Pax carried</th>
                          <th>Cargo Load (KG)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(reportData.monthlyTotals).length === 0 ? (
                          <tr>
                            <td colSpan={4} style={{ textAlign: "center", color: "hsl(var(--text-muted))" }}>No data logged for this year.</td>
                          </tr>
                        ) : (
                          Object.entries(reportData.monthlyTotals).map(([month, t]: any) => (
                            <tr key={month}>
                              <td style={{ fontWeight: 700 }}>{month}</td>
                              <td>{t.count} movements</td>
                              <td>{t.pax.toLocaleString()} pax</td>
                              <td>{t.cargo} kgs</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.8rem" }}>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Year Movements</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.movements}</h4>
                    </div>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Year Pax</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.pax.toLocaleString()}</h4>
                    </div>
                  </div>
                </div>
              )}

              {reportData.type === "airline-summary" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  <div className="table-container">
                    <table className="custom-table" style={{ fontSize: "0.8rem" }}>
                      <thead>
                        <tr>
                          <th>Route Pair</th>
                          <th>Movements count</th>
                          <th>Pax carried</th>
                          <th>Cargo Load (KG)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Object.entries(reportData.routeTotals).length === 0 ? (
                          <tr>
                            <td colSpan={4} style={{ textAlign: "center", color: "hsl(var(--text-muted))" }}>No logged routes for this airline operator.</td>
                          </tr>
                        ) : (
                          Object.entries(reportData.routeTotals).map(([route, t]: any) => (
                            <tr key={route}>
                              <td style={{ fontWeight: 700 }}>{route}</td>
                              <td>{t.count} flights</td>
                              <td>{t.pax.toLocaleString()} pax</td>
                              <td>{t.cargo} kgs</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.8rem" }}>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Airline Company</p>
                      <h4 style={{ fontSize: "0.95rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.airlineName}</h4>
                    </div>
                    <div style={{ padding: "0.75rem", backgroundColor: "hsla(var(--bg-tertiary), 0.5)", borderRadius: "var(--radius-sm)" }}>
                      <p style={{ color: "hsl(var(--text-secondary))" }}>Total Movements</p>
                      <h4 style={{ fontSize: "1.1rem", fontWeight: 800, marginTop: "0.25rem" }}>{reportData.totals.movements}</h4>
                    </div>
                  </div>
                </div>
              )}

            </div>
          )}

        </div>

      </div>

    </div>
  );
}
