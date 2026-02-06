import Anthropic from "@anthropic-ai/sdk"

const client = new Anthropic()

const EXTRACTION_PROMPT = `You are an AI assistant specialized in extracting inspection and safety compliance data from documents for the oil & gas industry.

Extract the following information from this document and return it as valid JSON (no markdown, no code fences, just the JSON object):

{
  "id": "Inspection ID or report number if present, or null",
  "location": "Location of the inspection (platform, facility, terminal name)",
  "type": "Type of inspection (e.g., Structural Integrity Check, Contractor Safety Orientation, PSM Audit)",
  "date": "Date in YYYY-MM-DD format",
  "inspector": "Name of the inspector or certifying person",
  "status": "pass or fail or open",
  "summary": "1-2 sentence description",
  "findings": [
    {
      "severity": "critical or high or medium or low",
      "description": "Description of the finding",
      "osha_ref": "OSHA reference code or null"
    }
  ]
}

Status rules:
- "pass" if the inspection passed or certification was completed successfully
- "fail" if there were violations, failures, or incomplete required items
- "open" if the inspection is ongoing or has unresolved issues

Pay special attention to:
- Safety violations or compliance gaps
- Missing certifications or incomplete training
- Structural issues or maintenance concerns
- Any handwritten notes which may indicate incomplete items

Be thorough but concise in your extraction.`

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const file = formData.get("file") as File

    if (!file) {
      return Response.json({ error: "No file provided" }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const base64Data = Buffer.from(bytes).toString("base64")

    // Build content blocks based on file type
    const contentBlocks: Anthropic.MessageCreateParams["messages"][0]["content"] = [
      { type: "text" as const, text: EXTRACTION_PROMPT },
    ]

    if (file.name.endsWith(".pdf")) {
      (contentBlocks as any[]).push({
        type: "document",
        source: {
          type: "base64",
          media_type: "application/pdf",
          data: base64Data,
        },
      })
    } else if (file.name.endsWith(".txt")) {
      const textContent = Buffer.from(bytes).toString("utf-8")
      ;(contentBlocks as any[]).push({
        type: "text",
        text: `\n\nDocument content:\n${textContent}`,
      })
    } else {
      // For docx/doc files, send as base64 document
      (contentBlocks as any[]).push({
        type: "document",
        source: {
          type: "base64",
          media_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          data: base64Data,
        },
      })
    }

    const message = await client.messages.create({
      model: process.env.LLM_MODEL!,
      max_tokens: 1024,
      messages: [
        {
          role: "user",
          content: contentBlocks,
        },
      ],
    })

    // Extract text response
    const textBlock = message.content.find((block) => block.type === "text")
    if (!textBlock || textBlock.type !== "text") {
      throw new Error("No text response from AI")
    }

    // Parse the JSON from the response
    let extractedData
    try {
      let jsonStr = textBlock.text.trim()
      if (jsonStr.startsWith("```")) {
        jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "")
      }
      extractedData = JSON.parse(jsonStr)
    } catch {
      throw new Error("Failed to parse extraction response as JSON")
    }

    // Generate ID if not present
    if (!extractedData.id) {
      const dateParts = extractedData.date?.split("-") || ["2025", "01"]
      const randomNum = Math.floor(Math.random() * 900) + 100
      extractedData.id = `INS-${dateParts[0]}-${randomNum}`
    }

    return Response.json({ inspection: extractedData })
  } catch (error) {
    console.error("Extraction error:", error)
    return Response.json(
      { error: "Failed to extract inspection data" },
      { status: 500 }
    )
  }
}
