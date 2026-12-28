import { Glass, Ground, Pines } from "./details";

function Tower({ x, w, h, cols, rows }: { x: number; w: number; h: number; cols: number; rows: number }) {
  return (
    <g transform={`translate(${x} ${147 - h})`}>
      <path d={`M0 0h${w}v${h}H0zM8 0v-5h${w / 2}v5`} />
      <Glass x={4} y={5} w={w - 8} h={h - 5} cols={cols} rows={rows} />
      <path data-ink="detail" d={`M2 3h${w - 4}`} />
    </g>
  );
}

export function Properties() {
  return (
    <>
      <path data-ink="seam" d="M37 132v-31h42V77h22v-9h57v58M217 136V96h76V67h69v57m65-26h35V80h46v25h36v37" />
      <Tower x={97} w={73} h={65} cols={6} rows={5} />
      <Tower x={150} w={92} h={106} cols={10} rows={9} />
      <Tower x={332} w={75} h={119} cols={8} rows={10} />
      <path data-ink="detail" d="M363 23v-13m8 13v-7M192 36V21" />
      <Tower x={386} w={110} h={80} cols={9} rows={6} />
      {[79, 92, 105, 118, 131].map((y) => (
        <path key={y} data-ink="rim" d={`M381 ${y}h120v3H381z`} />
      ))}
      <path data-ink="bright" d="M240 147V66h96v81z" />
      <Glass x={248} y={72} w={80} h={51} cols={7} rows={4} />
      <Glass x={249} y={126} w={78} h={21} cols={6} />
      <path d="M260 125h56v4h-56zM277 130h22v17h-22z" />
      <path data-ink="detail" d="M288 131v15" />
      <Pines
        trees={[
          [54, 34],
          [78, 50],
          [104, 28],
          [181, 37],
          [212, 53],
          [228, 32],
          [355, 44],
          [376, 27],
          [482, 36],
          [509, 51],
          [531, 38],
          [550, 22],
        ]}
      />
      <Ground />
    </>
  );
}

export function TwinLobbies() {
  return (
    <>
      <path data-ink="seam" d="M50 145v-33h33V88h46v56m329-7V77h43v37h24v29M240 94V81h16V67h88v14h16v13" />
      {[116, 362].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 147V37h122v110zM-4 37v-5h130v5zM12 32v-9h35v9m20 0v-7h35v7" />
          <path data-ink="seam" d="M17 26h25m-25 3h25m30-1h25" />
          <Glass x={7} y={43} w={108} h={66} cols={9} rows={6} />
          <Glass x={8} y={116} w={106} h={31} cols={8} rows={2} />
          <path d="M-6 109h134v6H-6zM40 147v-27h42v27z" />
          <path data-ink={x === 362 ? "bright" : "detail"} d="M46 146v-21h30v21m-15 0v-21" />
        </g>
      ))}
      <path d="M236 93h128v23H236z" />
      <Glass x={241} y={97} w={118} h={15} cols={12} />
      <path data-ink="detail" d="M280 147v-6h40v6m-38-6v-8h36v8" />
      <Pines
        trees={[
          [66, 26],
          [84, 43],
          [108, 55],
          [224, 39],
          [246, 30],
          [259, 21],
          [344, 26],
          [378, 42],
          [486, 37],
          [509, 55],
          [533, 34],
        ]}
      />
      <Ground />
    </>
  );
}

export function CityLibrary() {
  return (
    <>
      <path data-ink="seam" d="M41 136V93h53V78h63v53m273-16V64h47v8h16v24h36v40M188 37V27h72v10" />
      <path d="M134 139V44h209v94M124 37h230v7H124z" />
      <Glass x={146} y={44} w={186} h={54} cols={13} rows={2} />
      {Array.from({ length: 14 }, (_, i) => (
        <path key={i} data-ink="rim" d={`M${144 + i * 14.4} 45v49h4V45`} />
      ))}
      <path d="M323 139V76h160v63zM311 70h185v6H311z" />
      <Glass x={331} y={76} w={145} h={58} cols={12} rows={2} />
      <path d="M106 139V99h255v40z" />
      <path data-ink="bright" d="M93 92h299v7H93z" />
      <Glass x={118} y={101} w={235} h={38} cols={15} />
      <path data-ink="detail" d="M142 137v-38m84 38v-38m63 38v-38m94 38v-38" />
      <path d="M212 139v-28h54v28zM205 108h68v4h-68z" />
      <path data-ink="detail" d="M225 113v25m14 0v-25m14 0v25" />
      <path data-ink="seam" d="M359 115l18-16m-16 20 13-11m36 6 16-15m-10 15 10-9" />
      <path d="M98 139h394v8H98zM206 138h103v3H206zm-6 3h115v3H200zm-6 3h127v3H194z" />
      <Pines
        trees={[
          [55, 40],
          [81, 63],
          [96, 32],
          [128, 40],
          [456, 41],
          [496, 55],
          [513, 32],
          [540, 43],
        ]}
      />
      <Ground />
    </>
  );
}

export function Court() {
  return (
    <>
      {[101, 372].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 136V79h126v57zM-4 74h135v5H-4zM7 74v-6h112v6" />
          {Array.from({ length: 6 }, (_, i) => (
            <path key={i} data-ink="detail" d={`M${11 + 18 * i} 127V92a5 5 0 0 1 10 0v35z`} />
          ))}
          <path data-ink="seam" d="M4 111h118m-118 3h118" />
        </g>
      ))}
      <path d="M188 134V66h224v68z" />
      {[240, 300, 360].map((x) => (
        <path key={x} data-ink="rim" d={`M${x - 10} 134v-31a10 10 0 0 1 20 0v31zm10 0v-29`} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <g key={i} transform={`translate(${189 + i * 30} 0)`}>
          <path d="M-3 77h18v4H-3zM0 81h12v48H0zm-3 48h18v5H-3z" />
          <path data-ink="seam" d="M4 84v42m4 0V84" />
        </g>
      ))}
      <path d="M175 63h250v14H175zM91 134h418v13H91z" />
      <path data-ink="bright" d="M163 63l137-40 137 40z" />
      <path data-ink="detail" d="M198 58l102-29 102 29zM181 67h238M181 73h238M164 134h272m-279 4h286m-294 5h302" />
      <circle data-ink="rim" cx={300} cy={46} r={7} />
      <Pines
        trees={[
          [55, 28],
          [75, 58],
          [99, 39],
          [126, 31],
          [477, 38],
          [509, 55],
          [536, 44],
        ]}
      />
      <Ground />
    </>
  );
}
