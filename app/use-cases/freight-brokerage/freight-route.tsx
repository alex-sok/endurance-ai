import ink from "../line-drawing.module.css";
import styles from "./freight.module.css";

// The invoice is a wide elevation. Read from the container terminal on the
// left, over the pass, to the buildings of downtown Reno on the right.
function Oakland() {
  return (
    <g>
      <path data-ink="seam" d="M28 145h152m-145 7h19m6 0h36m-47 6h21m9 0h18m-37 6h20m22-12h51m-44 6h26m7 0h19" />
      <g data-ink="rim">
        <path d="M129 132l16-68 4 1-14 67zm28 0-6-67 4-1 9 68z" />
        <path data-ink="seam" d="M111 53l38 12 30 14m-39 14 16-8m-17 0 17 16" />
        <path d="M142 82l-37-29 2-3 37 28h35q2 0 2 2v2zM145 80l2-18h7l3 18h-3l-2-15h-3l-1 15z" />
      </g>
      <path d="M71 132l15-84h4l-12 84zm43 0L94 48h4l23 84z" />
      <path data-ink="detail" d="M33 78l54-29h10l43 29M58 78l29-29 31 29M78 102h34M82 102l24 24m2-24-25 24" />
      <path d="M34 76h106q2 0 2 2v3H32v-3q0-2 2-2zM84 49h16v5H84zM116 70h21v6h-21z" />
      <path data-ink="detail" d="M51 81v24m8-24v24m-8-6 8-11m-8 0 8 11" />
      <path d="M43 105h24v10H43z" />
      <path data-ink="seam" d="M48 107v6m5-6v6m5-6v6m5-6v6" />
      <path d="M62 133h120v7H62z" />
      <path data-ink="detail" d="M68 140v5m16-5v5m16-5v5m16-5v5m16-5v5m16-5v5" />
      {[
        [70, 122],
        [98, 122],
        [126, 122],
        [154, 122],
        [126, 111],
      ].map(([x, y]) => (
        <g key={x + "-" + y} transform={`translate(${x} ${y})`}>
          <path d="M1 0h26v11H1z" />
          <path data-ink="seam" d="M6 2v7m4-7v7m4-7v7m4-7v7m4-7v7" />
        </g>
      ))}
    </g>
  );
}

function Sierra() {
  return (
    <g>
      <path
        data-ink="seam"
        d="M117 112l26-13 12 2 14-7 13-11 12-5 9-8 8 2 18-11 7 4 16-5 13-12 8-1 18-15 6 3 12-6 24 22 13 4 9 9 11-6 17 9 10-1 21 13 13 3 26 20"
      />
      <path
        data-ink="rim"
        d="M148 116l31-13 15-11 12-3 9-9 5 1 9-7 16-3 10-8 10-3 9-9 4-1 10-9 6 2 11-4 10 6 11-1 8-11 6-1 6-9q2-2 4 0l10 10 7 2 10 10 3 1 12 16 8 1 6 7 8 2 10 11 12 4 18 15"
      />
      <path
        data-ink="detail"
        d="M194 112l13-13 13-11 9-13m25-11-9 10-12 9-4 8m57-48-7 14-12 10-7 14m34-37-13 18-1 6-8 10m32-38-6 9-5 3-2 8-6 7m9-5 6-4 3-7 9 4 7-2 9-7 6-12m13-10-5 17-9 7-3 9-9 6-9 12m30-34 6 5 4 9 11 6 9 12m-23-48 8 15 7 7 5 10 17 13 6 10m-25-44 10 15 7 2 8 11 11 6 12 12"
      />
      <path
        data-ink="seam"
        d="M217 101l17-13 2-6 6-4m2 11 11-15 11-7m-10 12 6-9 5-2m13 10 6-5 4-8m7 5 10-13 4 6m-12 13 12-11 8-5m4 16 10-14 8-4 2-13m-10 26 11-9 2-8 7 11 9 4 9 9m-16-32 9 13 7 3 12 13m-4-16 9 4 9 12 28 15m-22-22 14 13 12 12"
      />
      <path
        data-ink="rim"
        d="M150 122l33-9 12-7 16-3 17-9 11 2 15-9 5 2 9-7 12-4 14 3 10-4 7 1 6-4 6 3 12-8 8 3 10-1 13 9 10 1 8 4 9-2 17 11 13 3 37 20"
      />
      <path
        data-ink="seam"
        d="M211 116l18-12 11-2 12-6m0 10 22-13 13-3 6-5 17 9m-9 7 14-9 7-2 13-16 6 7 9 6m-20 16 20-9 11 2 20 14m-25-32 13 9 8 1 10 8 21 9"
      />
    </g>
  );
}

