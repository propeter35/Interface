"use client"

import React, { useState, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import type { Inspection } from "@/lib/inspection-data"
import { Upload, FileText, Loader2, CheckCircle2, AlertTriangle, Sparkles, X } from "lucide-react"
import { cn } from "@/lib/utils"

type UploadState = "idle" | "extracting" | "success" | "error"

export function UploadModal({
  open,
  onOpenChange,
  onInspectionExtracted,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onInspectionExtracted: (inspection: Inspection) => void
}) {
  const [state, setState] = useState<UploadState>("idle")
  const [file, setFile] = useState<File | null>(null)
  const [extracted, setExtracted] = useState<Inspection | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const reset = useCallback(() => {
    setState("idle")
    setFile(null)
    setExtracted(null)
    setError(null)
  }, [])

  const handleClose = useCallback(() => {
    onOpenChange(false)
    setTimeout(reset, 300)
  }, [onOpenChange, reset])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files[0]) setFile(e.dataTransfer.files[0])
  }, [])

  const handleExtract = async () => {
    if (!file) return
    setState("extracting")
    setError(null)

    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/extract-inspection", { method: "POST", body: formData })
      if (!res.ok) throw new Error("Failed to extract inspection data")

      const data = await res.json()
      if (data.error) throw new Error(data.error)

      setExtracted(data.inspection)
      setState("success")
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setState("error")
    }
  }

  const handleConfirm = () => {
    if (extracted) {
      onInspectionExtracted(extracted)
      handleClose()
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-primary" />
            AI Document Extraction
          </DialogTitle>
          <DialogDescription>
            Upload an inspection document and AI will extract the structured data.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {state === "idle" && (
            <>
              <div
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false) }}
                onDrop={handleDrop}
                className={cn(
                  "relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 text-center",
                  isDragging ? "border-primary bg-primary/5" : "border-border hover:border-gray-300 bg-muted/30"
                )}
              >
                <input
                  type="file"
                  onChange={(e) => e.target.files?.[0] && setFile(e.target.files[0])}
                  accept=".docx,.doc,.pdf,.txt"
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />
                <div className="flex flex-col items-center gap-3">
                  <div className={cn("w-14 h-14 rounded-xl flex items-center justify-center transition-colors", isDragging ? "bg-primary/10" : "bg-muted")}>
                    <Upload className={cn("w-7 h-7 transition-colors", isDragging ? "text-primary" : "text-muted-foreground")} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Drop your document here</p>
                    <p className="text-xs text-muted-foreground mt-1">or click to browse -- DOCX, PDF, TXT supported</p>
                  </div>
                </div>
              </div>

              {file && (
                <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 border">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    <FileText className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => setFile(null)} className="text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              )}

              <Button onClick={handleExtract} disabled={!file} className="w-full">
                <Sparkles className="w-4 h-4 mr-2" /> Extract with AI
              </Button>
            </>
          )}

          {state === "extracting" && (
            <div className="flex flex-col items-center justify-center py-12">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 flex items-center justify-center">
                  <Loader2 className="w-8 h-8 text-primary animate-spin" />
                </div>
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-card border flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-primary" />
                </div>
              </div>
              <p className="text-sm font-medium text-foreground mt-4">AI is analyzing your document...</p>
              <p className="text-xs text-muted-foreground mt-1">This may take a few seconds</p>
            </div>
          )}

          {state === "success" && extracted && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-emerald-600">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-medium">Successfully extracted inspection data</span>
              </div>

              <div className="rounded-xl border overflow-hidden">
                <div className="px-4 py-3 border-b bg-muted/50">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Extracted Data Preview</p>
                </div>
                <div className="p-4 space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Type</p>
                      <p className="text-foreground font-medium">{extracted.type}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Location</p>
                      <p className="text-foreground font-medium">{extracted.location}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Inspector</p>
                      <p className="text-foreground font-medium">{extracted.inspector}</p>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-0.5">Status</p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-xs",
                          extracted.status === "pass" && "bg-emerald-50 text-emerald-700 border-emerald-200",
                          extracted.status === "fail" && "bg-red-50 text-red-700 border-red-200",
                          extracted.status === "open" && "bg-amber-50 text-amber-700 border-amber-200"
                        )}
                      >
                        {extracted.status.toUpperCase()}
                      </Badge>
                    </div>
                  </div>
                  {extracted.findings.length > 0 && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">{extracted.findings.length} Finding(s) Detected</p>
                      <div className="flex flex-wrap gap-1.5">
                        {extracted.findings.map((f, i) => (
                          <Badge
                            key={i}
                            variant="outline"
                            className={cn(
                              "text-[10px]",
                              f.severity === "critical" && "bg-red-50 text-red-700 border-red-200",
                              f.severity === "high" && "bg-orange-50 text-orange-700 border-orange-200",
                              f.severity === "medium" && "bg-amber-50 text-amber-700 border-amber-200",
                              f.severity === "low" && "bg-gray-50 text-gray-600 border-gray-200"
                            )}
                          >
                            {f.severity}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex gap-3">
                <Button variant="outline" onClick={reset} className="flex-1 bg-transparent">
                  Upload Another
                </Button>
                <Button onClick={handleConfirm} className="flex-1">
                  Add to Inspections
                </Button>
              </div>
            </div>
          )}

          {state === "error" && (
            <div className="space-y-4">
              <div className="flex flex-col items-center justify-center py-8">
                <div className="w-14 h-14 rounded-xl bg-red-50 flex items-center justify-center mb-3">
                  <AlertTriangle className="w-7 h-7 text-red-600" />
                </div>
                <p className="text-sm font-medium text-foreground">Extraction failed</p>
                <p className="text-xs text-muted-foreground mt-1 text-center max-w-sm">{error || "An unexpected error occurred."}</p>
              </div>
              <Button onClick={reset} variant="outline" className="w-full bg-transparent">
                Try Again
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
