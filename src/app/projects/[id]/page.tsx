"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

// Redirect /projects/[id] → /projects/[id]/lean-canvas
export default function ProjectRootPage() {
  const params = useParams();
  const router = useRouter();

  useEffect(() => {
    router.replace(`/projects/${params.id}/lean-canvas`);
  }, [params.id, router]);

  return null;
}
