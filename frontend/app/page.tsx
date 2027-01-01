

"use client";

import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

interface ReportSummary {
  total_scans: number;
  high_risk: number;
  medium_risk: number;
  low_risk: number;
  url_scans: number;
  email_scans: number;
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("URL Scanner");
  const [stats, setStats] = useState<ReportSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [url, setUrl] = useState("");
  const [emailContent, setEmailContent] = useState("");
  const [emailScanLoading, setEmailScanLoading] = useState(false);
  const [emailScanError, setEmailScanError] = useState("");

  const [emailScanResult, setEmailScanResult] = useState<{
    scan_id: number;
    risk_score: number;
    risk_level: string;
    status: string;
    reasons: string[];
    extracted_urls: string[];
  } | null>(null);

  const [scanLoading, setScanLoading] = useState(false);
  const [scanError, setScanError] = useState("");
  const [scanResult, setScanResult] = useState<{
  scan_id: number;
  url: string;
  risk_score: number;
  risk_level: string;
  status: string;
  reasons: string[];
  google_safe_browsing: {
    checked: boolean;
    matches: string[];
  };
  } | null>(null);
  useEffect(() => {
    async function fetchReports() {
      const token = localStorage.getItem("access_token");
      setIsLoggedIn(!!token);

      if (!token) {
        setError("Please log in to view your scan statistics.");
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_URL}/reports/summary`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Unable to load reports (${response.status})`);
        }

        const data: ReportSummary = await response.json();
        setStats(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      } finally {
        setLoading(false);
      }
    }

