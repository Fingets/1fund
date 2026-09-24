import "server-only";
import { issueToken } from "@/lib/auth/tokens";
import { createQueryClient } from "./query";
export function createPublicClient() {
  return createQueryClient(() => issueToken());
}
