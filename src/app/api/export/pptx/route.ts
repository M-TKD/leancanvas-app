import { NextRequest, NextResponse } from "next/server";

/**
 * PowerPoint export endpoint.
 * TODO: Implement with pptxgenjs
 */
export async function POST(req: NextRequest) {
  const { projectId } = await req.json();

  const placeholder = `ConceptFlow PPTX Export - Project ${projectId}`;

  return new NextResponse(placeholder, {
    status: 200,
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "Content-Disposition": `attachment; filename="concept-flow-${projectId}.pptx"`,
    },
  });
}
