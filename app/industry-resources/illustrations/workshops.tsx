import { Glass, Ground, Hills, Pines } from "./details";

export function CastingLine() {
  return (
    <>
      <path data-ink="seam" d="M39 88V64l76-33v33l76-33v33l76-33v33l76-33v33l76-33v33l76-33v33h62v24M44 69h507M55 77h466" />
      {[60, 444].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Glass x={0} y={84} w={94} h={54} cols={6} rows={3} />
          <path data-ink="rim" d="M6 117h52v29H6zM61 111h39v35H61zM70 104h23v7H70z" />
          <path data-ink="seam" d="M13 123h39m-39 5h39m-39 5h39m-39 5h39m15-17h25m-25 5h25" />
        </g>
      ))}
      <path d="M181 145v-9h8V94h27v42h8v9zM191 95l-13-50 14-5 22 53zM185 37l73 20-3 10-76-16z" />
      <path data-ink="detail" d="M196 57l10 29m-11-40 43 12M194 106h17m-17 5h17" />
      <path d="M189 45a7 7 0 1 0-14 0 7 7 0 1 0 14 0M211 94a9 9 0 1 0-18 0 9 9 0 1 0 18 0" />
      <path d="M249 74V60h11v14h11v5h-33v-5zM238 79v10h4V79zm29 0v10h4V79z" />
      <path d="M362 145V48h64v97zM357 44h74v9h-74zM379 44V31h30v13zM373 65h42v62h-42z" />
      <path data-ink="detail" d="M382 67v14h-4v6h32v-6h-4V67m-23 44h23m-12-44v13" />
      <path d="M97 111h365v15H97zM133 126v21h8v-21zm212 0v21h8v-21zm90 0v21h8v-21z" />
      {Array.from({ length: 29 }, (_, i) => (
        <circle key={i} data-ink="seam" cx={105 + 12.5 * i} cy={118.5} r={3.5} />
      ))}
      {[135, 254, 300, 394].map((x) => (
        <g key={x} transform={`translate(${x} 110)`}>
          <path data-ink={x === 254 ? "bright" : "rim"} d="M-17 0v-6h6v-10h4v-4H7v4h4V-6h6v6z" />
          <path data-ink="seam" d="M-11-6h22m-22-10h22m-18 1v8M7-15v8" />
        </g>
      ))}
      <Ground />
    </>
  );
}

export function JobSite() {
  return (
    <>
      <path data-ink="seam" d="M40 141v-37h25V91h17v-9h40v60m42-23h20V96h40v35m165-4h31V85h24V71h15v14h17v28h49v27" />
      <path d="M118 146V49h14v97zM110 147v-8h31v8zM62 43h290v8H62zM68 51v12h34V51zM133 51h19v15h-19z" />
      <path data-ink="detail" d="M65 43l59-26 147 26M110 43l14-26 15 26M137 54h11v7h-11zM269 51l5 10 5-10m-30 9 25-9 25 9" />
      <path
        data-ink="seam"
        d={
          Array.from({ length: 20 }, (_, i) => `M${64 + i * 14} 50l7-7 7 7`).join("") +
          Array.from({ length: 6 }, (_, i) => `M118 ${54 + i * 14}l14 14m0-14-14 14`).join("")
        }
      />
      <path data-ink="bright" d="M236 70h76v5h-76z" />
      <path data-ink="rim" d="M334 61h49v86h-49zM339 61V54h40v7M193 146V95h225v51" />
      {[96, 119, 142].map((y) => (
        <g key={y} transform={`translate(188 ${y})`}>
          {Array.from({ length: 7 }, (_, i) => (
            <path key={i} d={`M${12 + i * 35} 0v-17h4V0`} />
          ))}
          <path d="M0 0h238v5H0z" />
          <path data-ink="seam" d="M7-7h224M7-11h224" />
        </g>
      ))}
      <path d="M56 121h49v26H56zM52 117h57v4H52zM443 142h76v5h-76zM443 137h76v5h-76zM452 132h56v5h-56z" />
      <Glass x={64} y={127} w={24} h={10} cols={3} />
      <Pines
        trees={[
          [536, 42],
          [554, 26],
        ]}
      />
      <Ground />
    </>
  );
}

export function ServiceBay() {
  return (
    <>
      <path data-ink="seam" d="M72 105V43h456v60M49 38h503M72 49h456M81 55h428" />
      {[95, 412].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <Glass x={0} y={64} w={92} h={47} cols={6} rows={3} />
          <path d="M-9 113h79v30H-9zM-12 109h85v4h-85zM0 143v4m62-4v4" />
          <path data-ink="seam" d="M-3 120h66m-66 6h66m-66 6h66m-66 6h66" />
        </g>
      ))}
      <path data-ink="detail" d="M153 49v23h46V49M400 49v23h46V49M269 49v12h63V49" />
      <path d="M229 145V54h11v91zM365 145V54h11v91zM218 147v-4h32v4zm137 0v-4h33v4zM214 109h173v6H214z" />
      <path
        data-ink="bright"
        d="M201 99l3-18 24-4 36-20h55q7 1 32 20l38 5q9 2 10 11v8h-17a14 14 0 0 0-28 0H254a14 14 0 0 0-28 0z"
      />
      <path d="M242 77l26-16h17v16zm48-16h28l23 16h-51z" />
      <path data-ink="detail" d="M205 86h12m166 0h12M265 83h10m20 0h10m45-4 26 4m-118 12h90" />
      {[240, 368].map((x) => (
        <g key={x} transform={`translate(${x} 98)`}>
          <circle r={11} />
          <circle data-ink="detail" r={6} />
          <path data-ink="seam" d="M-5 0H5M0-5V5" />
        </g>
      ))}
      <path d="M193 145v-27h20v27zm197 0v-22h14v22z" />
      <Ground />
    </>
  );
}

export function WindFarm() {
  return (
    <>
      <Hills />
      <path data-ink="rim" d="M30 132q66-21 143-7t125 2 143-2 129-8" />
      {[
        [129, 73, 1, 22],
        [228, 87, 0.73, 37],
        [369, 65, 1.1, -6],
        [473, 81, 0.79, 28],
      ].map(([x, y, k, a]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${k})`}>
          <path d="M-3 54l2-54h2l2 54zM-6 54h12v3H-6z" />
          {[0, 120, 240].map((turn) => (
            <path
              key={turn}
              data-ink={x === 369 ? "bright" : "rim"}
              transform={`rotate(${a + turn})`}
              d="M0-2Q-5-11 0-45Q3-37 2-4Z"
            />
          ))}
          <circle r={3} />
        </g>
      ))}
      <Pines
        trees={[
          [48, 28],
          [67, 44],
          [85, 33],
          [504, 32],
          [526, 52],
          [545, 29],
        ]}
      />
      {[166, 255, 344].map((x) => (
        <g key={x} transform={`translate(${x} 118)`}>
          <path d="M0 20L8 0H87L79 20ZM16 20v9m46-9v9" />
          <path data-ink="seam" d="M4 10h79M21 0l-8 20M34 0l-8 20M47 0l-8 20M60 0l-8 20M73 0l-8 20" />
        </g>
      ))}
      <Ground />
    </>
  );
}
