import { NextRequest, NextResponse } from "next/server";

/**
 * PDF export endpoint.
 * In MVP, returns a simple HTML-based PDF-like response.
 * In production, use @react-pdf/renderer or Puppeteer.
 */
export async function POST(req: NextRequest) {
  const { projectId } = await req.json();

  // Placeholder: return a simple text response for now
  // TODO: Implement with @react-pdf/renderer
  const content = `ConceptFlow Export - Project ${projectId}\n\nPDF export will be available in the next release.`;

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="concept-flow-${projectId}.pdf"`,
    },
  });
}
