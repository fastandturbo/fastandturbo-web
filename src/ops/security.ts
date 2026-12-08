/** Block cross-site state-changing requests; allow missing header (same-origin tools). */
export function rejectCrossSiteMutation(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") {
    return new Response(JSON.stringify({ error: "Cross-site request blocked" }), {
      status: 403,
      headers: { "content-type": "application/json" },
    });
  }
  return null;
}
