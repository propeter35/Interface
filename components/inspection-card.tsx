"use client"

import { Badge } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import type { Inspection } from "@/lib/inspection-data"
import { AlertTriangle, CheckCircle2, Clock, MapPin, Calendar, User, ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDate } from "@/lib/format-date"

const STATUS = {
  pass: { icon: CheckCircle2, label: "Passed", className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  fail: { icon: AlertTriangle, label: "Failed", className: "bg-red-50 text-red-700 border-red-200" },
  open: { icon: Clock, label: "Open", className: "bg-amber-50 text-amber-700 border-amber-200" },
}

const SEVERITY_DOT: Record<string, string> = {
  critical: "bg-red-500",
  high: "bg-orange-500",
  medium: "bg-amber-400",
  low: "bg-gray-400",
}

export function InspectionCard({
  inspection,
  onClick,
  isSelected,
}: {
  inspection: Inspection
  onClick: () => void
  isSelected?: boolean
}) {
  const { icon: StatusIcon, label, className } = STATUS[inspection.status]
  const severities = [...new Set(inspection.findings.map((f) => f.severity))]

  return (
    <Card
      onClick={onClick}
      className={cn(
        "group cursor-pointer border-border bg-card p-4 transition-all duration-200 hover:border-gray-300 hover:shadow-sm",
        isSelected && "border-primary/50 bg-primary/5 ring-1 ring-primary/20"
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono text-xs text-muted-foreground">{inspection.id}</span>
            <Badge variant="outline" className={cn("text-[10px] font-medium", className)}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {label}
            </Badge>
          </div>

          <h3 className="font-semibold text-foreground truncate mb-2 group-hover:text-primary transition-colors">
            {inspection.type}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <MapPin className="w-3 h-3" /> {inspection.location}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formatDate(inspection.date)}
            </span>
            <span className="flex items-center gap-1">
              <User className="w-3 h-3" /> {inspection.inspector}
            </span>
          </div>
        </div>

        <div className="flex flex-col items-end gap-2">
          <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-muted-foreground group-hover:translate-x-0.5 transition-all" />
          {severities.length > 0 && (
            <div className="flex items-center gap-1.5">
              {severities.map((sev) => (
                <span key={sev} className={cn("w-2 h-2 rounded-full", SEVERITY_DOT[sev])} title={sev} />
              ))}
            </div>
          )}
        </div>
      </div>

      {inspection.summary && (
        <p className="mt-3 text-sm text-muted-foreground line-clamp-2 leading-relaxed">{inspection.summary}</p>
      )}
    </Card>
  )
}
