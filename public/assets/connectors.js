import { icon } from './icons.js';

const directory = [
  ['Microsoft Teams', 'Collaboration', 'Read sample channels and messages.', 'T', '#5559a6'],
  ['Slack', 'Collaboration', 'Read sample channels and prepare handoffs.', 'S', '#541653'],
  ['QuickBooks Online', 'Finance', 'Read sample vendors, bills, and payment status.', 'qb', '#247c37'],
  ['McLeod LoadMaster', 'Logistics', 'Read sample loads, rates, and shipment status.', 'M', '#173b57'],
  ['Google Drive', 'Files', 'Find sample documents and spreadsheets.', 'D', '#237548'],
  ['Outlook Mail & Calendar', 'Email and calendar', 'Review a sample inbox and calendar.', 'O', '#1769a8'],
  ['Gmail & Google Calendar', 'Email and calendar', 'Review sample email and events.', 'G', '#a13930'],
  ['SharePoint', 'Files', 'Read sample sites and document libraries.', 'SP', '#027a73'],
  ['OneDrive', 'Files', 'Find sample files and folders.', 'O', '#1769a8'],
  ['Salesforce', 'Sales', 'Read sample accounts and opportunities.'],
  ['Gusto', 'Finance', 'Review sample payroll records.'],
  ['Stripe', 'Finance', 'Read sample invoices and payments.'],
  ['Mercury', 'Finance', 'Review sample balances and transactions.'],
  ['GoHighLevel', 'Sales', 'Read sample leads and appointments.'],
  ['HubSpot', 'Sales', 'Read sample deals and contacts.'],
  ['Zoho', 'Sales', 'Read sample leads and customer records.'],
  ['WhatsApp Business', 'Collaboration', 'Read sample customer conversations.'],
  ['Jobber', 'Operations', 'Review sample jobs and bookings.'],
  ['Shopify', 'Commerce', 'Review sample orders and fulfillment.'],
  ['Google Search Console', 'Marketing', 'Review sample search performance.'],
  ['Google Analytics', 'Marketing', 'Read sample website and acquisition reports.'],
  ['Google Ads', 'Marketing', 'Review sample campaign performance.'],
  ['TikTok Business', 'Marketing', 'Review sample campaign and content data.'],
  ['Notion', 'Productivity', 'Read sample workspace pages and databases.'],
  ['GitHub', 'Productivity', 'Read sample issues and pull requests.'],
  ['Linear', 'Productivity', 'Read sample issues and projects.'],
  ['Box', 'Files', 'Read sample files and folders.'],
  ['Canva', 'Design', 'Review sample designs and visual assets.'],
  ['Gamma', 'Design', 'Review sample presentations and documents.'],
  ['Meltwater', 'Marketing', 'Review sample media and social reports.'],
  ['S&P Global', 'Finance', 'Review sample market and company data.'],
  ['Vercel', 'Productivity', 'Review sample projects and deployments.'],
  ['DAT One', 'Logistics', 'Review sample load board listings.'],
  ['Truckstop', 'Logistics', 'Review sample load board listings.'],
  ['Custom MCP', 'Developer tools', 'Preview how to connect an internal tool.']
];

export const connectors = directory.map(([name, category, description, initials, color]) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  name, category, description, initials: initials || name.slice(0, 2), color: color || '#254330'
}));

export function connectorView(query, connected) {
  const term = query.trim().toLowerCase();
  const matches = connectors.filter(item =>
    [item.name, item.category, item.description].some(value => value.toLowerCase().includes(term))
  );
  return matches.length ? `<div class="os-cards connector-grid">${matches.map(item =>
    `<button type="button" class="os-card" data-connector="${item.id}">
      <span class="os-row"><i style="background:${item.color}">${item.initials}</i></span>
      <strong>${item.name}</strong><span>${item.description}</span>
      <span class="os-row os-foot"><span>${item.category}</span>
        <b>${connected.has(item.id) ? 'Sample connected' : 'Connect'}</b></span>
    </button>`).join('')}</div>` : '<p role="status">No matching connectors.</p>';
}

export function connectorDetails(item, connected) {
  return `<button class="os-back" data-view="Connectors">Back to Connectors</button>
    <h3 tabindex="-1">${item.name}</h3>
    <div class="os-detail"><div><p>${item.description}</p>
      <b>Sample permissions</b><ul><li>Read fictional records for the workspace.</li>
      <li>Prepare drafts for review inside brainOS.</li></ul></div>
    <div class="os-output"><b>${icon('plug')} ${connected ? 'Sample account connected' : 'Connect sample account'}</b>
      <p>${connected ? 'This connection is active for this demo session.' : 'Use the fictional Logistics Brokerage account to try setup.'}</p>
      ${connected ? `<button class="os-back" data-disconnect="${item.id}">Disconnect</button>` :
        `<button class="os-primary" data-connect="${item.id}">Allow sample access</button>`}
    </div></div>`;
}
