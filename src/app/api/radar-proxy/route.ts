import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const lat = req.nextUrl.searchParams.get("lat") || "9.69";
  const lon = req.nextUrl.searchParams.get("lon") || "120.04";
  const z = req.nextUrl.searchParams.get("z") || "6";

  const targetUrl = `https://www.flightradar24.com/${lat},${lon}/${z}`;

  // Since Cloudflare anti-bot blocks server-side fetches (403), we return a beautiful
  // interactive local controller inside the iframe that gives the user two options:
  // 1. Launch a clean, frameless browser panel (bypasses all blocks).
  // 2. Explains how to unlock inline rendering using a standard browser extension.
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body {
          margin: 0;
          padding: 1.5rem;
          background: linear-gradient(135deg, #0b0f19, #111827);
          color: #f3f4f6;
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          box-sizing: border-box;
          text-align: center;
        }
        .container {
          max-width: 320px;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          align-items: center;
        }
        .icon {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: rgba(0, 191, 255, 0.1);
          border: 2px dashed #00bfff;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #00bfff;
          font-size: 24px;
        }
        h3 {
          margin: 0;
          font-size: 1.1rem;
          font-weight: 700;
        }
        p {
          margin: 0;
          font-size: 0.75rem;
          color: #9ca3af;
          line-height: 1.4;
        }
        .btn {
          font-weight: 600;
          font-size: 0.8rem;
          padding: 0.625rem 1.25rem;
          border-radius: 6px;
          border: none;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 0.5rem;
          width: 100%;
          text-decoration: none;
          transition: all 0.2s;
        }
        .btn-primary {
          background: linear-gradient(135deg, #00bfff, #00e5ff);
          color: #030712;
          box-shadow: 0 4px 12px rgba(0, 191, 255, 0.3);
        }
        .btn-primary:hover {
          filter: brightness(1.15);
          transform: translateY(-1px);
        }
        .badge {
          background-color: rgba(245, 158, 11, 0.15);
          color: #f59e0b;
          border: 1px solid rgba(245, 158, 11, 0.3);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: bold;
        }
        .divider {
          width: 100%;
          height: 1px;
          background-color: rgba(255, 255, 255, 0.1);
          margin: 0.25rem 0;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">✈️</div>
        <div>
          <span class="badge">CLOUDFLARE SHIELD</span>
          <h3 style="margin-top:0.5rem;">FlightRadar24 Console</h3>
        </div>
        <p>
          FlightRadar24 blocks direct site embedding. Choose an option to display the radar map:
        </p>
        
        <button onclick="launchPanel()" class="btn btn-primary">
          Launch Frameless Browser Panel
        </button>

        <div class="divider"></div>

        <p style="font-size: 0.7rem; text-align: left;">
          💡 <strong>Want it directly inside the dashboard?</strong><br/>
          Install the Chrome extension <strong>"Ignore X-Frame-Options Header"</strong>, then reload this page.
        </p>
      </div>

      <script>
        function launchPanel() {
          // Open a clean, standalone-looking pop-up window without browser toolbars
          window.open(
            "${targetUrl}", 
            "FlightRadarPanel", 
            "width=1024,height=768,menubar=no,toolbar=no,location=no,status=no,scrollbars=yes,resizable=yes"
          );
        }
      </script>
    </body>
    </html>
  `;

  return new NextResponse(htmlContent, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
    }
  });
}
