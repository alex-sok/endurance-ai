import { unlock } from "@/lib/gates";

export async function POST(request: Request) {
  return unlock("investments",request);
}
