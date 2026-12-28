import { Glass, Ground, Hills, Pines } from "./details";

export function Household() {
  return (
    <>
      <Hills />
      <path d="M134 146V87h118v60M119 87l74-42h171l53 42z" />
      <path data-ink="seam" d="M143 80h250m-236-7h226m-214-7h209m-195-7h184M328 46V31h13v21" />
      <path d="M153 146V79l66-49 66 49v67zM138 84l81-61 81 61-3 5-78-58-78 58z" />
      <Glass x={204} y={54} w={30} h={28} cols={3} rows={2} />
      <path d="M282 147V85h137v62zm-5-62 25-34h98l31 34z" />
      <path data-ink="seam" d="M281 80h145m-139-7h132m-127-7h121m-116-7h110M158 91h118M180 76h18m42 0h16m-65-9h7m42 0h5" />
      <Glass x={299} y={94} w={98} h={47} cols={8} rows={2} />
      <path d="M362 147v-39h105v39zM353 108l24-26h72l26 26z" />
      <Glass x={377} y={113} w={76} h={33} cols={5} rows={4} />
      <path d="M142 97h154l-10-10H153zm7 0v47h5V97zm134 0v47h5V97z" />
      <path data-ink="bright" d="M205 141v-38h28v38z" />
      <path data-ink="detail" d="M212 110h14v14h-14zM225 130h4" />
      <Glass x={170} y={104} w={19} h={27} cols={2} rows={2} />
      <Glass x={249} y={104} w={19} h={27} cols={2} rows={2} />
      <path d="M141 143h150v4H141zm53 0v-4h50v4m-56 4v-4h62v4" />
      <Pines
        trees={[
          [64, 51],
          [92, 82],
          [119, 46],
          [140, 28],
          [323, 36],
          [346, 24],
          [468, 40],
          [497, 71],
          [523, 42],
          [546, 30],
        ]}
      />
      <Ground />
    </>
  );
}

export function Dinner() {
  return (
    <>
      <path data-ink="seam" d="M65 145V84h76v61m281-4V74h105v71M86 80h49M446 69h71" />
      <path d="M143 147V40h314v107zM133 33h334v7H133zM167 33v-7h27v7M408 33V19h18v14" />
      {[158, 226, 294, 362, 407].map((x, i) => (
        <Glass key={x} x={x} y={47} w={i < 3 ? 52 : 34} h={22} cols={3} rows={2} />
      ))}
      <Glass x={157} y={95} w={123} h={52} cols={5} rows={2} />
      <Glass x={320} y={95} w={123} h={52} cols={5} rows={2} />
      <path d="M282 147V99h36v48zM289 109h22v32h-22z" />
      <path data-ink="bright" d="M155 77H445L462 98H138Z" />
      {Array.from({ length: 18 }, (_, i) => (
        <path key={i} data-ink="rim" d={`M${138 + 18 * i} 98q9 13 18 0L${155 + (290 * (i + 1)) / 18} 77`} />
      ))}
      {[212, 390].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-24 127h48v4h-48zm22 4v16h4v-16" />
          <path data-ink="detail" d="M-38 118l4 18h14v11m-14-11-2 11m74-29-4 18H20v11m14-11 2 11M-5 126v-6h10v6" />
        </g>
      ))}
      <Pines
        trees={[
          [94, 38],
          [148, 30],
          [451, 36],
          [513, 48],
        ]}
      />
      <path d="M84 133h20l-2 14H86zm419 0h20l-2 14h-16zM467 145l8-29h17l6 29zM475 118l8 27" />
      <Ground />
    </>
  );
}

export function TeeTime() {
  return (
    <>
      <Hills />
      <path data-ink="rim" d="M50 125q55-21 125-10t129 1q130-24 249 9" />
      <Pines
        trees={[
          [56, 27, 124],
          [78, 55, 121],
          [105, 37, 115],
          [127, 61, 114],
          [155, 40, 114],
          [177, 53, 118],
          [194, 26, 119],
          [395, 35, 109],
          [419, 58, 109],
          [442, 47, 110],
          [473, 72, 115],
          [503, 37, 115],
          [524, 49, 119],
        ]}
      />
      <path d="M32 139q64-24 146-7 46 9 92-2t111-7q46 12 118 3 38-4 66 12" />
      <path data-ink="detail" d="M42 148q59-15 157-5t132-3q75-19 189 2" />
      <path data-ink="seam" d="M72 154q104-12 189 1t184-6m-269 14q77-4 122 3t101-3M49 139q51-14 113-4m191 5q76-13 144 4" />
      <path d="M268 128a14 3 0 1 0 28 0 14 3 0 1 0-28 0zm14 0V30" />
      <path data-ink="bright" d="M282 31c21-13 39 12 72 1-19 23-51 11-72 27z" />
      <path data-ink="detail" d="M300 30q-5 15 1 20" />
      <circle cx={327} cy={123} r={3} />
      <path data-ink="rim" d="M462 135c-14 2-27-3-16-5 24-5 63 0 69 4s-28-1-53 1z" />
    </>
  );
}
