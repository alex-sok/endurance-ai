export const sampleSnapshot = Date.parse('2026-12-11T15:30:00Z');
export const snapshotLabel = 'Friday, December 11, 2026 · 10:30 a.m. ET';

const base = {
  'MF-1042':['NV','AZ',740,'delivering_today',.68,-7,3,'Copper Basin Lines','Dry van'],
  'MF-1048':['OK','TX',258,null,1,-23,-13,'Granite Trail Transport','Dry van'],
  'MF-1051':['CO','NE',539,'running_late',.89,-12,-2,'Cedar Mile Freight','Dry van'],
  'MF-1059':['ID','WA',425,null,1,-24,-12,'Pine Crossing Haulage','Reefer'],
  'MF-1061':['CA','NV',297,'flying_blind',.31,-2,5,'Summit Bend Haulage','Dry van'],
  'MF-1063':['UT','ID',338,'cover_now',0,1,10,null,'Reefer'],
  'MF-1066':['WA','OR',174,'unconfirmed',0,3,8,'Western Pine Freight','Flatbed']
};

const at = h=>new Date(sampleSnapshot+h*3600000).toISOString();

export function enrichInitialLoad(load) {
  const [originState,destinationState,distance,flag,progress,pickup,delivery,carrierName,equipment]=base[load.id];
  return {...load,originState,destinationState,distance,flag,progress,carrierName,equipment,
    reference:'SO-76'+load.id.slice(-3),pickupAt:at(pickup),deliveryAt:at(delivery),
    actualPickupAt:progress>0?at(pickup+.25):null,actualDeliveryAt:progress===1?at(delivery+.25):null,
    etaAt:flag==='running_late'?at(1.5):progress<1&&progress>0?at(delivery):null,
    lastPingAt:progress===1?at(delivery+.2):progress>0?at(flag==='flying_blind'?-1.75:-.16):null,
    billingHold:load.id==='MF-1059'?'Additional carrier charge needs a receipt':null,
    rateConfirmed:Boolean(carrierName && flag!=='unconfirmed')
  };
}

export function adaptBoard(state) {
  return state.loads.map(load=>{
    const [origin,dest]=load.route.split(' → ');
    const confirmed=Boolean(state.rates[load.id]||load.rateConfirmed);
    const flag=load.flag===null?'completed':load.flag==='unconfirmed'&&confirmed?'on_track':load.flag;
    return {
      key:load.id,blnum:load.id,reference:load.reference,customerId:load.account,agentCode:load.broker,
      gross:load.customer,cost:load.carrier,miles:load.distance,flag,progress:load.progress,
      pickupAt:load.pickupAt,deliveryAt:load.deliveryAt,actualPickupAt:load.actualPickupAt,
      actualDeliveryAt:load.actualDeliveryAt,etaAt:load.etaAt,lastPingAt:load.lastPingAt,
      carrierContact:load.carrierName,equipment:load.equipment,
      origin:{city:origin,state:load.originState},dest:{city:dest,state:load.destinationState},
      statusDescr:flag==='on_track'&&load.flag==='unconfirmed'?'Confirmed':load.status,
      trackStatus:flag==='flying_blind'?'Last ping stale':null,
      rcStatus:confirmed?'A':load.carrierName?'S':null,confirmed,
      followup:state.notes[load.id],pod:load.pod,billingHold:load.billingHold
    };
  });
}
