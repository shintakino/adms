"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  PlaneTakeoff, 
  Users, 
  FileText, 
  Download, 
  Bell, 
  Clock, 
  Check, 
  Map, 
  AlertTriangle,
  FileSpreadsheet,
  Settings,
  ChevronDown
} from "lucide-react";
import { dataService, Notification } from "@/services/dataService";

interface ShellProps {
  children: React.ReactNode;
}

export default function Shell({ children }: ShellProps) {
  const pathname = usePathname();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [selectedAirport, setSelectedAirport] = useState("DVO");
  const [timeStr, setTimeStr] = useState("");

  // Initialize and load notifications
  useEffect(() => {
    dataService.initialize();
    setNotifications(dataService.getNotifications());

    // Update time clock every second
    const updateClock = () => {
      const date = new Date();
      setTimeStr(date.toLocaleTimeString("en-US", { hour12: false }));
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, []);

  // Poll notifications occasionally to sync
  useEffect(() => {
    const handle = setInterval(() => {
      setNotifications(dataService.getNotifications());
    }, 2000);
    return () => clearInterval(handle);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const handleMarkAsRead = () => {
    dataService.markNotificationsRead();
    setNotifications(dataService.getNotifications());
  };

  const handleClearNotifications = () => {
    dataService.clearNotifications();
    setNotifications([]);
  };

  // Nav Items
  const navItems = [
    { label: "Dashboard", href: "/", icon: LayoutDashboard },
    { label: "Movements Log", href: "/movements", icon: PlaneTakeoff },
    { label: "Registries", href: "/registry", icon: Users },
    { label: "Reports Center", href: "/reports", icon: FileText },
    { label: "Export Center", href: "/export", icon: Download },
  ];

  return (
    <div style={{ display: "flex", minHeight: "100vh", backgroundColor: "hsl(var(--bg-primary))" }}>
      {/* Sidebar */}
      <aside style={{
        width: "260px",
        backgroundColor: "hsl(var(--bg-secondary))",
        borderRight: "1px solid hsl(var(--border-color))",
        display: "flex",
        flexDirection: "column",
        position: "fixed",
        top: 0,
        bottom: 0,
        left: 0,
        zIndex: 10
      }}>
        {/* Brand Logo */}
        <div style={{
          padding: "1.5rem 1.25rem",
          borderBottom: "1px solid hsl(var(--border-color))",
          display: "flex",
          alignItems: "center",
          gap: "0.75rem"
        }}>
          <div style={{
            background: "linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))",
            width: "36px",
            height: "36px",
            borderRadius: "var(--radius-sm)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "var(--shadow-glow)"
          }}>
            <PlaneTakeoff size={20} color="#030712" />
          </div>
          <div>
            <h1 style={{ fontSize: "1.1rem", fontWeight: 800, letterSpacing: "-0.01em", color: "hsl(var(--text-primary))", lineHeight: 1.2 }}>CAAP - ADMS</h1>
            <p style={{ fontSize: "0.7rem", color: "hsl(var(--text-muted))", fontWeight: 600, letterSpacing: "0.05em" }}>DVO CENTRIC SYSTEM</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav style={{ padding: "1.25rem 0.75rem", flex: 1, display: "flex", flexDirection: "column", gap: "0.375rem" }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.75rem",
                  padding: "0.75rem 1rem",
                  borderRadius: "var(--radius-sm)",
                  fontSize: "0.95rem",
                  fontWeight: isActive ? 600 : 500,
                  backgroundColor: isActive ? "hsla(var(--primary), 0.1)" : "transparent",
                  color: isActive ? "hsl(var(--primary))" : "hsl(var(--text-secondary))",
                  borderLeft: isActive ? "3px solid hsl(var(--primary))" : "3px solid transparent",
                  transition: "all var(--transition-fast)"
                }}
                className={!isActive ? "nav-hover-class" : ""}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Footer info */}
        <div style={{
          padding: "1rem 1.25rem",
          borderTop: "1px solid hsl(var(--border-color))",
          fontSize: "0.75rem",
          color: "hsl(var(--text-muted))"
        }}>
          <p>© 2026 CAAP-ADMS v1.0</p>
          <p style={{ marginTop: "0.25rem" }}>DVO Main Operations</p>
        </div>
      </aside>

      {/* Main Workspace */}
      <div style={{ flex: 1, marginLeft: "260px", display: "flex", flexDirection: "column" }}>
        
        {/* Top Header bar */}
        <header style={{
          height: "70px",
          backgroundColor: "hsla(var(--bg-secondary), 0.8)",
          backdropFilter: "blur(8px)",
          borderBottom: "1px solid hsl(var(--border-color))",
          padding: "0 2rem",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "sticky",
          top: 0,
          zIndex: 9
        }}>
          {/* Left section: Airport Info */}
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ fontSize: "0.85rem", color: "hsl(var(--text-secondary))", fontWeight: 600 }}>Active Station:</span>
            <div style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              backgroundColor: "hsla(var(--bg-tertiary), 0.6)",
              padding: "0.375rem 0.75rem",
              borderRadius: "var(--radius-sm)",
              border: "1px solid hsl(var(--border-color))",
              cursor: "pointer"
            }}>
              <Map size={14} style={{ color: "hsl(var(--primary))" }} />
              <span style={{ fontSize: "0.9rem", fontWeight: 700, color: "hsl(var(--text-primary))" }}>
                {selectedAirport === "DVO" ? "DVO / RPMD (Davao)" : selectedAirport}
              </span>
              <ChevronDown size={14} style={{ color: "hsl(var(--text-muted))" }} />
            </div>
          </div>

          {/* Right section: User info & Clock & Notifications */}
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            
            {/* Clock */}
            <div style={{ 
              display: "flex", 
              alignItems: "center", 
              gap: "0.5rem", 
              color: "hsl(var(--text-secondary))",
              fontSize: "0.875rem",
              fontWeight: 600,
              fontFamily: "monospace"
            }}>
              <Clock size={14} />
              <span>{timeStr || "00:00:00"} PHT</span>
            </div>

            {/* Notification Bell */}
            <div style={{ position: "relative" }}>
              <button 
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                style={{
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  color: showNotifDropdown ? "hsl(var(--primary))" : "hsl(var(--text-secondary))",
                  padding: "0.25rem",
                  position: "relative",
                  transition: "color var(--transition-fast)"
                }}
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span style={{
                    position: "absolute",
                    top: "-2px",
                    right: "-2px",
                    backgroundColor: "hsl(var(--accent-rose))",
                    color: "white",
                    borderRadius: "50%",
                    fontSize: "0.65rem",
                    width: "16px",
                    height: "16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 700
                  }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown Panel */}
              {showNotifDropdown && (
                <div className="glass-panel" style={{
                  position: "absolute",
                  top: "35px",
                  right: 0,
                  width: "340px",
                  maxHeight: "400px",
                  overflowY: "auto",
                  padding: "1rem",
                  zIndex: 20,
                  borderRadius: "var(--radius-md)"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.75rem", borderBottom: "1px solid hsla(var(--border-color), 0.5)", paddingBottom: "0.5rem" }}>
                    <h3 style={{ fontSize: "0.95rem", fontWeight: 700 }}>In-App Notifications</h3>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      {unreadCount > 0 && (
                        <button onClick={handleMarkAsRead} style={{ background: "none", border: "none", color: "hsl(var(--primary))", fontSize: "0.75rem", cursor: "pointer", fontWeight: 600 }}>Mark Read</button>
                      )}
                      <button onClick={handleClearNotifications} style={{ background: "none", border: "none", color: "hsl(var(--text-muted))", fontSize: "0.75rem", cursor: "pointer" }}>Clear</button>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                    {notifications.length === 0 ? (
                      <p style={{ textAlign: "center", padding: "1.5rem 0", color: "hsl(var(--text-muted))", fontSize: "0.85rem" }}>No notifications</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} style={{
                          padding: "0.75rem",
                          borderRadius: "var(--radius-sm)",
                          backgroundColor: n.isRead ? "transparent" : "hsla(var(--bg-tertiary), 0.5)",
                          borderLeft: `3px solid ${
                            n.severity === 'error' ? 'hsl(var(--accent-rose))' :
                            n.severity === 'warning' ? 'hsl(var(--accent-amber))' :
                            n.severity === 'success' ? 'hsl(var(--accent-emerald))' : 'hsl(var(--primary))'
                          }`,
                          display: "flex",
                          gap: "0.5rem"
                        }}>
                          <div style={{ flex: 1 }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "0.25rem" }}>
                              <h4 style={{ fontSize: "0.85rem", fontWeight: 700, color: "hsl(var(--text-primary))" }}>{n.title}</h4>
                              <span style={{ fontSize: "0.65rem", color: "hsl(var(--text-muted))" }}>
                                {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </span>
                            </div>
                            <p style={{ fontSize: "0.75rem", color: "hsl(var(--text-secondary))", marginTop: "0.125rem", lineHeight: 1.3 }}>{n.message}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Operator Profile */}
            <div style={{ display: "flex", alignItems: "center", gap: "0.625rem" }}>
              <div style={{
                width: "36px",
                height: "36px",
                borderRadius: "50%",
                backgroundColor: "hsl(var(--bg-tertiary))",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.85rem",
                fontWeight: 700,
                color: "hsl(var(--primary))",
                border: "1px solid hsl(var(--border-color))"
              }}>
                DO
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span style={{ fontSize: "0.85rem", fontWeight: 700, color: "hsl(var(--text-primary))", lineHeight: 1.2 }}>Duty Officer</span>
                <span style={{ fontSize: "0.7rem", color: "hsl(var(--text-muted))", fontWeight: 600 }}>DVO Station</span>
              </div>
            </div>

          </div>
        </header>

        {/* Content Node Container */}
        <main style={{ flex: 1, padding: "2rem", display: "flex", flexDirection: "column" }}>
          {children}
        </main>
      </div>

      <style jsx global>{`
        .nav-hover-class:hover {
          background-color: hsla(var(--bg-tertiary), 0.4);
          color: hsl(var(--text-primary)) !important;
        }
      `}</style>
    </div>
  );
}
