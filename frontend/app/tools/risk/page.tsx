"use client";

import { useState, useRef } from "react";
import { Upload, AlertTriangle, Shield, ChevronRight, FileText, Loader2, X, AlertCircle } from "lucide-react";
import { RiskReport, GWASAssociation, UserType } from "@/lib/types";
import { GenomicChatbot } from "@/components/GenomicChatbot";
import { BACKEND_URL } from "@/lib/utils";
import { cn } from "@/lib/utils";

const USER_TYPE_LABELS: Record<UserType, string> = {
  layperson: "Simple English",
  student: "Biology Student",
  researcher: "Researcher",
};

export default function RiskPage() {
  const [file, setFile] = useState<File | null>(null);
  const [userType, setUserType] = useState<UserType>("layperson");
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<RiskReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = (f: File) => {
    if (!f.name.endsWith(".txt")) {
      setError("Please upload a .txt file (23andMe format).");
      return;
    }
    setFile(f);
    setError(null);
    setReport(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setReport(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("user_type", userType);

    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/predict/snp-risk`, {
        method: "POST",
        body: formData,
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ detail: res.statusText }));
        throw new Error(err.detail || "Upload failed");
      }
      const data: RiskReport = await res.json();
      setReport(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2 flex items-center gap-3">
          <span className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <Shield className="w-5 h-5 text-orange-400" />
          </span>
          SNP Risk Predictor
        </h1>
        <p className="text-muted-foreground max-w-2xl">
          Upload your raw 23andMe genotype file (.txt) to cross-reference your SNPs against the GWAS Catalog.
          Claude AI generates a plain-English summary of statistically associated traits.
        </p>
      </div>

      {/* Medical disclaimer */}
      <div className="flex gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-6">
        <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
        <div className="text-sm text-yellow-200/80 leading-relaxed">
          <strong className="text-yellow-300">Educational use only.</strong> This tool is not a medical device.
          Statistical associations from population studies do not predict individual health outcomes.
          Always consult a physician or certified genetic counselor for medical decisions.
        </div>
      </div>

      {/* Upload card */}
      {!report && (
        <div className="bg-card border border-border rounded-2xl p-6 mb-6">
          {/* Dropzone */}
          <div
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
              file
                ? "border-teal-500/40 bg-teal-500/5"
                : "border-border hover:border-teal-500/30 hover:bg-teal-500/5"
            )}
          >
            <input
              ref={inputRef}
              type="file"
              accept=".txt"
              onChange={e => e.target.files?.[0] && handleFile(e.target.files[0])}
              className="hidden"
            />
            {file ? (
              <div className="flex items-center justify-center gap-3">
                <FileText className="w-6 h-6 text-teal-400" />
                <div className="text-left">
                  <p className="font-medium text-foreground text-sm">{file.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{(file.size / 1024).toFixed(1)} KB</p>
                </div>
                <button
                  onClick={e => { e.stopPropagation(); setFile(null); }}
                  className="ml-2 p-1 rounded-md hover:bg-white/5 text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div>
                <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-3" />
                <p className="font-medium text-foreground text-sm">Drop your 23andMe file here</p>
                <p className="text-xs text-muted-foreground mt-1">or click to browse · .txt format only · max 10MB</p>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="mt-4 flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="block text-xs font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
                Report style
              </label>
              <select
                value={userType}
                onChange={e => setUserType(e.target.value as UserType)}
                className="w-full px-3 py-2.5 bg-muted border border-border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-ring text-foreground"
              >
                {(Object.entries(USER_TYPE_LABELS) as [UserType, string][]).map(([k, v]) => (
                  <option key={k} value={k}>{v}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={handleSubmit}
                disabled={!file || loading}
                className="flex items-center gap-2 px-6 py-2.5 bg-orange-600 hover:bg-orange-500 disabled:opacity-50 text-white rounded-xl font-medium text-sm transition-colors"
              >
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
                {loading ? "Analyzing…" : "Analyze SNPs"}
              </button>
            </div>
          </div>

          {error && (
            <div className="mt-3 flex items-center gap-2 text-sm text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              {error}
            </div>
          )}

          {loading && (
            <div className="mt-4 text-center">
              <p className="text-sm text-muted-foreground">Querying GWAS Catalog for up to 100 SNPs…</p>
              <p className="text-xs text-muted-foreground mt-1">This may take 30–60 seconds.</p>
            </div>
          )}
        </div>
      )}

      {/* Report */}
      {report && (
        <div className="space-y-5">
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "SNPs analyzed", value: report.snps_analyzed.toLocaleString() },
              { label: "GWAS hits", value: report.associations_found.length },
              { label: "Unique traits", value: [...new Set(report.associations_found.map(a => a.trait))].length },
            ].map(({ label, value }) => (
              <div key={label} className="bg-card border border-border rounded-xl p-4 text-center">
                <div className="text-2xl font-bold font-mono text-orange-400">{value}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* AI report */}
          <div className="bg-card border border-border rounded-2xl p-6">
            <h2 className="font-semibold text-foreground mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-teal-400" />
              AI-Generated Summary
            </h2>
            <div className="prose prose-sm prose-invert max-w-none">
              <p className="text-sm text-foreground/80 leading-relaxed whitespace-pre-wrap">{report.ai_report}</p>
            </div>
          </div>

          {/* Disclaimer */}
          <div className="flex gap-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4">
            <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-xs text-yellow-200/80">{report.disclaimer}</p>
          </div>

          {/* Associations table */}
          {report.associations_found.length > 0 && (
            <div className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-border">
                <h3 className="text-sm font-semibold text-foreground">Raw GWAS Associations</h3>
                <p className="text-xs text-muted-foreground mt-0.5">All associations are from the GWAS Catalog (EBI). p-value thresholds may vary by study.</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      {["rsID", "Trait", "p-value", "Odds Ratio", "Risk Allele"].map(h => (
                        <th key={h} className="text-left px-4 py-2.5 text-xs font-medium text-muted-foreground">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {report.associations_found.map((a, i) => (
                      <tr key={i} className="hover:bg-white/2 transition-colors">
                        <td className="px-4 py-2.5 font-mono text-xs text-teal-400">{a.rsid}</td>
                        <td className="px-4 py-2.5 text-foreground/80">{a.trait}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{a.p_value || "—"}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{a.odds_ratio || "—"}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-muted-foreground">{a.risk_allele || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <button
            onClick={() => { setReport(null); setFile(null); }}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            ← Upload a different file
          </button>
        </div>
      )}

      <GenomicChatbot
        context="SNP risk predictor — 23andMe GWAS analysis tool"
        initialMessage="I can explain what SNPs are, how GWAS studies work, what an odds ratio means, or help you understand your results. What would you like to know?"
      />
    </div>
  );
}
