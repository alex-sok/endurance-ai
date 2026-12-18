import { equal, nonProduction } from "@/lib/security-store";

/**
 * Bearer gate for POST /api/internal/portals/sections.
 * Unset PORTAL_PUBLISH_SECRET denies every request.
 */
export function authorizePublish(request: Request): boolean {
  const secret = nonProduction ? process.env.STAGING_PORTAL_PUBLISH_SECRET : process.env.PORTAL_PUBLISH_SECRET;
  return !!secret && secret.length >= 32 && equal(request.headers.get("authorization") ?? "", "Bearer " + secret);
}
