import {acquisition} from './real-estate-ledger.js';
import {metrics} from './real-estate-model.js';
import {memos} from './real-estate-memos.js';

export const dealDefaults = d => ({
  price:Math.round(d[5]*1e6), noi:memos[d[0]]?.noi??Math.round(d[5]*1e6*(d[3]==='Industrial'?.06:.055)),
  ltv:60, rate:5.75, years:30, exitCap:memos[d[0]]?Number((memos[d[0]].exit*100).toFixed(2)):6, growth:memos[d[0]]?Number((memos[d[0]].growth*100).toFixed(2)):2.75, selling:2
});

export function scenarios(input){
  const model = metrics(input.noi,input.price,input.ltv/100,input.rate/100,input.years,input.exitCap/100,input.growth/100,input.selling/100);
  const downside = metrics(input.noi*.9,input.price,input.ltv/100,(input.rate+1)/100,input.years,(input.exitCap+.5)/100,input.growth/100,input.selling/100);
  return [model,downside];
}

export function cashStatement(deal,input,models=scenarios(input)){
  const record=memos[deal[0]]?.input||{type:deal[3],count:deal[3]==='Multifamily'?deal[4]:deal[4]*1000};
  return acquisition(deal[1],record,models.map((x,j)=>({
    label:j?'Downside':'Base',
    nois:x.cashFlow.map((_,i)=>input.noi*(j ? .9 : 1)*(1+input.growth/100)**i),
    service:x.service,capital:0,exit:x.terminal
  })));
}

export function dealCashFlow(d,state){
  return cashStatement(d,state.models[d[0]]||dealDefaults(d));
}
