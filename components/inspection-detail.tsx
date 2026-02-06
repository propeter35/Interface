"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import type { Inspection, Finding } from "@/lib/inspection-data"
import { AlertTriangle, CheckCircle2, Clock, MapPin, Calendar, User, X, FileText, ExternalLink, AlertCircle, ShieldAlert, Info } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDateLong } from "@/lib/format-date"

const STATUS = {
  pass: { icon: CheckCircle2, label: "Passed", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  fail: { icon: AlertTriangle, label: "Failed", className: "bg-red-50 text-red-700 border-red-200" },
  open: { icon: Clock, label: "Open Investigation", className: "bg-amber-50 text-amber-700 border-amber-200" },
}

const SEVERITY = {
  critical: { icon: ShieldAlert, label: "Critical", className: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500" },
  high: { icon: AlertTriangle, label: "High", className: "bg-orange-50 text-orange-700 border-orange-200", dot: "bg-orange-500" },
  medium: { icon: AlertCircle, label: "Medium", className: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-400" },
  low: { icon: Info, label: "Low", className: "bg-gray-50 text-gray-600 border-gray-200", dot: "bg-gray-400" },
}

function FindingCard({ finding, index }: { finding: Finding; index: number }) {
  const sev = SEVERITY[finding.severity]
  const Icon = sev.icon

  return (
    <div className="rounded-lg border bg-card p-4 hover:border-gray-300 transition-all">
      <div className="flex items-start gap-3">
        <div className={cn("flex items-center justify-center w-8 h-8 rounded-lg shrink-0", sev.className)}>
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="outline" className={cn("text-[10px] font-semibold", sev.className)}>{sev.label}</Badge>
            <span className="text-[10px] text-muted-foreground">Finding #{index + 1}</span>
          </div>
          <p className="text-sm text-foreground leading-relaxed">{finding.description}</p>
          {finding.osha_ref && (
            <div className="mt-2 flex items-center gap-1.5">
              <FileText className="w-3 h-3 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">OSHA Ref:</span>
              <a
                href={`https://www.osha.gov/laws-regs/regulations/standardnumber/${finding.osha_ref.split("(")[0]}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-primary hover:underline flex items-center gap-0.5 transition-colors"
              >
                {finding.osha_ref}
                <ExternalLink className="w-2.5 h-2.5" />
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export function InspectionDetail({ inspection, onClose }: { inspection: Inspection; onClose: () => void }) {
  const status = STATUS[inspection.status]
  const StatusIcon = status.icon

  const bySeverity = (["critical", "high", "medium", "low"] as const).map((s) => ({
    key: s,
    findings: inspection.findings.filter((f) => f.severity === s),
    dot: SEVERITY[s].dot,
  }))

  return (
    <div className="h-full flex flex-col bg-card">
      <div className="relative px-6 py-5 border-b">
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="absolute right-4 top-4 text-muted-foreground hover:text-foreground"
        >
          <X className="w-4 h-4" />
        </Button>

        <div className="flex items-center gap-2 mb-3">
          <span className="font-mono text-xs text-muted-foreground">{inspection.id}</span>
          <Badge variant="outline" className={cn("text-xs font-medium", status.className)}>
            <StatusIcon className="w-3.5 h-3.5 mr-1" /> {status.label}
          </Badge>
        </div>

        <h2 className="text-xl font-bold text-foreground pr-8 text-balance">{inspection.type}</h2>

        <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {inspection.location}</span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {formatDateLong(inspection.date)}
          </span>
          <span className="flex items-center gap-1.5"><User className="w-4 h-4" /> {inspection.inspector}</span>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Summary</h3>
            <p className="text-sm text-foreground leading-relaxed">{inspection.summary}</p>
          </div>

          <Separator />

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Findings</h3>
              {inspection.findings.length > 0 && (
                <div className="flex items-center gap-3">
                  {bySeverity.map(({ key, findings, dot }) =>
                    findings.length > 0 ? (
                      <span key={key} className="flex items-center gap-1 text-xs">
                        <span className={cn("w-2 h-2 rounded-full", dot)} />
                        <span className="text-muted-foreground">{findings.length}</span>
                      </span>
                    ) : null
                  )}
                </div>
              )}
            </div>

            {inspection.findings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-emerald-50 flex items-center justify-center mb-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <p className="text-sm text-foreground">No findings recorded</p>
                <p className="text-xs text-muted-foreground mt-1">This inspection passed without issues</p>
              </div>
            ) : (
              <div className="space-y-3">
                {inspection.findings.map((finding, i) => (
                  <FindingCard key={i} finding={finding} index={i} />
                ))}
              </div>
            )}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}
