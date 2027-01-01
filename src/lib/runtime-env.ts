import { getCloudflareContext } from "@opennextjs/cloudflare";

export type RuntimeEnv = {
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
  OPS_USERS?: string;
  OPS_SECRET?: string;
};

export async function runtimeEnv(): Promise<RuntimeEnv> {
  let bound: RuntimeEnv = {};
  try {
    const ctx = await getCloudflareContext({ async: true });
    bound = (ctx.env ?? {}) as RuntimeEnv;
  } catch {
    bound = {};
  }
  return {
    SUPABASE_URL: bound.SUPABASE_URL || process.env.SUPABASE_URL,
    SUPABASE_SERVICE_ROLE_KEY:
      bound.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY,
    OPS_USERS: bound.OPS_USERS || process.env.OPS_USERS,
    OPS_SECRET: bound.OPS_SECRET || process.env.OPS_SECRET,
  };
}
