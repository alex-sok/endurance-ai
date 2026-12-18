// Original glyphs on a 64-unit optical grid. Numeric paint is translucent
// white. The dark cuts pick up the deepest stop of the individual tile.
const ink='currentColor', frost=.61, mist=.34;
const paint=(attr,tone)=>typeof tone==='number'?`${attr}="white" opacity="${tone}"`:`${attr}="${tone}"`;
const fill=(d,tone='white')=>`<path d="${d}" fill-rule="evenodd" ${paint('fill',tone)}/>`;
const line=(d,width=3.6,tone='white')=>`<path d="${d}" fill="none" stroke-width="${width}" ${paint('stroke',tone)}/>`;
const box=(x,y,w,h,r,tone='white')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" ${paint('fill',tone)}/>`;
const dot=(x,y,r,tone='white')=>`<circle cx="${x}" cy="${y}" r="${r}" ${paint('fill',tone)}/>`;
const ring=(x,y,r,w=3.6,tone='white')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke-width="${w}" ${paint('stroke',tone)}/>`;
const tilt=(angle,art,x=32,y=32)=>`<g transform="rotate(${angle} ${x} ${y})">${art}</g>`;

export const glyphs = {
  // Real estate · valuation, underwriting and ownership
  're-bov-generator':[0,
    box(13,40,9,11,2.2,.45)+box(27,33,9,18,2.2,.69)+box(41,25,9,26,2.2)+
    line('M13 32 24 21 32 25 47 12M37 12H47V21',4)],
  're-ppm-builder':[1,
    tilt(-17,box(13,16,25,33,4,.48))+tilt(-8,box(20,13,26,36,4,.74))+
    fill('M31 12H41L52 23V45Q52 50 47 50H31Q26 50 26 45V17Q26 12 31 12Z')+
    fill('M41 12V20Q41 23 44 23H52',ink)+line('M33 30H45M33 36H42',3.2,ink)],
  're-debt-placement':[4,
    fill('M11 23 30 11Q32 10 34 11L53 23V26H11Z')+dot(32,20,2.7,ink)+
    line('M17 31V43M27 31V43M37 31V43M47 31V43',5,frost)+box(10,48,44,5,2.5)],
  're-tax-appeal':[5,
    tilt(-38,box(16,11,21,15,2.5)+box(12,9,5,19,2)+box(36,9,5,19,2)+box(24,24,6,27,3,frost),28,24)+
    box(11,45,24,6,3)],
  're-utility-billback':[2,
    fill('M32 9Q49 28 49 37A17 17 0 0 1 15 37Q15 28 32 9Z')+
    fill('M35 21 22 39H30L28 49 42 31H33Z',ink)],
  're-lender-reporting':[3,
    fill('M11 14H47Q51 14 51 18V33L45 27H35L30 32V48H15Q11 48 11 44Z',frost)+
    line('M18 34V39M26 28V39M34 21V25',4.7)+
    fill('M42 29 54 34V40Q54 49 42 55Q30 49 30 40V34Z')+line('m36.5 41 4 4 7-8',3,ink)],
  're-deal-screen-underwrite-ic':[3,
    fill('M10 15Q10 13 13 13H51Q54 13 54 15L39 33H25Z')+
    fill('M25 33H39V45L25 53Z',frost)+line('M20 20H44',3.4,ink)],
  're-income-bridge':[2,
    fill('M10 35H54V40H10Z')+line('M18 20V49M46 20V49',4.6)+
    line('M10 29 18 20Q32 43 46 20L54 29',3.2)+line('M25 29V35M32 32V35M39 29V35',2.5,frost)],
  're-debt-sizing':[0,
    line('M13 17H51M13 32H51M13 47H51',4,.53)+
    dot(24,17,6.6)+dot(40,32,6.6)+dot(29,47,6.6)],
  're-loi-review':[1,
    fill('M10 20 30 34Q32 35 34 34L54 20V44Q54 48 50 48H14Q10 48 10 44Z')+
    fill('M13 16H51L32 29Z',frost)+line('m13 45 12-11m26 11L39 34',2.6,ink)],
  're-diligence':[5,
    ring(28,28,15,5)+line('M39 39 51 51',7)+fill('M18 28 28 19 38 28H35V36H21V28Z',.82)+box(26,30,4,6,.6,ink)],
  're-sale-comps':[4,
    fill('M9 25 20 14 31 25V50H9Z',frost)+fill('M26 21 40 9 54 21V50H26Z')+
    box(35,34,10,16,2,ink)+line('M15 31H19M15 39H19',3,ink)],
  're-rent-comps':[0,
    fill('M14 18 40 11V53L14 46Z',frost)+fill('M21 18 43 13Q47 12 47 16V48Q47 52 43 51L21 46Z')+
    dot(39,33,3,ink)+line('M13 17V48M52 16V49',3.4)],
  're-market-watch':[3,
    fill('M8 32Q32 3 56 32Q32 61 8 32Z')+dot(32,32,11,ink)+
    line('M26 36V33M32 36V29M38 36V25',3.3)],
  're-ic-decisions':[1,
    fill('M10 34H54V47Q54 51 50 51H14Q10 51 10 47Z',frost)+box(17,37,30,4,2,ink)+
    tilt(-12,box(20,12,24,25,3)+line('m26 24 4 4 8-9',3.5,ink),32,24)],
  're-closing':[2,
    tilt(-42,ring(32,21,10,6)+line('M32 32V53M32 41H41M32 50H39',5.3))],
  're-compliance-calendar':[5,
    box(12,16,40,36,6)+line('M13 27H51',3,ink)+line('M22 12V20M42 12V20',4.5,frost)+
    line('m23 38 6 6 12-12',4,ink)],
  're-compliance-testing':[4,
    fill('M32 9 51 16V29Q51 46 32 55Q13 46 13 29V16Z')+
    fill('M32 15 45 20V30Q45 41 32 48Z',ink)+line('M23 25V34L27 38',3.4,ink)],
  're-performance-review':[0,
    line('M9 33H17L25 16 35 48 43 27 47 33H55',4.8)+
    line('M11 47H21M43 16H53',3.2,frost)],
  're-budget-variance':[1,
    box(11,15,24,7,2)+box(11,28,42,7,2,frost)+box(11,41,31,7,2)+
    line('M39 11V24M39 39V52',2.6,frost)],
  're-lease-rollover':[4,
    line('M14 28A18 18 0 0 1 46 20L50 26M50 15V26H39',4)+
    line('M50 36A18 18 0 0 1 18 44L14 38M14 49V38H25',4,frost)+dot(32,32,5)],
  're-capex-draws':[2,
    fill('M9 25 32 12 55 25 32 38Z')+fill('M9 31 32 44 55 31V39L32 52 9 39Z',frost)+
    line('M32 19V30M26 25H38',3.5,ink)],
  're-covenants':[5,
    line('M21 29V23A11 11 0 0 1 43 23V29',5,frost)+box(14,26,36,26,5)+dot(32,36,4.2,ink)+box(30,37,4,9,2,ink)],
  're-refinance':[3,
    line('M14 39A20 20 0 1 1 46 46L39 51M51 51H39V40',4.2)+
    fill('M18 32 31 21 44 32H40V42H23V32Z',frost)],
  're-hold-sell':[1,
    line('M32 51V41Q32 28 47 22L51 20M40 16 52 19 49 31',5)+
    line('M32 45V41Q32 28 17 22L13 20M24 16 12 19 15 31',5,frost)],
  're-buyer-bids':[0,
    fill('M11 23 19 13 27 23V48H11Z',frost)+fill('M37 19 45 9 53 19V48H37Z')+
    line('M15 29H23M41 25H49M41 32H49M15 36H23',3,ink)+line('M10 52H54',3.6)],
  're-exit-reconciliation':[4,
    line('M11 18H46L40 12M53 46H18L24 52',4,frost)+
    box(11,24,42,16,4)+dot(32,32,5.2,ink)+dot(18,32,1.9,ink)+dot(46,32,1.9,ink)],
  're-capital-calls':[2,
    fill('M10 25 47 12V46L10 34Z')+fill('M13 34 22 36 28 51H18Z',frost)+
    line('M53 24V34',4)+line('M19 26V33',3,ink)],
  're-waterfall':[0,
    fill('M10 13H23V34L10 28Z')+fill('M26 23H39V45L26 39Z',.76)+fill('M42 33H55V54L42 48Z',.53)],
  're-fund-close':[5,
    fill('M10 19 32 9 54 19 32 30Z')+fill('M10 23 30 33V54L10 43Z',frost)+
    fill('M34 33 54 23V43L34 54Z',.78)+line('M19 15 40 25V38',3.4,ink)],
  're-lp-reporting':[1,
    box(12,11,27,42,4)+box(39,18,13,35,4,frost)+line('M19 20H32M19 38H32M19 45H28',3,ink)+
    box(19,25,13,8,1,ink)+line('M45 26V45',2.8,ink)],
  're-audit-requests':[4,
    line('M27 35 41 21C44 18 49 23 45 27L27 45C19 53 8 42 16 34L34 16C46 4 62 21 50 33L31 52',4)],
  're-portfolio-exposure':[3,
    fill('M29 12A20 20 0 1 0 52 35H29Z')+fill('M34 10A21 21 0 0 1 54 30H34Z',frost)+
    line('M30 34 16 47',3.4,ink)],
  're-liquidity':[2,
    fill('M11 27Q21 19 32 27T53 27V37Q42 45 32 37T11 37Z')+
    fill('M11 41Q21 33 32 41T53 41V48Q42 56 32 48T11 48Z',frost)+dot(39,15,6)],
  're-executive-brief':[5,
    line('M24 20V16Q24 13 27 13H37Q40 13 40 16V20',4.5,frost)+
    box(10,20,44,30,5)+line('M10 30Q32 40 54 30',3,ink)+box(28,30,8,10,2,ink)],
  'cam':[4,
    fill('M11 44H53V50H11ZM17 22 32 10 47 22V41H17Z')+
    line('M26 41V31H38V41M32 15V24M17 25H47',3,ink)],
  'broker-desk':[1,
    fill('M12 28A20 17 0 1 1 25 44L13 51 16 39Q12 34 12 28Z')+
    line('M21 29H25L29 22 34 35 38 27 42 29H44',3.2,ink)],
  'closing-risk':[3,
    fill('M10 18Q10 15 14 15H25L31 21H50Q54 21 54 25V45Q54 49 50 49H14Q10 49 10 45Z',frost)+
    fill('M32 21 48 49H16Z')+line('M32 31V38',3.5,ink)+dot(32,43,1.9,ink)],
  'agent-retention':[0,
    dot(32,24,8)+fill('M17 44Q18 33 32 33T47 44Q32 52 17 44Z')+
    line('M15 20Q25 6 40 13L47 18M48 9V19H38M12 27Q9 39 17 47M50 27Q55 39 47 47',3.2,frost)],



  // Logistics · bids, freight movements and carrier operations
  'lg-rfp-response':[0,
    fill('M10 16H34Q37 16 37 19V41H10V36H22L25 31H10V26H27L30 21H10Z')+
    fill('M40 23H46L55 34V41H40Z',.82)+fill('M43 27H45L50 33H43Z',ink)+
    dot(21,44,5.7)+dot(46,44,5.7)+dot(21,44,2.5,ink)+dot(46,44,2.5,ink)],
  'lg-claims-recovery':[1,
    fill('M12 16H29L24 28 31 31 24 42H12Z')+
    fill('M34 16H49V34H35L38 29 31 26Z',frost)+
    line('M43 38Q52 37 52 44T44 51H30M35 45 29 51 35 56',3.7)],
  'lg-borrowing-base':[2,
    fill('M11 23 32 12 53 23 32 34Z')+fill('M11 28 32 39 53 28V35L32 46 11 35Z',.73)+
    fill('M11 39 32 50 53 39V44L32 55 11 44Z',.44)+dot(32,23,5,ink)],
  'lg-detention-demurrage':[3,
    box(13,15,38,22,3)+line('M20 21V31M28 21V31M36 21V31M44 21V31',3,ink)+
    line('M10 43Q16 38 22 43T34 43T46 43Q50 46 54 43',3.7)+
    line('M11 51Q17 46 23 51T35 51T47 51Q51 54 54 51',3.4,frost)],
  'lg-shipper-qbr':[5,
    box(11,15,42,27,3)+line('M18 34 26 26 32 31 44 21',3.4,ink)+
    line('M38 21H44V27',3.2,ink)+line('M32 43V49M20 53 32 48 44 53',4.2,frost)],
  'lg-insurance-renewal':[4,
    fill('M9 32A23 20 0 0 1 55 32Q49 27 43 32Q38 27 32 32Q26 27 21 32Q15 27 9 32Z')+
    line('M32 11V15M32 36V46C32 55 20 55 20 46',4)+line('M32 14Q23 21 22 30M32 14Q41 21 42 30',2.2,ink)],
  'lg-prospect-lanes':[3,
    fill('M11 51 25 13H29L22 51Z')+fill('M53 51 39 13H35L42 51Z',frost)+
    line('M32 22V26M32 33V38M32 46V51',3.6)],
  'lg-shipper-rfp':[0,
    line('M11 45H19Q25 45 25 39V26Q25 19 31 19H47',4.2)+dot(13,45,5.8)+dot(48,19,5.8)+
    line('M11 16H17M11 23H17M34 45H52M34 38H45',3.8,frost)],
  'lg-spot-quote':[2,
    fill('M10 35 32 13H51V32L29 54Z')+dot(43,21,3.3,ink)+
    fill('M31 22 18 38H27L25 47 38 30H29Z',ink)],
  'lg-award-launch':[1,
    line('M16 13V52',4.6)+fill('M19 14Q27 10 35 14T52 14V36Q43 40 35 36T19 36Z')+
    line('m26 25 6 5 11-10',3.6,ink)],
  'lg-carrier-onboarding':[5,
    box(10,18,44,32,5)+box(26,11,12,11,3,frost)+dot(23,30,5.5,ink)+
    fill('M14 43Q15 36 23 36T32 43Z',ink)+line('M38 29H47M38 36H44',3.3,ink)],
  'lg-capacity-match':[3,
    fill('M31 20H41V15L54 25 41 35V30H31Z',frost)+fill('M33 34H23V29L10 39 23 49V44H33Z')+
    line('M12 20H24M40 44H52',4)],
  'lg-appointment':[4,
    fill('M32 8A18 18 0 0 0 14 26Q14 39 32 56Q50 39 50 26A18 18 0 0 0 32 8Z')+
    dot(32,26,11.5,ink)+line('M32 19V26L37 29',3.1)],
  'lg-consolidation':[0,
    fill('M11 15H29V31H11ZM35 15H53V31H35Z',frost)+fill('M11 34H53V49H11Z')+
    line('M20 15V20M44 15V20M32 34V40',3.7,ink)+line('M10 53H54',3,mist)],
  'lg-routing-guide':[2,
    fill('M10 18 24 12V46L10 52ZM40 18 54 12V46L40 52Z',frost)+fill('M26 12 38 18V52L26 46Z')+
    line('M16 38 24 27 36 34 48 22',3.5,ink)+dot(48,22,3.9,ink)],
  'lg-carrier-dispatch':[3,
    fill('M9 29 54 10 37 54 29 34Z')+fill('M29 34 54 10 23 29Z',ink)+
    fill('M25 38V49L30 42Z',frost)],
  'lg-reload':[1,
    line('M14 42V25Q14 15 24 15H40Q50 15 50 25V45M41 37 50 46 58 37',5)+
    box(7,37,16,15,2.2)+line('M15 37V42',3,ink)],
  'lg-home-time':[5,
    fill('M8 29 32 10 56 29H49V50H15V29Z')+dot(32,34,11.5,ink)+line('M32 27V35L38 38',3.3)],
  'lg-breakdown':[0,
    fill('M20 48 22 27A10 10 0 0 1 42 27L44 48Z')+box(13,47,38,6,2.5,frost)+
    line('M32 10V13M12 17 16 21M48 21 52 17M10 33H14M50 33H54',3.4)+line('M29 26 28 37',3.5,ink)],
  'lg-trailer-pool':[2,
    box(10,13,12,32,2)+box(26,19,12,32,2,frost)+box(42,13,12,32,2)+
    line('M13 38H19M29 44H35M45 38H51',3,ink)],
  'lg-maintenance-window':[5,
    fill('M52 15Q57 35 39 35L22 52A7 7 0 0 1 12 42L29 25Q29 7 48 11L37 22 42 27Z')+
    dot(17,47,3,ink)],
  'lg-linehaul':[3,
    fill('M8 32 15 17H27L20 32 27 47H15Z',.48)+fill('M24 32 31 17H44L37 32 44 47H31Z')+
    fill('M40 32 47 17H55L48 32 55 47H47Z',.68)],
  'lg-osd':[1,
    fill('M11 15H30L22 31 32 33 23 49H11ZM35 15H53V49H29L39 30 29 28Z')+
    line('M16 21H21M39 21H47M41 42H47',3,ink)],
  'lg-tariff':[4,
    fill('M13 12H51V47L45 53 38 47 32 53 26 47 20 53 13 47Z')+
    line('M23 38 41 21',3.6,ink)+dot(24,23,3.6,ink)+dot(40,36,3.6,ink)],
  'lg-carrier-sales':[0,
    ring(31,33,19,3.2,frost)+ring(31,33,11,3.4,.8)+dot(31,33,4.6)+
    fill('M32 29 44 17 45 12 54 8 53 18 48 22 44 21 35 33Z')],
  'lg-broker-margin':[2,
    line('M12 16H52M12 48H52',4.2,frost)+line('M32 20V44M24 27 32 19 40 27M24 37 32 45 40 37',4.6)],
  'lg-carrier-scorecard':[1,
    fill('M15 13H49V21Q49 36 35 39V46H43V51H21V46H29V39Q15 36 15 21Z')+
    line('M16 18H9Q8 31 19 31M48 18H55Q56 31 45 31',3.5,frost)+line('M24 23 30 29 40 19',3.6,ink)],
  'lg-dock-labor':[5,
    fill('M9 23 32 11 55 23V50H48V26H16V50H9Z')+box(20,30,24,9,1,frost)+box(20,42,10,8,1)+box(33,42,11,8,1,.7)],
  'lg-terminal-pnl':[3,
    fill('M11 13H30V51H11Z',.68)+fill('M34 22H53V51H34Z')+
    line('M16 24H25M20.5 19.5V28.5M39 33H48',3.1,ink)],
  'lg-service-review':[4,
    fill('M32 52C4 35 7 16 21 15Q28 14 32 21Q36 14 43 15C57 16 60 35 32 52Z')+
    line('M15 32H23L28 25 35 41 40 32H49',3,ink)],
  'lg-executive-brief':[2,
    fill('M16 39A16 16 0 0 1 48 39Z')+line('M11 43H53M20 50H44',3.5,frost)+
    line('M32 11V17M15 18 20 22M49 18 44 22M10 31 12 32M54 31 52 32',3.6)],


  'billing':[0,
    box(14,10,36,44,4)+line('M21 19H43M21 26H32M21 33H29M21 44H43',3.2,ink)+
    fill('M36 27H43V36H36Z',ink)],
  'carrier-audit':[1,
    fill('M11 14H42V22H25V29H11ZM11 33H24V41H11Z',frost)+
    ring(37,34,11,4.8)+line('M45 43 53 51',6)+line('M32 34 36 38 42 30',2.8)],
  'commissions':[2,
    dot(37,29,18)+dot(37,29,12,ink)+line('M10 28Q7 51 33 53',4,frost)+
    line('M32 34 42 24',2.8)+dot(32,24,2)+dot(42,34,2)],
  'rate-confirmation':[5,
    fill('M9 22 32 11 55 22 32 33Z',frost)+fill('M9 27 30 37V54L9 43Z',.72)+
    line('M34 43 41 50 54 33',5.4)],
  'load':[3,
    fill('M29 13Q32 8 35 13L55 47Q57 51 52 51H12Q7 51 9 47Z')+
    line('M32 24V35',4.6,ink)+dot(32,43,2.7,ink)],
  'detention':[4,
    ring(32,36,16.5,4.6)+line('M26 10H38M32 11V18M45 23 50 18',4.6)+
    fill('M32 24A12 12 0 0 1 44 36H32Z',.72)+line('M32 36 24 42',3.4)],
  'tender':[1,
    fill('M11 34H22L26 40H38L42 34H53V46Q53 51 48 51H16Q11 51 11 46Z')+
    line('M32 11V32M22 23 32 33 42 23',5.2,frost)],
  'load-posting':[0,
    line('M32 39V11M22 21 32 11 42 21',4.7)+
    fill('M10 27 21 23V42L32 48 43 42V23L54 27V44L32 55 10 44Z',frost)],
  'dispatch':[3,
    line('M11 23Q11 14 20 14H26L34 22Q42 30 52 23M45 17 53 23 47 31',4.4)+
    line('M53 41Q53 50 44 50H38L30 42Q22 34 12 41M19 47 11 41 17 33',4.4,frost)],
  'shipper-collections':[2,
    fill('M11 39H53L48 48H20Z')+fill('M15 25H48V38H15Z',.56)+
    line('M20 20Q34 5 49 20M40 21H50L49 11',3.6)+line('M24 29V34M32 29V34M40 29V34',2.6,ink)],
  'tms-quality':[5,
    line('M17 19H47M17 32H33M17 45H26',5,frost)+dot(15,19,4.4)+dot(15,32,4.4)+dot(15,45,4.4)+
    line('M34 43 40 49 53 34',5)],
  'loop-match':[4,
    line('M32 32C23 16 10 17 10 32S23 48 32 32 54 17 54 32 41 48 32 32Z',5.7)+
    line('M26 18V25H19M38 46V39H45',3.2,frost)],


  // Construction · public works, preconstruction and project controls
  'cn-certified-payroll':[0,
    fill('M12 40Q12 22 23 19L25 25H28L26 15Q32 12 38 15L36 25H39L41 19Q52 22 52 40Z')+
    box(8,42,48,6,3,.76)+line('M26 32 31 37 39 28',3.5,ink)],
  'cn-lien-waivers':[2,
    line('M28 24 21 17Q13 11 9 19Q7 24 13 29L20 36Q27 42 33 36L36 33',5)+
    line('M36 40 43 47Q51 53 55 45Q57 40 51 35L44 28Q37 22 31 28L28 31',5,frost)+
    line('M33 17 37 11M27 53 31 47',3.6)],
  'cn-surety-package':[1,
    fill('M21 33 15 53 24 49 29 55 33 39 38 55 43 49 51 53 43 32Z',frost)+
    dot(32,25,16)+ring(32,25,10,2.9,ink)+line('m27 25 4 4 7-8',3,ink)],
  'cn-bid-soq':[5,
    fill('M11 17 46 11V46L11 52Z',.42)+fill('M17 23 52 17V47L17 53Z')+
    line('M24 43V31L44 27V38L37 40V35M24 36 30 35',3.2,ink)+box(10,14,7,38,3.5,.78)],
  'cn-delay-claim':[3,
    line('M17 12H47M17 52H47',4.8)+fill('M20 17H44Q44 26 35 32Q44 38 44 47H20Q20 38 29 32Q20 26 20 17Z',frost)+
    fill('M22 23H42L32 32ZM21 47 32 38 43 47Z')],
  'cn-prequal':[4,
    fill('M32 9 52 20V44L32 55 12 44V20Z')+
    fill('M32 15 46 23V41L32 49 18 41V23Z',ink)+line('m23 32 6 6 12-13',4.5)],
  'cn-field-log':[1,
    box(16,12,34,40,4)+line('M13 20H20M13 32H20M13 44H20',4,ink)+
    fill('M27 42V29H33V23H39V18H44V42Z',ink)],
  'cn-lookahead':[5,
    line('M12 18H52M12 32H52M12 46H52',5,mist)+
    box(10,14,20,8,3)+box(23,28,18,8,3)+box(35,42,19,8,3)+line('M18 24V45',2.3,frost)],
  'cn-rfi':[0,
    fill('M10 18Q10 13 15 13H49Q54 13 54 18V39Q54 44 49 44H31L20 54V44H15Q10 44 10 39Z')+
    line('M26 24C26 16 39 16 39 24 39 30 32 28 32 33',3.9,ink)+dot(32,38,2.1,ink)],
  'cn-submittals':[2,
    fill('M13 25H39V52H13Z',mist)+fill('M20 18H46V45H20Z',frost)+
    fill('M27 11H53V38H27Z')+line('M40 31V18M34 24 40 18 46 24',3.3,ink)],
  'cn-delivery':[3,
    fill('M12 15H29V29H12ZM32 15H52V29H32ZM12 32H23V43H12ZM26 32H41V43H26ZM44 32H52V43H44Z')+
    line('M10 48H54M17 49V53M47 49V53',4.3,frost)],
  'cn-closeout':[4,
    box(15,15,34,38,4)+box(24,10,16,10,3,frost)+line('M23 17H41',3.5,ink)+
    line('M23 31 29 37 41 24M23 45H41',3.9,ink)],
  'cn-bid-triage':[5,
    fill('M10 36 23 21 35 34 45 22 40 17H54V32L49 27 35 44 23 31 15 41Z')+
    line('M13 50H51',4.3,frost)],
  'cn-pipeline':[1,
    line('M12 47H25Q32 47 32 40V24Q32 17 39 17H52',9,frost)+
    box(10,38,6,18,2)+box(48,8,6,18,2)+box(23,29,18,6,2)],
  'cn-addenda':[2,
    tilt(-7,box(13,14,29,37,3,frost))+line('M20 24H34M21 32H28',3.2,ink)+
    fill('M25 51 29 40 49 15Q52 11 56 17L56 20 35 46Z')+line('M29 40 35 46',3.1,ink)],
  'cn-leveling':[0,
    box(8,20,48,24,5)+box(11,24,7,16,2,ink)+box(46,24,7,16,2,ink)+
    box(22,27,20,10,5,ink)+dot(32,32,3.6)],
  'cn-proposal':[3,
    fill('M10 16H44L54 26V47H10Z')+fill('M43 16V27H54Z',ink)+
    line('M16 24H31M16 31H24M16 38H22',3,ink)+line('M29 39Q38 22 36 37L41 34 46 38',2.9,ink)],
  'cn-wip-close':[4,
    fill('M10 40H20V53H10ZM23 30H33V53H23ZM36 20H46V53H36Z',frost)+
    line('M10 31 27 14H54M28 14V8M50 15V26Q50 31 45 31',3.7)],
  'cn-change-orders':[1,
    fill('M9 17H34V10L53 24 34 38V31H9Z')+line('M13 38H28M13 45H36M13 52H43',3.3,frost)],
  'cn-pay-apps':[5,
    fill('M10 13H54V38H10Z',frost)+dot(32,25.5,7.5,ink)+dot(17,25,2.1,ink)+dot(47,25,2.1,ink)+
    line('M14 48H48M42 42 48 48 42 54',4.2)],
  'cn-subpay':[3,
    fill('M10 32 22 27 32 33H45Q48 36 43 39L31 40 45 38 52 35Q58 35 54 41L37 51 25 50 10 43Z')+
    dot(34,19,10,.7)+line('M29 19 33 23 40 15',3,ink)],
  'cn-labor':[0,
    fill('M33 12 43 48H21Z',frost)+line('M10 50H54',4.7)+
    fill('M28 18H38L41 27H25ZM22 35H42L45 44H19Z')+box(29,11,8,9,2)],
  'cn-cash':[2,
    fill('M10 26 32 14 54 26V39H10Z')+line('M18 30H46M18 36H46',3,ink)+
    line('M15 45H35M15 52H27M43 44V53M49 44V50',3.5,frost)],
  'cn-margin':[1,
    fill('M11 23H21V51H11ZM27 34H37V51H27ZM43 42H53V51H43Z',frost)+
    line('M12 12 32 17 51 33M52 22V34H40',4.1)],
  'cn-backlog':[5,
    box(11,12,42,10,2)+box(11,27,33,10,2,.76)+box(11,42,24,10,2,.5)+
    line('M18 16V18M18 31V33M18 46V48',3.2,ink)],
  'cn-schedule':[3,
    line('M12 43A21 21 0 1 1 52 43',5.3,frost)+line('M14 37H19M32 16V21M45 23 42 26',3.5)+
    fill('M27 38 46 28 36 43Q29 51 25 44Z')+box(20,50,24,4,2)],
  'cn-liquidity':[4,
    fill('M12 42Q21 19 32 26Q46 32 52 12V51H12Z',frost)+
    line('M12 34Q20 10 32 18T52 12',4.5)+line('M21 44H45',3.7,ink)],
  'site-fit':[2,
    fill('M8 24 34 11 56 22 45 46 24 53Z',frost)+
    fill('M17 26 34 18 46 24 40 38 27 44Z')+fill('M23 28 33 23 37 25 32 28 37 33 30 37Z',ink)],


  // Dealerships · fixed operations, sales and inventory
  'ad-warranty-rate':[0,
    fill('M10 32 15 27 19 17Q20 14 25 14H39Q44 14 45 17L49 27 54 32V45H10Z')+
    fill('M19 27 23 19H41L45 27Z',ink)+line('M16 34 22 36M48 34 42 36',3.7,ink)+
    box(13,44,9,7,2,frost)+box(42,44,9,7,2,frost)+box(27,39,10,3,1.5,ink)],
  'ad-warranty-audit':[3,
    fill('M12 15 32 10 52 15V32Q52 44 32 54Q12 44 12 32Z')+
    ring(32,30,13,3.7,ink)+dot(32,30,4.7,ink)+line('M20 27 32 30 44 27M32 30V42',3,ink)],
  'ad-floorplan-audit':[1,
    fill('M12 11H52V53H12Z',.38)+line('M16 17V47M48 17V47M16 32H26M38 32H48',3.1)+
    box(20,17,9,11,2)+box(35,36,9,11,2)+box(20,36,9,11,2,.56)+
    line('m34 21 4 4 8-9',3.5)],
  'ad-loaner-reimbursement':[2,
    fill('M11 24 18 17H32L41 27 53 29V38H10Z')+
    fill('M16 25 21 20H30L35 25Z',ink)+dot(20,37,5.7,ink)+dot(44,37,5.7,ink)+
    dot(20,37,2.6)+dot(44,37,2.6)+line('M50 49H17M22 44 16 49 22 54',3.6,frost)],
  'ad-sale-package':[5,
    fill('M8 25 15 13H49L56 25Q52 33 44 26Q38 33 32 26Q26 33 20 26Q12 33 8 25Z')+
    fill('M13 32H51V50H13Z',frost)+box(18,36,14,9,1,ink)+box(37,36,9,14,1,ink)],
  'ad-parts-return':[4,
    fill('M31 20 44 28V43L31 51 18 43V28Z')+dot(31,35,7,ink)+
    line('M11 29Q16 11 34 12Q47 12 53 26M44 24 53 27 55 17',3.7,frost)],
  'ad-repair-order':[3,
    tilt(36,box(25,10,14,27,5)+line('M32 38V51M28 51H36',4,frost)+
      line('M32 17V28',3.7,ink))+line('M27 52H48',3.8)],
  'ad-parts':[1,
    fill('M21 11H43L48 18 43 27H21L16 18Z')+
    fill('M24 29H40V47L32 54 24 47Z',.75)+line('M23 18H41M23 36 41 31M23 44 41 39',3.4,ink)],
  'ad-warranty':[0,
    fill('M11 13H45V31H36V51H11Z',.72)+line('M18 21H36M18 28H28M18 35H24',3.4,ink)+
    line('M52 41A10 10 0 1 1 48 33M50 26V35H41',4.3)],
  'ad-reconditioning':[2,
    ring(29,34,17.5,6)+ring(29,34,8,3.5,frost)+dot(29,34,2.7)+
    line('M42 11 50 20M47 9 55 18M40 22 45 17',3.8)],
  'ad-delivery':[4,
    tilt(37,fill('M21 21Q21 11 32 11T43 21V32Q43 38 37 38H27Q21 38 21 32Z')+
      box(29,37,6,17,1,.72)+line('M33 46H38M33 51H38',3,frost)+
      line('M26 24 30 28 38 19',3.2,ink))],
  'ad-lead-response':[1,
    fill('M11 12H42Q47 12 47 17V34Q47 39 42 39H26L14 47V39H11Q8 39 8 34V17Q8 12 11 12Z')+
    fill('M51 23Q56 23 56 28V44Q56 48 51 48H49V55L38 48H28V43H45Q51 43 51 37Z',frost)+
    dot(19,26,2.5,ink)+dot(28,26,2.5,ink)+dot(37,26,2.5,ink)],
  'ad-trade':[5,
    fill('M11 13H33L54 34 34 54 11 31Z')+dot(20,21,4,ink)+
    line('M26 34 33 27 41 35M33 27V43',3.6,ink)],
  'ad-aged-inventory':[0,
    fill('M9 20 22 12 35 20V37H9Z',frost)+fill('M28 29 42 20 55 29V51H28Z')+
    line('M35 35H48M35 41H48M35 47H48M15 25H26M15 31H22',3.2,ink)],
  'ad-merchandising':[3,
    fill('M9 23Q9 19 14 19H21L25 13H39L43 19H50Q55 19 55 23V45Q55 50 50 50H14Q9 50 9 45Z')+
    dot(32,33,13,ink)+dot(32,33,8,.8)+dot(46,24,2.2,ink)],
  'ad-declined-service':[2,
    fill('M25 10Q33 11 36 18L28 19 24 24 26 31Q20 31 17 24Q14 14 25 10Z')+
    line('M26 25 49 48',8)+line('M16 31 10 39 17 47M10 39H25Q33 39 33 48V52',4,frost)],
  'ad-lease':[1,
    box(13,13,38,11,3,.68)+fill('M13 27H51V49Q51 52 47 52H17Q13 52 13 49Z')+
    line('M22 11V19M42 11V19',4.2)+line('M21 39H42M36 33 42 39 36 45',4,ink)],
  'ad-funding':[4,
    fill('M10 19H27L32 25H54V49H10Z')+fill('M16 13 47 9 50 23H34L29 17H16Z',frost)+
    fill('M22 33H43V43H22Z',ink)+dot(32,38,3.4)],
  'ad-payroll-audit':[0,
    box(14,9,36,46,6)+box(20,15,24,9,2,ink)+
    line('M21 31H24M31 31H34M21 39H24M31 39H34M21 47H34M42 31V47',3.6,ink)],
  'ad-cancellations':[3,
    fill('M11 18H53V26A6 6 0 0 0 53 38V46H11V38A6 6 0 0 0 11 26Z')+
    line('M23 26 35 38M35 26 23 38M43 22V25M43 30V34M43 39V42',3.2,ink)],
  'ad-oem':[5,
    fill('M10 47V26L23 34V26L36 34V26L43 30 45 12H51L54 47Z')+
    line('M17 41H21M29 41H33M41 41H45',3.6,ink)],
  'ad-cash':[2,
    box(10,23,44,28,5)+fill('M15 20 44 10 48 20Z',frost)+box(34,30,20,14,4,ink)+dot(41,37,3)],
  'ad-close':[4,
    fill('M14 13V46H20V21H44V46H50V13Z')+box(22,25,20,6,1,.8)+box(22,34,20,6,1,frost)+
    line('M11 51H53',4.2)],
  'ad-forecast':[1,
    line('M11 45 24 31 33 38',5)+line('M33 38 38 32M43 26 52 15M41 15H52V26',4,.77)+
    line('M12 51H52',3.7,frost)],
  'ad-portfolio':[3,
    fill('M8 31 20 19 32 31 44 19 56 31V46H8Z')+
    line('M16 37H24M40 37H48M32 32V46',3.8,ink)+line('M14 51H50',3.8,frost)],
  'ad-coaching':[2,
    dot(24,22,9)+fill('M8 49Q8 35 24 35T40 49Z')+
    line('M40 22 45 16M43 29H53M40 36 45 42',4.2,.78)],
  'ad-mix':[0,
    fill('M10 16H54V26H10ZM10 30H37V40H10ZM10 44H26V54H10Z',.73)+
    line('M45 34V53M36 43H54',4.5)],


  // Cross-industry · finance and coordination
  'ap-bills':[0,
    fill('M13 14H51V49L44 44 38 49 32 44 26 49 20 44 13 49Z')+
    line('M20 23H44M20 30H30M20 37H26M37 35H45M41 31V39',3.3,ink)],
  'collections':[1,
    fill('M11 44 17 36V27A15 15 0 1 1 47 27V36L53 44Z')+
    fill('M25 48H39A7 6 0 0 1 25 48Z',.72)+line('M32 11V15',5.6)+line('M25 26Q25 22 30 20',3.5,ink)],
  'vendor-payments':[2,
    box(9,15,46,34,6)+box(9,22,46,7,0,ink)+box(15,36,14,5,1.5,ink)+dot(42,39,4,ink)+dot(47,39,4,.47)],
  'remit-verification':[3,
    fill('M11 18 19 11Q21 10 23 13L29 23 23 31Q28 39 35 41L42 35 54 42Q56 44 54 46L46 54Q23 52 11 25Z')+
    line('M35 20 41 26 53 13',4.5,frost)],
  'bank-reconciliation':[0,
    fill('M9 20 20 12 31 20V24H9ZM33 44 44 52 55 44V40H33Z',.72)+
    line('M14 29V39M23 29V39M41 24V34M50 24V34',4.4)+line('M11 46H25M39 17H53',3.8)],
  'meetings':[1,
    dot(32,15,6)+dot(15,42,6)+dot(49,42,6)+
    line('M24 18Q14 22 14 32M50 32Q50 22 40 18M23 48Q32 54 41 48',3.6,frost)+
    line('M25 33 30 38 39 28',3.8)],
  'obligations':[3,
    fill('M19 10H45Q49 10 49 14V54L32 44 15 54V14Q15 10 19 10Z')+
    line('M23 21H41M23 29H35',3.7,ink)],
  'crm':[2,
    dot(19,19,7)+dot(45,19,7)+dot(32,44,9)+line('M19 27 26 36M45 27 38 36M28 19H36',4,frost)],
  'call-response':[0,
    line('M11 34V31A21 21 0 1 1 53 31V39Q53 50 38 50',4,frost)+
    box(9,27,11,16,4)+box(44,27,11,16,4)+box(27,47,12,6,3)],

  // Manufacturing · machine shop blue
  'job-margin':[0,
    fill('M10 12H54V21H38V43H54V52H10V43H26V21H10Z')+line('M32 17V46',2.8,ink)],
  'shortages':[1,
    box(11,12,18,18,3)+box(35,12,18,18,3,.69)+box(11,35,18,18,3,.76)+
    line('M35 40V35H40M48 35H53V40M53 48V53H48M40 53H35V48',3)],
  'order-entry':[3,
    fill('M11 14H19L24 35H45L51 20H40V15H56L48 40H20L15 19H11Z')+
    line('M31 11V29M25 23 31 29 37 23',3.8,frost)+dot(24,49,4.2)+dot(45,49,4.2)],
  'quality':[2,
    fill('M12 15H30V32H12ZM34 15H52V32H34Z',frost)+
    box(11,35,42,15,4)+line('M28 39V46M36 39V46',3.6,ink)],
  'shift':[1,
    fill('M29 12A20 20 0 0 0 29 52Z')+
    fill('M34 12Q59 32 34 52Q49 32 34 12Z',.75)+line('M21 17V24M21 32V43',3,ink)+
    line('M45 22H51M48 32H55M45 42H51',3.2)],
  'supplier-match':[0,
    box(10,14,44,24,4)+line('M17 20V32M23 20V28M28 20V32M35 20V31M41 20V28M47 20V32',2.9,ink)+
    line('m21 45 7 6 14-10',4.5,.77)],

  // Architecture · drawings, proposals and technical review
  'rfp':[0,
    fill('M11 50V16L31 11V45ZM34 11 53 16V50L34 45Z')+
    line('M17 23 25 21M17 30 25 28M40 21 48 23M40 28 48 30',3,ink)],
  'submittals':[1,
    fill('M11 17H37V38H21L13 45V38H11Z',frost)+fill('M23 25H53V46H49V53L40 46H23Z')+
    line('M31 36H45M36 31 31 36 36 41',3,ink)],
  'unbilled':[2,
    fill('M10 17H46L53 25V48H10Z',.6)+box(13,13,31,34,3)+
    line('M20 22H36M20 29H28M20 36H25',3,ink)+dot(43,42,12,ink)+line('M43 35V42L49 45',3.2)],
  'scope':[3,
    tilt(-41,box(8,22,48,20,3)+line('M15 23V32M22 23V28M29 23V32M36 23V28M43 23V32M50 23V28',2.8,ink))],
  'drawing-review':[0,
    fill('M10 51V11L53 51ZM18 43H34L18 28Z')+line('M30 15 51 35',5.5,frost)+dot(50,15,3.4)],
  'public-bids':[1,
    line('M13 11V53M13 14H50V41H13',4)+
    fill('M13 15H18V40H13Z',.71)+line('M24 23H42M24 32H35',3.7,frost)],
  'site-code':[3,
    fill('M10 51V20L22 13 34 20V51ZM38 51V11L53 18V51Z')+
    line('M17 25H26M17 33H26M17 41H26M45 23V25M45 32V34M45 41V43',3.4,ink)],
  'contracts':[2,
    fill('M12 51 18 26 36 15 49 28 38 46Z')+
    line('M12 51 28 35',3.2,ink)+dot(28,35,4,ink)+line('M40 11 53 24',5.4,frost)],
  'envelope':[1,
    fill('M12 14 46 10V18L21 22V51L12 54Z')+
    fill('M25 26 51 21V30L34 33V48L25 50Z',.72)+fill('M38 36 53 33V43L38 46Z',.44)],


  // Energy · field service
  'tickets':[1,
    tilt(-22,fill('M15 17H49V26A6 6 0 0 0 49 38V47H15V38A6 6 0 0 0 15 26Z')+
      fill('M34 20 24 34H31L29 44 41 29H34Z',ink))],
  'inspection':[2,
    line('M13 25V15H23M41 15H51V25M13 39V49H23M41 49H51V39',4.5,.73)+
    line('M21 32 29 40 44 24',5.7)],
  'maintenance':[3,
    fill('M26 10H38L39 16 44 19 50 17 56 27 51 32V35L54 40 48 49 42 47 38 50 37 55H26L25 49 20 46 14 48 8 38 13 33V29L9 24 15 15 21 18 25 16Z')+
    dot(32,32,12,ink)+line('M32 24V33L38 36',3.6)],
  'backcharges':[1,
    line('M13 31Q16 14 32 14Q50 14 51 31T34 50H25M32 43 24 50 32 56',4.5,.78)+
    line('M23 31H41',5.4)],
  'outage':[0,
    line('M21 18A19 19 0 1 0 43 18',5.5)+fill('M36 9 23 30H31L28 43 42 22H34Z')],

  // Facilities management
  'triage':[1,
    fill('M10 20 30 10 49 20V30H37V49H10Z')+line('M18 25H28M18 33H26M18 41H23',3,ink)+
    line('M46 30V43',5,.85)+dot(46,51,2.8)],
  'vendor-match':[0,
    fill('M9 12H30V51H9Z',frost)+fill('M34 12H55V51H34Z')+
    line('M15 20H24M15 28H21M40 20H49M40 28H46',3.1,ink)+line('M22 40H42M27 35 22 40 27 45M37 35 42 40 37 45',3.3,ink)],
  'pm':[2,
    line('M14 37A19 19 0 1 1 50 37M43 35 50 41 55 32',3.8,frost)+
    fill('M30 25Q28 21 31 18L34 26 40 27 44 22Q46 31 38 34L24 51Q20 55 16 51Q13 47 17 44Z')+dot(20,48,2.2,ink)],
  'site-handoff':[3,
    line('M15 45V19H34V45M19 19V13H30V19M10 45H39',4)+
    fill('M27 34H43V27L56 39 43 51V44H27Z',.8)],

  // Golf operations
  'tee-sheet':[0,
    fill('M31 12 51 19 31 28Z')+line('M30 12V40',3.4)+
    fill('M23 33Q6 34 10 45C14 57 55 54 54 40Q53 33 37 32V38Q48 43 31 45Q18 43 23 38Z',.74)],
  'outing':[1,
    dot(32,24,15)+dot(26,26,2.3,ink)+dot(34,31,2.3,ink)+dot(40,24,2.3,ink)+
    fill('M20 41H44L36 46 33 56H31L28 46Z',.78)],
  'membership':[3,
    fill('M13 13H51V30Q51 46 32 54Q13 46 13 30Z')+
    line('M23 21 40 41M41 21 24 41M19 25 23 21M45 25 41 21',3.2,ink)+dot(32,22,2.7,ink)],
  'weather':[2,
    dot(23,23,12,.67)+fill('M16 42A8 8 0 1 1 22 27Q32 13 43 27A8 8 0 1 1 48 42Z')+
    line('M22 47 19 52M33 47 30 52M44 47 41 52',3.6,.8)],
  'course':[1,
    fill('M13 50Q21 37 10 19Q32 26 29 46Q26 18 49 10Q36 29 36 46Q45 28 55 31L43 50Z')+
    line('M13 54H48',2.7,frost)],
  'yardage-book':[0,
    fill('M12 15 31 11 51 15V51L31 47 12 51Z')+line('M31 11V46',2.6,ink)+
    line('M18 40Q24 23 42 24',3.2,ink)+dot(42,24,4,ink)],

  // Wealth management · advisory practice
  'household-review':[0,
    fill('M9 30 32 10 55 30H50V50H14V30Z',.58)+
    dot(32,30,6)+fill('M20 50V47Q20 39 32 39T44 47V50Z')],
  'model-drift':[2,
    ring(32,32,18,7,frost)+fill('M32 10A22 22 0 0 1 54 32H32Z')+
    line('M32 32 18 47',4.5)],
  'manager-review':[3,
    fill('M9 35Q14 25 23 25L32 36 41 25Q50 25 55 35L48 48H16Z',frost)+
    dot(19,20,5.3,.68)+dot(45,20,5.3,.68)+dot(32,23,8)+fill('M18 51Q18 34 32 34T46 51Z')],
  'fee-breaks':[1,
    fill('M10 15H53V24H40V33H28V42H16V51H10Z')+
    line('M28 51H53V30',4.5,frost)],
  'tax-review':[3,
    fill('M12 12H32V31H12ZM12 34H32V53H12Z')+fill('M35 12H52V31H35Z',frost)+
    line('M38 38 50 50M50 38 38 50',4.3)],
  'capital-reserves':[0,
    box(11,11,42,42,7)+ring(32,32,13,4,ink)+dot(32,32,4.4,ink)+
    line('M32 18V26M20 39 27 35M44 39 37 35M12 21V25M12 39V43',3,ink)],

  // Hospitality · restaurant controls
  'food-cost':[0,
    fill('M11 41A21 21 0 0 1 53 41Z')+dot(32,16,4)+box(7,44,50,5,2.5,frost)+
    line('M20 35Q21 29 26 28',3.3,ink)],
  'labor-plan':[3,
    fill('M17 39C6 37 6 18 20 19C22 7 42 7 44 19C58 18 58 37 47 39V43H17Z')+
    box(17,46,30,6,2,frost)+line('M26 42 24 33M38 42 40 33',3.2,ink)],
  'menu-profit':[2,
    line('M12 12V23Q12 31 19 31T26 23V12M19 12V52',4)+
    fill('M40 12Q32 19 33 36H42V52H48V12Z')],
  'channel-close':[1,
    line('M23 24V19A9 9 0 0 1 41 19V24',4.4,.74)+
    fill('M15 21H49L53 51H11Z')+line('M24 36H40M35 31 40 36 35 41',3.5,ink)],
  'unit-performance':[0,
    ring(32,32,20,4.4)+dot(32,32,13,.52)+line('M24 35 30 29 34 34 42 25',3.6)],

  // Legal services · matter economics and agreements
  'matter-budget':[0,
    line('M32 12V49M21 50H43M15 20H49',3.9)+dot(32,20,4.8)+
    line('M8 36 16 21 24 36M40 36 48 21 56 36',2.6,frost)+
    fill('M7 35H25Q23 47 16 46T7 35ZM39 35H57Q55 47 48 46T39 35Z')],
  'time-lockup':[3,
    line('M21 25V20A11 11 0 0 1 43 20V25',4.7,frost)+dot(32,37,17)+
    line('M32 26V37L40 41',3.8,ink)],
  'rate-review':[2,
    ring(28,28,15,4.7)+line('M39 39 51 51',7)+line('M21 34 34 21',3.2)+dot(22,22,2.4)+dot(34,34,2.4)],
  'case-profit':[1,
    box(12,14,9,37,2,.5)+box(24,14,9,37,2)+tilt(-15,box(38,12,10,39,2,.8),43,32)+
    line('M13 22H20M25 22H32M37 21 44 19M13 44H20M25 44H32M43 42 50 40',2.9,ink)],
  'document-readiness':[0,
    fill('M12 12H48L43 22H22V49Q12 49 12 41Z',frost)+
    fill('M21 12H49Q54 12 54 21H49V45Q49 52 42 52H18Q24 48 24 43V19Z')+
    line('M30 22H42M30 29H37M30 39 34 43 43 34',3,ink)]

};
