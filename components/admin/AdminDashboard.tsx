import { ArrowRight } from "lucide-react";
import { Btn } from "@/components/ui/Btn";

const tools = [
  ["Client portals", "Edit existing portals", "/admin/portals"],
  ["Analytics", "Sessions, time and sections viewed", "/admin/analytics"],
  ["Operations", "System health, leads and activity", "/admin/ops"],
  ["Services and pricing", "Offerings, tiers and fees", "/admin/pricing"],
];

export default function AdminDashboard() {
  return (
    <nav aria-label="Admin tools">
      <Btn as="a" href="/admin/portals/new">New portal</Btn>
      <ul className="mt-6 divide-y divide-surface border-y border-surface">
        {tools.map(([name, description, href]) => (
          <li key={href}>
            <a href={href} className="flex items-center justify-between gap-4 py-4 hover:bg-surface/40">
              <hgroup>
                <h2 className="text-lg font-medium tracking-tight">{name}</h2>
                <p className="mt-1 text-sm text-muted-ash">{description}</p>
              </hgroup>
              <ArrowRight size={18} aria-hidden="true" className="shrink-0" />
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
