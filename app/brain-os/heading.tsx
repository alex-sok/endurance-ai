export function Heading({ title, lede, id }: { kicker:string; title:string[]; lede:string; id:string }) {
  return <div className="bp-heading">
    <h2 id={id}>{title[0]} <span>{title[1]}</span></h2>
    <p>{lede}</p>
  </div>;
}
