// Keep measurements in the same coordinate system as the marks. The adjacent
// status and expandable records provide the complete text equivalent.
function Parts({ required, onHand, reserved }: { required: number; onHand: number; reserved: number }) {
  const free = onHand - reserved;
  return <>
    {Array.from({ length: required }, (_, index) =>
      <g key={index} className={index >= onHand ? "stock-missing" : index >= free ? "stock-held" : "stock-free"}
        transform={`translate(${16 + index % 20 * 13.85} ${12 + Math.floor(index / 20) * 12.6})`}>
        <path d="M1 0h7l1 1v7L8 9H1L0 8V1z"/>
        {index < onHand && <circle cx="4.5" cy="4.5" r="2.1"/>}
      </g>
    )}
    <text x="16" y="107">{free} free</text>
    <text className="proof-ink" x="113" y="107">{reserved} reserved</text>
    <text textAnchor="end" x="288" y="107">{required - onHand} missing</text>
  </>;
}

function Schedules({ issued, counted, original }: { issued: number; counted: number; original: number }) {
  return <>
    <path d="M16 5H284M16 41H284M16 77H284M16 113H284" className="proof-rule"/>
    <g className="proof-guides">
      <text x="19" y="28">Original schedule</text>
      <text x="279" y="28" textAnchor="end">{original} sets</text>
    </g>
    <text x="19" y="64">Addendum 3</text>
    <text x="279" y="64" textAnchor="end">{issued} sets</text>
    <g className="schedule-match">
      <text x="19" y="100">Latest takeoff</text>
      <text x="279" y="100" textAnchor="end">{counted} sets</text>
    </g>
    <path className="proof-pencil" pathLength="1" d="M226 46c-11 9-8 47 0 59 9 9 48 7 56 0s7-50 1-57c-5-6-43-8-57-2"/>
  </>;
}

function FloorPlan() {
  return <>
    <g stroke="currentColor" strokeWidth="1.5" fill="none">
      <path d="M12 15h65v15M96 15h51v83H96M12 15v83h26m-26-52h27m81 0h27m-27 0v52M38 46v52"/>
      <path className="proof-guides" d="M7 41h36v60H7m68-91h25m25 39v44h19m-105 9v7m58-7v7M15 27h9v8h-9z"/>
      <path strokeDasharray="3 4" className="proof-guides" d="M41 100h52M42 96V46a50 50 0 0 1 50 50"/>
      <g className="door-overlay" stroke="var(--pm-pending)">
        <path d="M43 98V48a50 50 0 0 1 50 50M47 98V48h-4M39 98h11m38 0h10"/>
        <path strokeWidth="1" d="M62 74h41l68-41h96"/>
        <circle cx="62" cy="74" r="3" fill="var(--pm-pending)"/>
      </g>
    </g>
    <text className="proof-ink" x="174" y="26">Door D14</text>
    <text x="174" y="64">Ratings match</text>
    <text x="174" y="87">Comment open</text>
  </>;
}

export function SampleDiagram({ id, values }: { id: string; values: readonly (string | number)[] }) {
  const [first, second, third] = values.map(Number);
  return (
    <svg className="sample-diagram" viewBox="0 0 300 120" aria-hidden="true">
      {id === "manufacturing" ? <Parts required={first} onHand={second} reserved={third}/> :
        id === "construction" ? <Schedules original={first} issued={second} counted={third}/> : <FloorPlan/>}
    </svg>
  );
}
