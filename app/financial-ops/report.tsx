import { Check, ChevronRight, CircleAlert, Link2, LockKeyhole, Plus, Star, Users } from "lucide-react";

export function InvoiceTable() {
  const rows = [
    ["#4186", "$1,840", "$1,840", "$0"],
    ["#4187", "$1,150", "$1,150", "$0"],
    ["#4188", "$2,200", "$2,350", "$150"],
    ["#4189", "$3,040", "$3,040", "$0"],
    ["#4190", "$2,625", "$2,625", "$0"],
  ];
  return (
    <div className="fo-art fo-invoices" aria-hidden="true">
      <div>
        <table>
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Agreed rate</th>
              <th>Billed</th>
              <th>
                <CircleAlert size={12} /> Difference
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row[0]}>
                {row.map((value, i) => (
                  <td key={i}>{value}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const palette = ["#6389ca", "#efa66b", "#d9c172", "#87c69d", "#d2737b", "#ac89d9", "#8fcdd9"];

export function PaymentHistory() {
  return (
    <div className="fo-art fo-payments" aria-hidden="true">
      <svg viewBox="0 0 472 228" fill="none">
        {[48, 89, 130, 171].map((y, i) => (
          <g key={y}>
            <path d={`M24 ${y} H390`} stroke="#ffffff19" strokeDasharray="3 4" />
            <text x="400" y={y + 4} fontSize="12" fill="#9a9aa0">
              {60 - i * 20}d
            </text>
          </g>
        ))}
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d={`M${43 + i * 36} 25 V171`} stroke="#ffffff11" strokeDasharray="3 4" />
        ))}
        <g className="fo-points">
          {Array.from({ length: 142 }, (_, i) => {
            const x = 43 + (i % 10) * 36 + Math.sin(i * 43) * 12;
            const y =
              164 - Math.pow((Math.cos(i * 1.87) + 1) / 2, 2) * 47 - (i % 23 === 0 ? 65 : 0) - 7 * Math.cos(i * 4.1);
            return (
              <circle
                key={i}
                cx={x.toFixed(1)}
                cy={y.toFixed(1)}
                r={2.6}
                fill={palette[i % 7]}
                opacity={0.52 + (i % 4) * 0.12}
              />
            );
          })}
          <circle cx="366" cy="96" r="4" fill="#f19368" stroke="#101114" />
          <path d="M366 97l5 18 3-7 7-2Z" fill="#101114" stroke="white" strokeWidth="1.3" />
        </g>
      </svg>
      <div className="fo-hint">
        Invoice 901 <span>$4,600</span>
        <small>Open for 37 days</small>
      </div>
    </div>
  );
}

const paid = [26, 45, 31, 48, 36];
const pending = [12, 22, 17, 9, 24];

function BillChart() {
  return (
    <svg viewBox="0 0 280 219" aria-hidden="true">
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i}>
          <path d={`M6 ${18 + i * 26} H246`} stroke="#ffffff1e" strokeDasharray="2 4" />
          <text x="254" y={22 + i * 26} fill="#bbbcc2" fontSize="12">
            {70 - i * 10}
          </text>
        </g>
      ))}
      {paid.map((count, i) => (
        <g key={i} transform={`translate(${24 + i * 51} 200) scale(1 -2.6)`}>
          <rect width="9" height={count} fill="#9b9ca5" />
          <rect width="9" y={count} height={pending[i]} fill="#ce6665" />
          <rect width="9" y={count + pending[i]} height="1" fill="#dfa85d" />
        </g>
      ))}
    </svg>
  );
}

const balances = [
  ["Atlas", "$4,600"],
  ["Pioneer", "$3,250"],
  ["Oak Ridge", "$2,070"],
  ["Summit", "$1,480"],
];

export function Dashboard() {
  return (
    <figure
      className="fo-board"
      aria-label="Sample close dashboard with bills, overdue invoices, and a 30 dollar difference between a sale and a bank deposit."
    >
      <div className="fo-toolbar">
        Finance <ChevronRight size={13} /> Month-end close <Star size={15} />
        <span>Sample data</span>
        <LockKeyhole size={14} />
      </div>
      <div className="fo-tiles">
        <div>
          <strong>Bills by day</strong>
          <BillChart />
        </div>
        <div>
          <strong>Open receivables</strong>
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Amount due</th>
              </tr>
            </thead>
            <tbody>
              {balances.map(([name, amount], i) => (
                <tr key={name}>
                  <td>
                    <i style={{ backgroundColor: palette[4 - i] }} />
                    {name}
                  </td>
                  <td>{amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div>
          <strong>Deposit difference</strong>
          <div className="fo-amount">
            $30.00<small>$1,000 sale · $970 deposit</small>
          </div>
        </div>
        <div className="fo-graph">
          <strong>Collections over time</strong>
          <svg viewBox="0 0 560 160" aria-hidden="true">
            <defs>
              <linearGradient id="fo-gradient" x1="0" y1="0" x2="0" y2="1">
                <stop stopColor="#727ffd" stopOpacity=".66" />
                <stop offset="1" stopColor="#727ffd" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[24, 64, 104, 144].map((y) => (
              <path key={y} d={`M0 ${y}H560`} stroke="#ffffff28" strokeDasharray="3 5" />
            ))}
            <path
              d="M0 125 22 118 50 123 84 99 110 94 140 97 179 76 214 80 244 54 274 51 305 60 340 51 380 56 402 43 434 46 460 30 489 27 520 33 560 6V160H0"
              fill="url(#fo-gradient)"
              stroke="#8492f8"
              strokeWidth="2"
            />
          </svg>
        </div>
        <div>
          <strong>Items to review</strong>
          <div className="fo-amount">12</div>
        </div>
      </div>
    </figure>
  );
}

export function Overview() {
  return (
    <div className="fo-art fo-overview" aria-hidden="true">
      <div>
        <span>Invoices matched</span>
        <b>148</b>
      </div>
      <div>
        <span>Payments received</span>
        <div className="fo-bars">
          {[66, 68, 82, 46, 74].map((count, i) => (
            <i key={i} style={{ height: count + "%", opacity: 0.28 + i * 0.18 }} />
          ))}
        </div>
      </div>
      <div>
        <span>Open invoices</span>
        <table>
          <tbody>
            {balances.slice(0, 2).map(([name, value]) => (
              <tr key={name}>
                <td>{name}</td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div>
        <Plus size={16} />
      </div>
    </div>
  );
}

export function Permissions() {
  return (
    <div className="fo-art fo-permissions" aria-hidden="true">
      <div>
        <div>
          <Link2 size={20} />
          <span>
            <LockKeyhole /> Access
          </span>
        </div>
        <div>
          <span>
            <LockKeyhole /> Finance only <Check />
          </span>
          <span>
            <Users /> Workspace
          </span>
        </div>
      </div>
    </div>
  );
}
