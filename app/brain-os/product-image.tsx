import { Truck } from 'lucide-react';
export function ProductImage() {
  return <figure className="freight-screen">
    <div className="screen-bar"><Truck size={17}/> Dispatch <span>Sample records</span></div>
    <div className="screen-body">
      <h3>Load board</h3>
      <div className="mini-table">
        <div><span>Load</span><span>Destination</span><span>Status</span></div>
        <div><span>608</span><span>Oakland, CA</span><span>Receipt missing</span></div>
        <div><span>609</span><span>Fresno, CA</span><span>In transit</span></div>
        <div><span>610</span><span>Reno, NV</span><span>Delivered</span></div>
      </div>
      <button className="quiet" data-demo="freight" data-page="loads">Explore the load board</button>
    </div>
  </figure>;
}
export function ContextImage({src}:{src:string}) {
  return <div className={'model '+(src==='construction'?'excavator':'block')} aria-hidden="true"/>;
}
