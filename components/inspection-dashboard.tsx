"use client"

import { useState, useMemo } from "react"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { InspectionCard } from "@/components/inspection-card"
import { InspectionDetail } from "@/components/inspection-detail"
import { UploadModal } from "@/components/upload-modal"
import { initialInspectionData, type Inspection } from "@/lib/inspection-data"
import {
  Search, Upload, Filter, X, AlertTriangle, CheckCircle2, Clock,
  LayoutList, FileSearch, TrendingUp, ShieldAlert, Settings, UserCircle,
} from "lucide-react"
import { cn } from "@/lib/utils"

type StatusFilter = "all" | "pass" | "fail" | "open"

function StatsBar({ inspections }: { inspections: Inspection[] }) {
  const total = inspections.length
  const passed = inspections.filter((i) => i.status === "pass").length
  const failed = inspections.filter((i) => i.status === "fail").length
  const open = inspections.filter((i) => i.status === "open").length
  const criticals = inspections.reduce((n, i) => n + i.findings.filter((f) => f.severity === "critical").length, 0)
  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0

  const cards = [
    { label: "Total", value: total, icon: FileSearch, color: "text-muted-foreground" },
    { label: "Pass Rate", value: `${passRate}%`, icon: TrendingUp, color: passRate >= 70 ? "text-emerald-600" : "text-amber-600" },
    { label: "Passed", value: passed, icon: CheckCircle2, color: "text-emerald-600" },
    { label: "Failed", value: failed, icon: AlertTriangle, color: "text-red-600" },
    { label: "Open", value: open, icon: Clock, color: "text-amber-600" },
    { label: "Critical", value: criticals, icon: ShieldAlert, color: criticals > 0 ? "text-red-600" : "text-muted-foreground" },
  ]

  return (
    <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
      {cards.map((s) => (
        <div key={s.label} className="bg-card border rounded-xl p-3 hover:shadow-sm transition-shadow">
          <div className="flex items-center gap-2 mb-1">
            <s.icon className={cn("w-4 h-4", s.color)} />
            <p className="text-[11px] text-muted-foreground font-medium">{s.label}</p>
          </div>
          <p className="text-2xl font-bold text-foreground">{s.value}</p>
        </div>
      ))}
    </div>
  )
}

export function InspectionDashboard() {
  const [inspections, setInspections] = useState<Inspection[]>(initialInspectionData.inspections)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all")
  const [selected, setSelected] = useState<Inspection | null>(null)
  const [uploadOpen, setUploadOpen] = useState(false)

  const filtered = useMemo(() => {
    return inspections
      .filter((ins) => {
        if (statusFilter !== "all" && ins.status !== statusFilter) return false
        if (search.trim()) {
          const q = search.toLowerCase()
          return ins.location.toLowerCase().includes(q) || ins.type.toLowerCase().includes(q) || ins.inspector.toLowerCase().includes(q) || ins.id.toLowerCase().includes(q)
        }
        return true
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }, [inspections, search, statusFilter])

  const counts = useMemo(() => ({
    all: inspections.length,
    pass: inspections.filter((i) => i.status === "pass").length,
    fail: inspections.filter((i) => i.status === "fail").length,
    open: inspections.filter((i) => i.status === "open").length,
  }), [inspections])

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card/80 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 lg:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <Image
                src="/logo.png"
                alt="Interface logo"
                width={28}
                height={28}
                className="rounded"
              />
              <span className="text-lg font-semibold tracking-tight text-foreground">Interface</span>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-foreground hidden sm:block">{initialInspectionData.company}</span>
              <Button onClick={() => setUploadOpen(true)} size="sm">
                <Upload className="w-4 h-4 mr-2" /> Upload Document
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <Settings className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-muted-foreground">
                <UserCircle className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 lg:px-6 py-6">
        <div className="mb-6">
          <StatsBar inspections={inspections} />
        </div>

        {/* Filters + Search */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)} className="w-full sm:w-auto">
            <TabsList className="h-9">
              {([
                { value: "all", label: "All", Icon: LayoutList },
                { value: "fail", label: "Failed", Icon: AlertTriangle },
                { value: "open", label: "Open", Icon: Clock },
                { value: "pass", label: "Passed", Icon: CheckCircle2 },
              ] as const).map(({ value, label, Icon }) => (
                <TabsTrigger key={value} value={value} className="text-xs">
                  <Icon className="w-3.5 h-3.5 mr-1.5" />
                  {label}
                  <span className="ml-1.5 text-[10px] opacity-60">{counts[value]}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search location, type, or inspector..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
            {search && (
              <Button variant="ghost" size="icon" onClick={() => setSearch("")} className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 text-muted-foreground hover:text-foreground">
                <X className="w-3.5 h-3.5" />
              </Button>
            )}
          </div>
        </div>

        {/* Content: list + detail */}
        <div className="flex gap-6">
          <div className={cn("flex-1 transition-all duration-300", selected ? "lg:w-1/2" : "w-full")}>
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-center">
                <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mb-4">
                  <Filter className="w-8 h-8 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-1">No inspections found</h3>
                <p className="text-sm text-muted-foreground max-w-sm">
                  {search || statusFilter !== "all" ? "Try adjusting your search or filter criteria" : "Upload a document to add your first inspection"}
                </p>
                {(search || statusFilter !== "all") && (
                  <Button variant="outline" onClick={() => { setSearch(""); setStatusFilter("all") }} className="mt-4 bg-transparent">
                    Clear filters
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                {filtered.map((ins) => (
                  <InspectionCard key={ins.id} inspection={ins} onClick={() => setSelected(ins)} isSelected={selected?.id === ins.id} />
                ))}
              </div>
            )}
          </div>

          {selected && (
            <div className="hidden lg:block w-1/2 sticky top-20 h-[calc(100vh-6rem)]">
              <div className="h-full rounded-xl border overflow-hidden shadow-sm">
                <InspectionDetail inspection={selected} onClose={() => setSelected(null)} />
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Mobile detail sheet */}
      {selected && (
        <div className="lg:hidden fixed inset-0 z-50">
          <div className="absolute inset-0 bg-foreground/20 backdrop-blur-sm" onClick={() => setSelected(null)} />
          <div className="absolute inset-x-0 bottom-0 top-16 bg-card rounded-t-2xl border-t overflow-hidden animate-in slide-in-from-bottom duration-300">
            <InspectionDetail inspection={selected} onClose={() => setSelected(null)} />
          </div>
        </div>
      )}

      <UploadModal open={uploadOpen} onOpenChange={setUploadOpen} onInspectionExtracted={(ins) => setInspections((prev) => [ins, ...prev])} />
    </div>
  )
}
