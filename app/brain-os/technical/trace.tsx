import { MessagesSquare, FileSearch, Layers, ShieldCheck } from 'lucide-react';

const steps = [
  { icon: MessagesSquare, label: 'Identify the sender', title: 'A dispatcher asks in Teams', text: '“Add a note to load 608 that the receiver signed for delivery.”', rows: [['Channel','Direct message'],['Role','Dispatcher'],['Scope','Assigned loads']] },
  { icon: FileSearch, label: 'Find the record', title: 'Check the live order', text: 'Brain OS looks up the load through a named tool. The live record takes priority over a summary in the knowledge base.', rows: [['Source','McLeod'],['Order','608'],['Operation','Read']] },
  { icon: Layers, label: 'Prepare a draft', title: 'Preview the exact change', text: 'The dispatcher sees the proposed stop comment and can correct it before confirming.', rows: [['Field','Stop comment'],['Proposed note','Receiver signed for delivery'],['Order changed','No']] },
  { icon: ShieldCheck, label: 'Confirm the action', title: 'A separate call writes the note', text: 'After confirmation, the tool checks its write controls. A disabled action or a global pause can still stop the change.', rows: [['Confirmation','Received'],['Action','Add stop comment'],['Result','Comment recorded']] }
] as const;

export function RequestTrace() {
  return <section id="trace" className="bp-section wrap">
    <h2>One request.<span>Four steps you can inspect.</span></h2>
    <div className="flow-player" data-switcher="">
      <div className="flow-controls" role="group" aria-label="Request steps">
        {steps.map(({icon: Icon,label},i)=>
          <button key={label} data-switch={i} aria-controls={'trace-'+i} aria-pressed={i===0}><Icon size={18}/>{label}</button>)}
      </div>
      <div className="flow-screen" aria-live="polite">
        {steps.map(({title,text,rows},i)=>
          <article className="sample" id={'trace-'+i} key={title} data-panel={i} hidden={i!==0}>
            <div className="sample-head"><strong>Load 608</strong><small>Illustrative trace</small></div>
            <div className="sample-content"><h3>{title}</h3><p>{text}</p>
            <dl>{rows.map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <button className="quiet" data-advance="">{i===steps.length-1?'Start again':'Next step'}</button></div>
          </article>)}
      </div>
    </div>
    <p className="bp-source">This example uses fictional records. Some approval steps depend on model instructions. <a href="#limits">See control limits</a>.</p>
  </section>;
}
