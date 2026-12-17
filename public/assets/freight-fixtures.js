// Fictional records as of 2026-12-11 15:30 UTC. No clock or random input.
const snapshot = Date.parse('2026-12-11T15:30:00Z');
const brokers = ['Avery Chen','Jordan Ellis','Robin Bell'];

export const additionalAccounts = [
  ['Cinder Creek Produce',0,'Winter reefer schedule','Negotiation','Confirm Saturday receiving hours'],
  ['Lakebeam Cartons',1,'Midwest packaging network','Proposal','Send revised drop trailer plan'],
  ['Orchard Glassworks',2,'Blanket-wrapped fixtures','Qualified','Verify rack return requirements'],
  ['Pinestone Panels',0,'Building products backhaul','Discovery','Collect flatbed specifications'],
  ['Red Mesa Kitchens',1,'Prepared meals distribution','Proposal','Review temperature logs'],
  ['Blue Heron Looms',2,'Textile replenishment','Negotiation','Confirm weekly allocation'],
  ['Ashgrove Paper Co.',0,'Retail display rollout','Qualified','Request store delivery windows'],
  ['Prairie Moon Bearings',1,'Plant resupply lanes','Discovery','Map supplier pickup cutoffs'],
  ['Sunwell Orchard Drinks',2,'Grocery distribution renewal','Proposal','Review peak season forecast']
].map(([name,owner,opportunity,stage,next])=>({name,owner:brokers[owner],opportunity,stage,next}));

// Account, origin, state, destination, state, miles, equipment, base sales and buy rates.
const lanes = [
  [0,'Salinas','CA','Las Vegas','NV',473,'Reefer',2410,1860],
  [1,'Milwaukee','WI','Indianapolis','IN',276,'Dry van',1580,1250],
  [2,'Richmond','VA','Charlotte','NC',291,'Dry van',1760,1380],
  [3,'Birmingham','AL','Memphis','TN',240,'Flatbed',1640,1310],
  [4,'San Antonio','TX','Fort Worth','TX',268,'Reefer',1870,1500],
  [5,'Greensboro','NC','Savannah','GA',329,'Dry van',1810,1420],
  [6,'Cincinnati','OH','Pittsburgh','PA',288,'Dry van',1710,1260],
  [7,'Grand Rapids','MI','Cleveland','OH',307,'Dry van',1680,1360],
  [8,'Yakima','WA','Portland','OR',185,'Reefer',1490,1160],
  [0,'Fresno','CA','Salt Lake City','UT',810,'Reefer',3890,3110],
  [1,'Madison','WI','Kansas City','MO',485,'Dry van',2250,1810],
  [2,'Baltimore','MD','Columbus','OH',414,'Dry van',2210,1720],
  [3,'Little Rock','AR','Louisville','KY',505,'Flatbed',2760,2180],
  [4,'Austin','TX','New Orleans','LA',510,'Reefer',2990,2360],
  [5,'Chattanooga','TN','Raleigh','NC',456,'Dry van',2390,1890],
  [6,'Dayton','OH','Philadelphia','PA',535,'Dry van',2640,2030],
  [7,'Detroit','MI','St. Louis','MO',552,'Dry van',2530,2010],
  [8,'Wenatchee','WA','Boise','ID',442,'Reefer',2460,1930]
];
const carriers = {
  'Dry van':['Maple Fork Transit','Limestone Arch Transport','Everpine Express','Copper Oar Lines'],
  'Reefer':['Coldstar Ridge Lines','Icicle Creek Carriage','Glacier Mill Transport'],
  'Flatbed':['Cedar Bluff Deck Freight','Painted River Haulage']
};
const iso = ms => new Date(ms).toISOString();
const date = (day,hour,minute=0) => Date.UTC(2026,11,day,hour,minute);
const minutes = (time,delta) => time + delta*60000;
const reason = {
  cover_now:'Needs coverage',unconfirmed:'Awaiting confirmation',
  running_late:'Running late',flying_blind:'Untracked',delivering_today:'In transit'
};

function base(index,laneNumber,flag,adjustment=0) {
  const [accountIndex,origin,originState,destination,destinationState,distance,equipment,sell,buy]=lanes[laneNumber];
  const account=additionalAccounts[accountIndex];
  const names=carriers[equipment];
  const carrierName=flag==='cover_now'?null:names[(index+accountIndex)%names.length];
  const premium=(index%5)*35;
  return {
    id:'MF-'+(1101+index),reference:'SO-'+(76130+index),
    route:origin+' → '+destination,originState,destinationState,distance,equipment,
    account:account.name,broker:account.owner,customer:sell+premium,carrier:buy+premium+adjustment,carrierName,
    flag,rateConfirmed:!!carrierName && flag!=='unconfirmed',pod:false,billingHold:null,
    actualPickupAt:null,actualDeliveryAt:null,lastPingAt:null,etaAt:null
  };
}

