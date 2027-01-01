import { getCloudflareContext } from "@opennextjs/cloudflare";

export type RuntimeEnv = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  OPS_USERS?: string;
  OPS_SECRET?: string;
  bindingNames?: string[];
};

function str(env: Record<string, unknown>, key: string) {
  const value = env[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

export async function runtimeEnv(): Promise<RuntimeEnv> {
  let bound: Record<string, unknown> = {};
  try {
    const ctx = await getCloudflareContext({ async: true });
    bound = { ...(ctx.env as Record<string, unknown>) };
  } catch {
    bound = {};
  }
  const proc = process.env as Record<string, string | undefined>;
  return {
    SUPABASE_URL: str(bound, "SUPABASE_URL") || proc.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY:
      str(bound, "SUPABASE_SERVICE_ROLE_KEY") || proc.SUPABASE_SERVICE_ROLE_KEY,
    OPS_USERS: str(bound, "OPS_USERS") || proc.OPS_USERS,
    OPS_SECRET: str(bound, "OPS_SECRET") || proc.OPS_SECRET,
    bindingNames: Object.keys(bound).sort(),
  };
}