function Reno() {
  return (
    <g>
      <path data-ink="rim" d="M415 141v-29h18V89h12v-6h14v39h68v-27h14v26h15v20z" />
      <path data-ink="seam" d="M437 94h15m-15 5h15m-15 5h15m-15 5h15m80-9h5m-5 5h5m-5 5h5" />
      <path d="M468 140V56h5v-5h21v5h5v84z" />
      <path data-ink="detail" d="M481 51V37m4 14v-7m-12 12h20m-4 0v54" />
      <path data-ink="seam" d="M473 61v48m5-48v48m5-48v48m11-48v49" />
      <path d="M491 139V75h5v-5h19v5h8v64zM449 140V75h8v-5h12v5h5v65z" />
      <path data-ink="detail" d="M458 75v63m54-63v64" />
      {Array.from({ length: 8 }, (_, i) => (
        <path key={i} data-ink="seam" d={`M453 ${80 + i * 5}h17m25 0h24`} />
      ))}
      <path d="M423 140v-28h17v8h12v20zm42 0v-26h26v-9h13v35zm49 0v-25h26v25zm25 0v-13h18v13z" />
      <path data-ink="seam" d="M428 116v16m5-16v16m37-12h16m-16 5h16m-16 5h16m10-18v20m24-12h14m-14 5h14m-14 5h14" />
      <path d="M416 140h150v4H416z" />
      <path data-ink="seam" d="M413 151h134m-116 6h28m5 0h62m-39 6h23m44-12h17" />
    </g>
  );
}

function Pass() {
  return (
    <g>
      <path data-ink="seam" d="M154 148h286m-258 8h87m18 0h60m20 0h43m-207 7h38m41 0h43m9 0h53m-127 6h28m15 0h49m-72 6h41" />
      <path
        data-ink="rim"
        d="M218 149v-17h164v20h-6q-1-15-23-15t-23 15v9h-6v-9q0-15-24-15t-24 15v9h-6v-9q0-15-23-15t-23 12z"
      />
      <path d="M190 128h220v5H190z" />
      {/* A side view of the same long-haul rig as the dispatch figure. */}
      <g transform="translate(266 105)">
        <path data-ink="bright" d="M2 0h40q2 0 2 2v15H0V2q0-2 2-2z" />
        <path data-ink="seam" d="M5 3v11m5-11v11m5-11v11m5-11v11m5-11v11m5-11v11m5-11v11m5-11v11" />
        <path d="M2 17h45V3h8l7 9h6q2 0 2 2v6H2z" />
        <path data-ink="detail" d="M52 6h4l4 6h-8zm-3 2v9M20 17h13" />
        {[7, 14, 41, 48, 63].map((x) => (
          <circle key={x} cx={x} cy={20} r={3} />
        ))}
      </g>
      {[
        [163, 146, 35],
        [177, 144, 49],
        [193, 148, 59],
        [212, 152, 43],
        [226, 155, 29],
        [389, 150, 37],
        [405, 148, 51],
        [422, 146, 35],
        [436, 146, 46],
        [448, 146, 26],
      ].map(([x, y, h]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${h / 50})`}>
          <path data-ink="rim" d="M0-50l7 21H4l6 13H6l6 12h-24l6-12h-4l6-13h-3z" />
          <path data-ink="seam" d="M0-43V0m-6-16 6 4 6-4m-10-13 4 3 4-3" />
        </g>
      ))}
      <path data-ink="detail" d="M140 149q38-13 92 7m146 0q36-16 84-9" />
    </g>
  );
}

export function FreightRoute() {
  return (
    <svg
      className={`${ink.drawing} ${styles.route}`}
      viewBox="0 0 600 194"
      strokeLinecap="round"
      strokeLinejoin="round"
      focusable="false"
    >
      <Sierra />
      <Oakland />
      <Reno />
      <Pass />
    </svg>
  );
}
