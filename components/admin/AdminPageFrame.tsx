import type { ReactNode } from "react";

const widths = {
  form: "max-w-3xl",
  report: "max-w-4xl",
  analytics: "max-w-6xl",
};

type AdminPageProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  width?: keyof typeof widths;
  children: ReactNode;
};

export function AdminPageFrame({ title, description, action, width = "report", children }: AdminPageProps) {
  return (
    <main className={`mx-auto w-full px-6 py-10 text-ink sm:py-14 ${widths[width]}`}>
      <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <hgroup className="min-w-0">
          <h1 className="text-4xl font-medium tracking-tight">{title}</h1>
          {description && <p className="mt-2 text-base text-muted-ash wrap-anywhere">{description}</p>}
        </hgroup>
        {action}
      </header>
      {children}
    </main>
  );
}

export function AdminStats({ entries }: { entries: [string, number | string][] }) {
  return (
    <ul className={`mb-8 grid grid-cols-2 gap-4 ${entries.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-4"}`}>
      {entries.map(([label, value]) => (
        <li key={label} className="border-t border-surface py-3">
          <p className="mb-2 text-sm text-muted-ash">{label}</p>
          <p className="text-2xl font-medium tracking-tight tabular-nums sm:text-3xl">{value}</p>
        </li>
      ))}
    </ul>
  );
}

export function AdminTable({ label, headings, children }: {
  label: string;
  headings: string[];
  children: ReactNode;
}) {
  return (
    <section aria-label={label} tabIndex={0} className="overflow-x-auto focus-visible:outline-2">
      <table className="w-full min-w-2xl text-left text-sm wrap-anywhere" aria-label={label}>
        <thead className="bg-surface">
          <tr>{headings.map(heading => <th key={heading} scope="col" className="px-3 py-3 font-medium">{heading}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-surface [&_td]:p-3 [&_td]:align-top [&_tr:hover]:bg-surface/40 [&_p]:text-muted-ash">
          {children}
        </tbody>
      </table>
    </section>
  );
}
