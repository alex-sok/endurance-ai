// The operations samples run against the same fictional records as the freight workspace.
const usd=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const money=value=>usd.format(value);
const pct=value=>value.toFixed(1)+'%';
const field=(key,label,value,min,max,step=1,group='Approval limits')=>({key,label,value,min,max,step,group,type:'number'});
const choice=(key,label,value,options,group='Evidence required')=>({key,label,value,options,group,type:'select'});
const report=(title,summary,headers,rows,notes,decisionColumn)=>({title,summary,headers,rows,notes,decisionColumn});
const delivered=load=>['Delivered','Ready to bill'].includes(load.status);
const margin=load=>load.customer ? (load.customer-load.carrier)/load.customer*100:0;
const round=value=>Math.round((value+Number.EPSILON)*100)/100;

export function createFreightWorkspaceSamples(snapshot) {
  const each=(policy,fields,run)=>({policy,fields,run:settings=>run(snapshot(),settings)});
  return {
    billing:each('Finance uses shipment and contract evidence to decide which bills can be drafted and which require review.',[
      field('margin','Minimum gross margin (%)',15,0,100,.1),field('controller','Controller review at ($)',5000,100,1000000,100),
      choice('pod','Proof of delivery','Required for draft',['Required for draft','Allow exception review'])
    ],({loads},v)=>{
      const rows=loads.filter(delivered).map(l=>{
        const hold=!l.pod, low=margin(l)<v.margin, high=l.customer>=v.controller;
        return [l.id,l.account,money(l.customer),pct(margin(l)),l.pod?'On file':'Missing',
          hold ? v.pod==='Required for draft'?'Hold · missing POD':'Review · request backup' : low||high?'Review · margin or value threshold':'Ready for draft'];
      });
      return report('Shipper billing release queue','Screened delivered shipments. Missing proof, low margin, and high-value invoices are routed to the appropriate reviewer.',
        ['Load','Shipper','Expected invoice','Gross margin','POD','Disposition'],rows,['Drafts use booked customer rates. Check direction of any subsequent accessorial adjustment before posting.'],'Disposition');
    }),
    'carrier-audit':each('Reconcile carrier requests to agreed pay, then hold for supporting documents or approval if tolerance is breached.',[
      field('variance','Absolute rate variance tolerance ($)',25,0,1000,1),field('relative','Relative tolerance (%)',1,0,20,.1),
      field('review','Controller review at ($)',5000,100,1000000,100)
    ],({invoices,loads},v)=>{
      const rows=invoices.map(i=>{
        const l=loads.find(x=>x.id===i.load);
        const delta=i.amount-i.supported;
        const outside=Math.abs(delta)>v.variance||Math.abs(delta)>(i.supported*v.relative/100);
        return [i.id,i.load,money(i.amount),money(i.supported),money(delta),i.document,
          i.status==='Approved'?'Previously reviewed':!l?.pod?'Hold · missing POD':outside||i.amount>=v.review?'Review · tolerance or authority':'Ready for AP review'];
      });
      return report('Carrier invoice exceptions','Applied the tighter of the dollar and percentage tolerances. The evidence rule applies even when rates agree.',
        ['Invoice','Load','Billed','Supported','Variance','Evidence','Disposition'],rows,['No invoices are posted or paid by this test.'],'Disposition');
    }),
    commissions:each('Calculate compensation only on eligible margin and flag payouts that exceed delegated authority.',[
      field('minimum','Minimum eligible load margin (%)',12,0,100,.1),
      field('ceiling','Payroll review at ($)',750,0,100000,25),
      choice('eligible','Recognition policy','Delivered with POD',['Delivered with POD','Ready to bill only'])
    ],({loads,commissions},v)=>{
      const eligible=loads.filter(l=>l.pod&&margin(l)>=v.minimum&&(v.eligible==='Ready to bill only'?l.status==='Ready to bill':delivered(l)));
      const rows=commissions.map(([name,,split,adjustment])=>{
        const based=eligible.filter(l=>l.broker===name);
        const gp=based.reduce((sum,l)=>sum+l.customer-l.carrier,0);
        const amount=round(gp*split+(based.length?adjustment:0));
        return [name,based.length,money(gp),pct(split*100),money(based.length?adjustment:0),money(amount),
          based.length?(amount>=v.ceiling?'Review · authority threshold':'Ready for payroll review'):'Hold · no eligible loads'];
      });
      return report('Broker commission control','Recalculated commissions from qualifying shipment margin, broker splits, and sample plan adjustments.',
        ['Broker','Eligible loads','Eligible gross margin','Split','Adjustment','Calculated pay','Disposition'],rows,
        ['This fixture has no cash receipt dates. The eligible status does not model a cash-collected commission plan.'],'Disposition');
    }),
    load:each('Prioritize exceptions by exposure to the customer and absolute contribution at risk.',[
      choice('scope','Exceptions to include','Late, untracked and uncovered',['Late, untracked and uncovered','Late or untracked only']),
      field('priority','Revenue at risk for escalation ($)',3000,0,100000,100),
      field('gross','Gross profit at risk for escalation ($)',800,0,100000,50)
    ],({loads},v)=>{
      const allowed=v.scope==='Late or untracked only'?['Running late','Untracked']:['Running late','Untracked','Needs coverage','Awaiting confirmation'];
      const rows=loads.filter(l=>allowed.includes(l.status)).sort((a,b)=>b.customer-a.customer).map(l=>
        [l.id,l.account,l.status,money(l.customer),money(l.customer-l.carrier),l.broker,
          l.customer>=v.priority||l.customer-l.carrier>=v.gross?'Escalate now':'Assign to dispatcher']);
      return report('Service exception escalation','Prioritized outstanding freight by revenue and contribution exposure. Conditions can escalate independently.',
        ['Load','Customer','Status','Revenue at risk','Gross profit at risk','Owner','Disposition'],rows,[],'Disposition');
    }),
    'rate-confirmation':each('Verify rates and proof before a carrier assignment or reconciliation moves forward.',[
      field('authority','Carrier pay review at ($)',3500,0,100000,100),field('margin','Gross margin floor (%)',15,0,100,.1),
      choice('scope','Confirmation status','Pending only',['Pending only','All loads'])
    ],({loads,rates},v)=>{
      const rows=loads.filter(l=>!rates[l.id]||v.scope==='All loads').map(l=>[l.id,l.route,money(l.carrier),pct(margin(l)),
        rates[l.id]?'Previously confirmed':l.carrier>=v.authority||margin(l)<v.margin?'Review · rate or margin threshold':'Ready for rate verification']);
      return report('Rate confirmation approval queue','Checked carrier buy rates and gross margin against delegated limits.',
        ['Load','Lane','Agreed carrier pay','Gross margin','Disposition'],rows,['Open the load’s supporting agreement before confirming.'],'Disposition');
    }),
    detention:each('Calculate the reimbursable detention charge from timestamps and contract terms, with evidence review.',[
      field('free','Contract free time (minutes)',120,0,360,15,'Contract terms'),
      field('rate','Detention rate ($ per hour)',75,0,500,5,'Contract terms'),
      field('cap','Contract cap ($)',300,0,5000,25,'Contract terms'),
      choice('proof','Signed facility timestamps','On file',['On file','Missing'])
    ],(_,v)=>{
      const elapsed=195,minutes=Math.max(0,elapsed-v.free),uncapped=round(minutes/60*v.rate);
      return report('Detention recovery calculation','Compared recorded arrival and release with the free time, approved hourly rate, and contract cap.',
        ['Load','On-site minutes','Billable minutes','Uncapped','Draft net charge','Disposition'],
        [['MF-1059',elapsed,minutes,money(uncapped),v.proof==='Missing'?'–':money(Math.min(v.cap,uncapped)),
          v.proof==='Missing'?'Hold · signed timestamps missing':minutes>0&&v.cap>0?'Ready for supporting-document review':'No reimbursable charge']],
        ['This contract sample prorates by minute. Confirm appointment compliance and contract rounding rules before filing.'],'Disposition');
    }),
    tender:each('Validate the tender’s economics and service commitments before creating a TMS draft.',[
      field('margin','Minimum contribution margin (%)',15,0,100,.1),field('buy','Estimated carrier buy ($)',3450,0,10000,25),
      choice('appointment','Appointment status','Pending',['Confirmed','Pending']),
      choice('equipment','Equipment availability','Available',['Available','Unavailable'])
    ],(_,v)=>{
      const rate=4250,gm=(rate-v.buy)/rate*100;
      return report('Tender-to-order decision','Checked the shipper award against estimated cost, appointment status, and capacity. A draft remains review-only.',
        ['Tender','Lane','Customer rate','Carrier buy estimate','Gross margin','Disposition'],
        [['TJ-280','Reno → Phoenix',money(rate),money(v.buy),pct(gm),v.equipment==='Unavailable'?'Hold · equipment unavailable':
          gm<v.margin?'Hold · margin below floor':v.appointment==='Pending'?'Review · appointment pending':'Ready for TMS draft']],[],'Disposition');
    }),
    'load-posting':each('Control which freight can be shown on external boards and who approves bids below the margin floor.',[
      field('margin','Minimum target margin (%)',16,0,50,.1),
      field('offer','Maximum posted carrier offer ($)',3500,0,10000,25),
      choice('permission','Customer allows public load boards','Yes',['Yes','No']),
      choice('details','Appointment and equipment verified','Pending',['Verified','Pending'])
    ],(_,v)=>{
      const rate=4250,cap=round(rate*(1-v.margin/100));
      return report('External load board posting review','Derived a ceiling from target margin. Customer restrictions and incomplete delivery details are checked separately.',
        ['Tender','Customer rate','Margin-implied offer limit','Requested maximum','Disposition'],
        [['TJ-280',money(rate),money(cap),money(v.offer),v.permission==='No'?'Hold · customer policy':v.offer>cap?'Hold · proposed offer too high':
          v.details==='Pending'?'Review · route details pending':'Ready for approved-board draft']],[],'Disposition');
    }),
    'shipper-collections':each('Route overdue accounts according to age, balance, and documented credit exceptions.',[
      field('age','First follow-up after (days)',30,0,120),
      field('balance','High exposure at ($)',2500,0,1000000,100),
      choice('dispute','Disputed invoices','Route internally',['Route internally','Exclude from follow-up'])
    ],({loads},v)=>{
      const invoice=[['AR-184','MF-1048',42,0,true],['AR-191','MF-1059',12,0,false],['AR-197','MF-1059',34,1200,false]];
      const rows=invoice.flatMap(([id,key,age,paid,disputed])=>{
        const l=loads.find(x=>x.id===key);
        if(!l||age<v.age||(disputed&&v.dispute==='Exclude from follow-up')) return [];
        const amount=l.customer-paid;
        return [[id,l.account,age,money(amount),disputed?'Review · dispute owner':amount>=v.balance?'Escalate · high exposure':'Ready for reminder draft']];
      });
      return report('Shipper receivables action list','Aged sample balances under the selected threshold and checked whether disputes should stay in an internal queue.',
        ['Invoice','Shipper','Age (days)','Open balance','Disposition'],rows,['Validate promised-pay dates and restrict outreach to authorized contacts.'],'Disposition');
    }),
    dispatch:each('Prepare a shift handoff with owner, appointment readiness, and unresolved exposure.',[
      field('exposure','Escalate carrier exposure at ($)',3000,0,100000,100),
      choice('conditions','Include uncovered loads','Yes',['Yes','No']),
      choice('tracking','Tracking requirement','Verified on active loads',['Verified on active loads','Allow manual check-in'])
    ],({loads},v)=>{
      const rows=loads.filter(l=>!delivered(l)&&(v.conditions==='Yes'||l.status!=='Needs coverage')).map(l=>{
        const issue=l.status==='Untracked'&&v.tracking==='Verified on active loads';
        return [l.id,l.route,l.broker,l.status,money(l.carrier),issue?'Hold · verify tracking':l.carrier>=v.exposure||l.status==='Running late'?'Escalate · dispatch supervisor':'Ready for shift handoff'];
      });
      return report('Dispatch shift handoff','Prepared a review queue for unclosed freight and separated missing tracking evidence from financial escalation.',
        ['Load','Lane','Shift owner','Status','Carrier exposure','Disposition'],rows,[],'Disposition');
    }),
    'tms-quality':each('Apply the team’s data quality thresholds before billing and executive reporting.',[
      field('untracked','Max untracked loads tolerated',0,0,30),
      field('duplicates','Max duplicate IDs tolerated',0,0,30),
      choice('pod','Delivered-load proof check','Required',['Required','Review only'])
    ],({loads},v)=>{
      const duplicates=loads.length-new Set(loads.map(l=>l.id)).size;
      const missingProof=loads.filter(l=>delivered(l)&&!l.pod).length;
      const untracked=loads.filter(l=>l.status==='Untracked').length;
      return report('TMS control checks','Tested uniqueness, tracking completeness and shipment evidence under the configured rules.',
        ['Control','Observed','Limit','Disposition'],[
          ['Duplicate load IDs',duplicates,v.duplicates,duplicates>v.duplicates?'Hold · reconcile identities':'Pass'],
          ['Untracked loads',untracked,v.untracked,untracked>v.untracked?'Review · missing tracking':'Pass'],
          ['Delivered records missing proof',missingProof,v.pod==='Required'?0:'Monitor',missingProof&&v.pod==='Required'?'Hold · missing proof':missingProof?'Review · verify proof':'Pass']
        ],[],'Disposition');
    })
  };
}