// The completed cohort is the entire source of the extra carrier invoice queue.
// Extra charges are disputed invoice items, never silently added to the booked buy rate.
const completed = [
  // Lane, pickup day/hour, planned hours, actual variance (minutes), proof, unsupported charge, buy adjustment
  [1,7,12,8,-15,true,0,0],
  [2,7,13,8,25,true,85,120],
  [3,7,14,7,-10,false,0,0],
  [9,7,16,25,45,true,125,260],
  [8,7,17,6,0,true,0,0],
  [4,8,12,7,20,true,0,0],
  [6,8,13,8,-20,true,0,0],
  [10,8,14,23,55,false,0,0],
  [11,8,15,22,10,true,140,0],
  [0,8,16,23,-15,true,0,0],
  [7,9,12,8,0,true,0,0],
  [5,9,13,9,35,true,95,320],
  [13,9,14,25,-25,true,0,0],
  [14,9,15,23,15,true,0,0],
  [17,9,18,23,-10,false,0,0],
  [16,10,12,24,20,true,0,0],
  [15,10,13,23,-15,true,180,0],
  [12,10,14,23,5,true,0,0]
];
const closedLoads=completed.map(([lane,day,hour,planned,variance,pod,fee,adjustment],index)=>{
  const pickup=date(day,hour);
  const delivery=minutes(pickup,planned*60);
  const actual=minutes(delivery,variance);
  const billingHold=!pod?'Signed proof of delivery missing':fee?'Additional carrier charge needs a receipt':null;
  return {
    ...base(index,lane,null,adjustment),
    pickupAt:iso(pickup),deliveryAt:iso(delivery),
    actualPickupAt:iso(minutes(pickup,(index%4)*5)),actualDeliveryAt:iso(actual),
    lastPingAt:iso(minutes(actual,-3)),progress:1,pod,billingHold,
    status:billingHold?'Delivered':'Ready to bill'
  };
});
export const additionalInvoices=closedLoads.map((load,index)=>{
  const fee=completed[index][6];
  const document=!load.pod?'Signed rate confirmation. Delivery receipt requested.':
    fee?'Signed delivery receipt and rate confirmation. No supporting receipt for the $'+fee+' fee.':
      'Signed delivery receipt and carrier rate confirmation match.';
  return {
    id:'CF-'+(8201+index),load:load.id,carrier:load.carrierName,amount:load.carrier+fee,
    supported:load.carrier,document,status:fee||!load.pod?'Review':'Matched',
    confidence:load.pod?'high':'low',auditedAt:iso(minutes(Date.parse(load.actualDeliveryAt),45+index%6*5))
  };
});

// Lane, pickup day/hour, delivery day/hour, remaining minutes to ETA,
// last ping age (minutes), progress, exception flag, extra booked carrier cost.
const moving = [
  [9,10,13,11,14,105,12,.88,'running_late',420],
  [12,10,16,11,15,80,8,.93,'running_late',0],
  [16,10,14,11,14,125,16,.82,'running_late',280],
  [10,10,20,11,19,205,275,.63,'flying_blind',0],
  [11,11,9,11,21,305,190,.34,'flying_blind',0],
  [4,11,11,11,19,170,140,.24,'flying_blind',0],
  [2,11,10,11,18,120,8,.70,'delivering_today',0],
  [5,11,11,11,21,265,15,.51,'delivering_today',125],
  [6,11,12,11,20,210,9,.45,'delivering_today',0],
  [7,11,13,11,22,340,5,.32,'delivering_today',0],
  [13,11,12,12,14,1260,10,.15,'on_track',0],
  [17,11,14,12,15,1370,6,.09,'on_track',0]
];
const inTransit=moving.map(([lane,day,hour,dueDay,dueHour,remaining,age,progress,flag,cost],index)=>{
  const pickup=date(day,hour);
  return {
    ...base(closedLoads.length+index,lane,flag,cost),status:reason[flag]||'In transit',
    pickupAt:iso(pickup),actualPickupAt:iso(minutes(pickup,index%3*10)),
    deliveryAt:iso(date(dueDay,dueHour)),etaAt:iso(minutes(snapshot,remaining)),
    lastPingAt:iso(minutes(snapshot,-age)),progress
  };
});

// Scheduled moves have no fabricated telemetry. Uncovered buys are planning estimates.
const scheduled = [
  // Lane, pickup day/hour, planned transit hours, board flag
  [1,11,17,8,'cover_now'],[3,11,18,7,'cover_now'],[8,11,19,6,'unconfirmed'],
  [0,11,20,21,'unconfirmed'],[14,11,21,22,'on_track'],
  [9,12,15,26,'cover_now'],[13,12,16,22,'unconfirmed'],[7,12,13,8,'on_track'],
  [16,13,14,23,'on_track'],[4,13,15,8,'cover_now'],
  [6,14,13,8,'unconfirmed'],[15,14,14,23,'on_track'],
  [11,15,12,22,'on_track'],[5,15,13,9,'unconfirmed'],
  [12,16,14,25,'on_track'],[17,16,17,23,'cover_now'],
  [10,17,14,24,'on_track'],[9,17,16,26,'on_track']
];
const upcoming=scheduled.map(([lane,day,hour,transit,flag],index)=>{
  const pickup=date(day,hour);
  return {
    ...base(closedLoads.length+inTransit.length+index,lane,flag),
    status:reason[flag]||'Confirmed',pickupAt:iso(pickup),deliveryAt:iso(minutes(pickup,transit*60)),progress:0
  };
});
export const additionalLoads=[...closedLoads,...inTransit,...upcoming];