    fetchReports();
  }, []);


  async function handleUrlScan(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setScanError("");
  setScanResult(null);

  const token = localStorage.getItem("access_token");

  if (!token) {
    setScanError("Please log in before scanning a URL.");
    return;
  }

  if (!url.trim()) {
    setScanError("Please enter a URL.");
    return;
  }

  setScanLoading(true);

  try {
    const response = await fetch(`${API_URL}/scanner/scan-url`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ url: url.trim() }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        typeof data.detail === "string"
          ? data.detail
          : "URL scan failed."
      );
    }

    setScanResult(data);

    // Refresh dashboard statistics
    const reportResponse = await fetch(`${API_URL}/reports/summary`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (reportResponse.ok) {
      const reportData: ReportSummary = await reportResponse.json();
      setStats(reportData);
    }
  } catch (err) {
    setScanError(
      err instanceof Error ? err.message : "Unable to scan URL."
    );
  } finally {
    setScanLoading(false);
  }
  }


  async function handleEmailScan(event: React.FormEvent<HTMLFormElement>) {
  event.preventDefault();

  setEmailScanError("");
  setEmailScanResult(null);

  const token = localStorage.getItem("access_token");

  if (!token) {
    setEmailScanError("Please log in to scan emails.");
    return;
  }

  setEmailScanLoading(true);

  try {
    const response = await fetch(`${API_URL}/scanner/scan-email`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        email_content: emailContent.trim(),
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.detail || "Email scanning failed.");
    }

    setEmailScanResult(data);

    // Refresh dashboard statistics
    const reportResponse = await fetch(`${API_URL}/reports/summary`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (reportResponse.ok) {
      const reportData: ReportSummary = await reportResponse.json();
      setStats(reportData);
    }
  } catch (err) {
    setEmailScanError(
      err instanceof Error ? err.message : "Something went wrong."
    );
  } finally {
    setEmailScanLoading(false);
  }
 }
  

  const cards = [
    { title: "Total Scans", value: stats?.total_scans ?? 0 },
    { title: "High Risk", value: stats?.high_risk ?? 0 },
    { title: "Safe Scans", value: stats?.low_risk ?? 0 },
  ];

  return (
    <main className="min-h-screen bg-slate-950 text-white">
    
      <div className="flex justify-end px-8 pt-5">
        {isLoggedIn ? (
        <button
          onClick={() => {
          localStorage.removeItem("access_token");
          setIsLoggedIn(false);
          window.location.href = "/login";
        }}
        className="rounded-lg bg-red-500 px-6 py-2 font-semibold text-white hover:bg-red-600"
      >
        Logout
      </button>
    ) : (
      <a
        href="/login"
        className="rounded-lg bg-cyan-500 px-6 py-2 font-semibold text-slate-950 hover:bg-cyan-400"
      >
        Login
      </a>
    )}
  </div>

 
      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="text-3xl font-bold">Security Dashboard</h2>

        <p className="mt-2 text-slate-400">
          Analyze suspicious URLs and emails to identify phishing threats.
        </p>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {cards.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-800 bg-slate-900 p-6"
            >
              <p className="text-slate-400">{item.title}</p>
              <p className="mt-3 text-3xl font-bold">
                {loading ? "..." : item.value}
              </p>
            </div>
          ))}
        </div>

        {error && (
          <p className="mt-5 text-amber-400">{error}</p>
        )}

        <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap gap-3">
            {["URL Scanner", "Email Scanner"].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg px-5 py-3 font-semibold ${
                  activeTab === tab
                    ? "bg-cyan-500 text-slate-950"
                    : "bg-slate-800 text-white"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-semibold">{activeTab}</h3>

            <p className="mt-2 text-slate-400">
              {activeTab === "URL Scanner"
                ? "Check a website URL for phishing threats."
                : "Analyze email content for suspicious messages."}
            </p>

            {activeTab === "URL Scanner" ? (
  <form onSubmit={handleUrlScan} className="mt-6 space-y-4">
    <input
      type="url"
      value={url}
      onChange={(e) => setUrl(e.target.value)}
      placeholder="Enter website URL (https://example.com)"
      required
      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-4 text-white"
    />

    <button
      type="submit"
      disabled={scanLoading}
      className="rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
    >
      {scanLoading ? "Scanning..." : "Scan URL"}
    </button>

    {scanError && (
      <p className="text-red-400">{scanError}</p>
    )}

    {scanResult && (
      <div className="rounded-lg border border-slate-700 bg-slate-950 p-5">
        <h4 className="text-lg font-semibold">Scan Result</h4>
        <p className="mt-2">URL: {scanResult.url}</p>
        <p>Risk Score: {scanResult.risk_score}/100</p>
        <p>Risk Level: {scanResult.risk_level}</p>
        <p>Status: {scanResult.status}</p>

        <p className="mt-3 font-semibold">Reasons:</p>
        {scanResult.reasons.length > 0 ? (
          <ul className="list-disc pl-6">
            {scanResult.reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        ) : (
          <p>No suspicious indicators found.</p>
        )}

        <p className="mt-3">
          Google Safe Browsing:{" "}
          {scanResult.google_safe_browsing.checked
            ? "Checked"
            : "Not checked"}
        </p>
      </div>
    )}
  </form>
) : (
  <form onSubmit={handleEmailScan} className="mt-6 space-y-4">
    <textarea
      value={emailContent}
      onChange={(e) => setEmailContent(e.target.value)}
      placeholder="Paste suspicious email content here..."
      required
      rows={7}
      className="w-full rounded-lg border border-slate-700 bg-slate-950 p-4 text-white"
    />

    <button
      type="submit"
      disabled={emailScanLoading}
      className="rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-slate-950 hover:bg-cyan-400 disabled:opacity-50"
    >
      {emailScanLoading ? "Analyzing..." : "Scan Email"}
    </button>

    {emailScanError && (
      <p className="text-red-400">{emailScanError}</p>
    )}

    {emailScanResult && (
      <div className="rounded-lg border border-slate-700 bg-slate-950 p-5">
        <h4 className="text-lg font-semibold">Email Scan Result</h4>
        <p className="mt-2">
          Risk Score: {emailScanResult.risk_score}/100
        </p>
        <p>Risk Level: {emailScanResult.risk_level}</p>
        <p>Status: {emailScanResult.status}</p>

        <p className="mt-3 font-semibold">Reasons:</p>
        {emailScanResult.reasons.length > 0 ? (
          <ul className="list-disc pl-6">
            {emailScanResult.reasons.map((reason, index) => (
              <li key={index}>{reason}</li>
            ))}
          </ul>
        ) : (
          <p>No suspicious indicators found.</p>
        )}

        <p className="mt-3 font-semibold">Extracted URLs:</p>
        {emailScanResult.extracted_urls.length > 0 ? (
          <ul className="list-disc break-all pl-6">
            {emailScanResult.extracted_urls.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p>No URLs found in the email.</p>
        )}
      </div>
    )}
  </form>
)}
          </div>
        </div>
      </section>
    </main>
  );
}
