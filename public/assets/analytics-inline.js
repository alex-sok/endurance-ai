import { mountAnalytics } from './demo-analytics.js';

const kind=document.body.dataset.inlineAnalyticsKind;
window.renderInlineDemoAnalytics=()=>{
  const host=document.querySelector('[data-demo-analytics-host]');
  if(host&&kind) mountAnalytics(kind,{host});
};
window.renderInlineDemoAnalytics();
