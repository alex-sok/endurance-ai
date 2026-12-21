import { useEffect, useRef } from "react";

// Attachment points in the original 1774 × 887 port artwork. The trolley
// stays on the beam while the four lines wind in at their own angles.
const cables = [
  [1111, 264, 1086, 411],
  [1122, 264, 1122, 414],
  [1172, 264, 1172, 396],
  [1182, 264, 1206, 397],
];

export function Rigging({ playing }: { playing: boolean }) {
  const crane = useCraneMotion(playing);
  return (
    <svg ref={crane} className="hoist" viewBox="1030 245 220 320" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="load-outline">
          <path d="M1068 443L1072 441V431H1074V422H1081V413L1084 408H1089L1091 415L1094 420L1117 416L1119 409H1125L1127 414L1163 407L1165 398L1169 397V391H1175V397H1178V405L1200 404L1202 395H1209L1211 403V407H1217L1219 423L1225 424V482L1121 510L1068 506Z"/>
        </clipPath>
        <linearGradient id="deck-light" x1="0" x2="1" y1="0" y2=".2">
          <stop stopColor="#525252"/><stop offset=".6" stopColor="#282828"/><stop offset="1" stopColor="#424242"/>
        </linearGradient>
        <linearGradient id="steel" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="264" y2="410">
          <stop stopColor="#555" stopOpacity=".4"/>
          <stop offset="1" stopColor="#e6e6e6" stopOpacity=".85"/>
        </linearGradient>
        <pattern id="corrugation" width="6" height="12" patternUnits="userSpaceOnUse">
          <rect width="6" height="12" fill="#101010"/>
          <path stroke="#191919" d="M2 0v12"/><path stroke="#070707" strokeWidth="2" d="M5 0v12"/>
        </pattern>
      </defs>
      {/* Continue the steel deck behind the lift. All geometry is local to
          the winch so the ship, quay and camera remain perfectly still. */}
      <path fill="#070707" d="M1074 420L1095 265H1198L1220 423L1227 424V483L1122 512L1066 508V439L1071 438Z"/>
      <path fill="url(#corrugation)" d="M1066 457L1226 426V483L1121 512L1066 509Z"/>
      <path fill="url(#deck-light)" d="M1066 460L1101 449L1143 450L1180 439L1226 440V449L1177 464L1066 483Z"/>
      <path fill="#101010" d="M1066 459L1103 449L1108 449L1066 462ZM1066 471L1143 449L1148 449L1066 474ZM1085 479L1181 451L1185 452L1092 480ZM1115 483L1222 450L1226 451L1226 480L1123 510Z"/>
      <path fill="#080808" d="M1066 499L1226 460V484L1121 512L1066 508Z"/>
      <path data-shadow="" fill="#030303" d="M1064 473L1171 439L1228 442V470L1122 514L1064 510Z"/>
      {cables.map(([u,v,x,y],i) =>
        <line key={u} x1={u} y1={v} x2={x} y2={y} stroke="url(#steel)" strokeWidth={i === 0 ? 1.55 : 1.2} opacity={[1,.8,.68,.87][i]}/>
      )}
      <g data-spreader="">
        <image width="1774" height="887" clipPath="url(#load-outline)"/>
      </g>
    </svg>
  );
}

function useCraneMotion(playing: boolean) {
  const crane = useRef<SVGSVGElement>(null);
  const elapsed = useRef(0);

  useEffect(() => {
    if (!playing) return;
    const rig = crane.current!;
    const quay = rig.parentElement!;
    const spreader = rig.querySelector<SVGGElement>("[data-spreader]")!;
    const photo = quay.querySelector<HTMLImageElement>("picture img")!;
    const overlay = spreader.querySelector("image")!;
    const matchImage = () => {
      if (photo.currentSrc) overlay.setAttribute("href",photo.currentSrc);
    };
    photo.addEventListener("load",matchImage);
    matchImage();
    const shadow = rig.querySelector<SVGPathElement>("[data-shadow]")!;
    const lines = rig.querySelectorAll("line");
    const label = quay.querySelector<HTMLAnchorElement>(".load")!;
    let frame = 0;
    let last = 0;

    function move(now: number) {
      if (last) elapsed.current += Math.min(now - last, 64);
      last = now;
      // Ease the winch in and out, holding briefly at each end of travel.
      const t = elapsed.current % 12400;
      const phase = Math.max(0, Math.min(1, t / 4600, (11100 - t) / 4600));
      const lift = phase * phase * (3 - 2 * phase);
      const y = -51 * lift;
      const x = Math.sin(t / 790) * lift * 1.8;
      spreader.setAttribute("transform", `translate(${x} ${y})`);
      lines.forEach((line, i) => {
        line.setAttribute("x2", String(cables[i][2] + x));
        line.setAttribute("y2", String(cables[i][3] + y));
      });
      shadow.style.opacity = String(.76 - lift * .48);
      label.style.transform = `translate(${100 * x / 156}%, ${100 * y / 88.7}%)`;
      rig.style.visibility = "visible";
      frame = requestAnimationFrame(move);
    }

    frame = requestAnimationFrame(move);
    return () => {
      photo.removeEventListener("load", matchImage);
      cancelAnimationFrame(frame);
    };
  }, [playing]);

  return crane;
}
