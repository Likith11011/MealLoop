export interface McpStatus {
  mode: "simulated" | "reachable";
  label: string;
  detail: string;
  tools: string[];
}

function parse(raw: string) {
  try { return JSON.parse(raw); } catch {
    const line = raw.split("\n").find((l) => l.startsWith("data:"));
    return line ? JSON.parse(line.slice(5).trim()) : null;
  }
}

export async function mcpStatus(): Promise<McpStatus> {
  const url = process.env.SWIGGY_MCP_URL;
  const token = process.env.SWIGGY_MCP_TOKEN;
  if (!url) {
    return { mode: "simulated", label: "Simulated adapter", tools: [],
      detail: "SWIGGY_MCP_URL is not set. Restaurants, menus, cart and orders are demo data." };
  }
  try {
    const res = await fetch(url, {
      method: "POST", cache: "no-store",
      headers: {
        "Content-Type": "application/json", Accept: "application/json, text/event-stream",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list", params: {} }),
    });
    const json = parse(await res.text());
    const tools: string[] = json?.result?.tools?.map((t: any) => t.name) ?? [];
    if (!tools.length) throw new Error("No tools returned (auth or handshake may be required).");
    return { mode: "reachable", label: "MCP reachable (ordering still simulated)", tools,
      detail: "Tool names discovered via tools/list. Map their schemas before enabling live search or ordering." };
  } catch (e: any) {
    return { mode: "simulated", label: "MCP unreachable, simulated", tools: [],
      detail: `Could not list MCP tools: ${e?.message ?? "unknown error"}. Falling back to demo data.` };
  }
}