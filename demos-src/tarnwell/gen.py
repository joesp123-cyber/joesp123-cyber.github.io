#!/usr/bin/env python3
"""Writes the five HTML pages from one shared shell."""
from pathlib import Path

ROOT = Path(__file__).parent

ICON = {
 'plane': '<path d="M2 14l20-6-3 3-8 3 4 6-2 1-6-5-4 1z"/>',
 'ship': '<path d="M3 15l2 5h14l2-5H3zM6 15V9h12v6M9 9V5h6v4M12 5V2"/>',
 'stamp': '<path d="M5 21h14M6 17h12v-3H6zM9 14V9a3 3 0 116 0v5"/>',
 'warehouse': '<path d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10"/>',
 'crane': '<path d="M5 21V4l14 3M5 7h14M15 7v6M13 13h4v3h-4zM3 21h6"/>',
 'pin': '<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>',
 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'person': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.5 4.3-7 8-7s7 2.5 8 7"/>',
 'eye': '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 'shield': '<path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 'tag': '<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
 'bolt': '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
}
def icon(name):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">{ICON[name]}</svg>'

MARK = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="1" y="1" width="30" height="30" fill="currentColor"/><path d="M7 9h18v4h-7v11h-4V13H7z" fill="var(--paper)"/></svg>'
NAV = [('services.html', 'Services'), ('tracking.html', 'Tracking'), ('about.html', 'About')]

def shell(page, title, desc, body, script='site'):
    navlinks = ''.join(f'<a href="{h}"{" aria-current=\"page\"" if h == page else ""}>{t}</a>' for h, t in NAV)
    menulinks = ''.join(f'<a href="{h}">{t}</a>' for h, t in [('index.html', 'Home')] + NAV + [('contact.html', 'Get a quote')])
    return f'''<!doctype html>
<html lang="en-GB">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="theme-color" content="#08090d" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%232d3cff'/%3E%3Cpath d='M7 9h18v4h-7v11h-4V13H7z' fill='%23fff'/%3E%3C/svg%3E" />
  <title>{title}</title>
  <meta name="description" content="{desc}" />
  <script type="module" src="./src/{script}.js"></script>
</head>
<body>
  <a class="skip" href="#main">Skip to content</a>
  <header class="bar">
    <a class="bar-mark" href="index.html"{' aria-current="page"' if page == 'index.html' else ''}>{MARK}<span>Tarnwell</span></a>
    <nav class="bar-nav" aria-label="Main">{navlinks}<a class="bar-cta" href="contact.html">Get a quote</a></nav>
    <button class="menu-btn" type="button" aria-expanded="false" aria-controls="menu">Menu</button>
  </header>
  <div class="menu" id="menu" hidden><nav aria-label="Mobile">{menulinks}</nav></div>
{body}
  <footer class="foot">
    <div class="foot-mark" aria-hidden="true">TARNWELL</div>
    <div class="foot-grid">
      <nav aria-label="Services"><h2>Services</h2>
        <a href="services.html#air">Air freight</a><a href="services.html#ocean">Ocean freight</a><a href="services.html#customs">Customs brokerage</a><a href="services.html#warehousing">Warehousing and 3PL</a><a href="services.html#project">Project cargo</a>
      </nav>
      <nav aria-label="Tools"><h2>Tools</h2><a href="tracking.html">Track a shipment</a><a href="contact.html">Get a quote</a></nav>
      <nav aria-label="Company"><h2>Company</h2><a href="about.html">About the group</a><a href="index.html">Home</a></nav>
      <p class="foot-note"><b>Tarnwell Freight Group is a fictional concept.</b> This is a demo website: there is no company, no shipment can be booked, and the tracker only shows made-up data. Nothing you type is sent anywhere.</p>
    </div>
  </footer>
  <a href="/" aria-label="Built by Joe Wotherspoon: back to portfolio" style="position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:2147483647;writing-mode:vertical-rl;padding:10px 3px;background:#17201f;color:#fff;font:500 11px/1 system-ui,sans-serif;text-decoration:none">Built by Joe Wotherspoon</a>
</body>
</html>
'''

SERVICES = [
 ('air', 'plane', 'Air freight', 'Consolidated and charter capacity for urgent cargo, with booking, screening and recovery run by one desk.'),
 ('ocean', 'ship', 'Ocean freight', 'Full and part loads on every major trade lane, with space held for you through peak season.'),
 ('customs', 'stamp', 'Customs brokerage', 'In-house brokers handle classification, duty planning and filing, so cargo clears when it lands.'),
 ('warehousing', 'warehouse', 'Warehousing and 3PL', 'Bonded and general storage, pick and pack, and cross-dock close to the main UK gateways.'),
 ('project', 'crane', 'Project cargo', 'Out-of-gauge and heavy-lift moves, engineered and escorted from factory gate to foundation.'),
]

svc_items = ''.join(f'<li>{icon(i)}<b>{t}</b><p>{d}</p><a href="services.html#{k}">Read more</a></li>' for k, i, t, d in SERVICES)

home = f'''  <main id="main">
    <section class="story" aria-label="How a Tarnwell shipment moves">
      <div class="stage">
        <div class="layer l-word" aria-hidden="true"><span>OUR SERVICES</span></div>
        <canvas aria-hidden="true"></canvas>
        <div class="layer l-hero">
          <h1>Freight, moved <em>with intent.</em></h1>
          <p>Air, ocean, road and customs under one group. Scroll to follow a single container from the stack to the sea.</p>
        </div>
        <p class="cue" aria-hidden="true"><i></i>Scroll to load</p>
        <div class="layer l-svc">
          <div class="svc-head">
            <h2 data-scramble><span>Everything your </span><span>freight needs. </span><span>Under one group.</span></h2>
            <div class="copy"><p>From the first quote to the last mile, Tarnwell runs air, ocean and road freight from one office. One team, one set of documents, one invoice.</p><p>Our coordinators sit beside our customs brokers and warehouse planners, so a change on one leg is already known on the next.</p></div>
          </div>
          <ul class="svc-list">{svc_items}</ul>
        </div>
        <div class="layer l-rel">
          <div class="rel-title">
            <h2 data-scramble><span>Reliability </span><span>at every milestone</span></h2>
            <p>Every booking carries a documented plan. When something on the road changes, you hear it from us first.</p>
          </div>
          <ul class="rel-list">
            <li>{icon('pin')}<b>Real-time freight tracking</b><p>Live position and milestone alerts for every container, pallet and air waybill.</p></li>
            <li>{icon('globe')}<b>Global agent network</b><p>Partners in 140 countries, audited every year against one standard.</p></li>
            <li>{icon('clock')}<b>Cut-offs you can plan on</b><p>Bookings confirmed with written cut-offs, so production dates hold.</p></li>
          </ul>
        </div>
        <div class="sea">
          <img class="sea-bg" src="./img/ocean.webp" width="1920" height="1080" alt="" />
          <img class="ship" src="./img/ship.webp" width="900" height="1600" alt="" />
          <div class="call c1">{icon('person')}<b>One point of contact</b><p>A named coordinator runs your shipment end to end, from quote to proof of delivery.</p></div>
          <div class="call c2">{icon('eye')}<b>Full supply chain visibility</b><p>Every milestone, document and hold in one live view you can share.</p></div>
          <div class="call c3">{icon('shield')}<b>Compliance you can trust</b><p>Licensed brokers check classification and origin before anything is filed.</p></div>
          <div class="call c4">{icon('tag')}<b>Competitive, transparent pricing</b><p>Itemised quotes with surcharges shown up front, not weeks later.</p></div>
          <div class="call call-centre">{icon('bolt')}<b>Fast issue resolution</b><p>Exceptions are flagged within the hour, with an owner and a fix.</p></div>
        </div>
        <img class="clouds" src="./img/clouds.webp" width="1920" height="1080" alt="" />
      </div>
    </section>
    <div class="after">
      <section class="figures" aria-label="Tarnwell in numbers">
        <div class="rise"><b>140</b><span>countries covered by audited agents</span></div>
        <div class="rise"><b>98.6%</b><span>of bookings met their quoted cut-off last year</span></div>
        <div class="rise"><b>1 hr</b><span>to flag any exception, with a named owner</span></div>
        <div class="rise"><b>24/7</b><span>operations desk in Felixstowe</span></div>
      </section>
      <section class="closer">
        <h2>Tell us what's <span>moving.</span></h2>
        <div><p>Send the lane, the dates and roughly what it weighs. A coordinator replies with an itemised quote, usually the same working day.</p><a class="button" href="contact.html">Get a quote</a></div>
      </section>
    </div>
  </main>
  <noscript><p class="noscript">The moving story on this page needs JavaScript. The services, tracking and quote pages read without it.</p></noscript>'''

IMG = {'air': 'air', 'ocean': 'port', 'customs': 'customs', 'warehousing': 'warehouse', 'project': 'project'}
ALT = {
 'air': 'A wide-body freighter on the apron at dusk, nose door open, pallets being loaded',
 'ocean': 'Gantry cranes loading a container ship in a port at dawn',
 'customs': 'Customs paperwork, a stamped declaration and a laptop on a pale desk',
 'warehousing': 'Tall pallet racking in a long warehouse aisle with a reach truck',
 'project': 'A wind turbine blade on an extending trailer on a coastal road at dusk',
}
FACTS = {
 'air': [('Transit, Asia to UK', '2 to 4 days'), ('Charter lead time', 'From 24 hours'), ('Dangerous goods', 'All classes, with approval')],
 'ocean': [('Lanes', 'Asia, Americas, Med, Gulf'), ('Equipment', '20ft, 40ft, high cube, reefer'), ('Part loads', 'Weekly consols from 12 hubs')],
 'customs': [('Entries filed each year', '210,000'), ('Authorised status', 'AEO, customs warehouse'), ('Tariff advice', 'Binding ruling support')],
 'warehousing': [('Space', '410,000 sq ft across 4 sites'), ('Bonded', 'Yes, at Felixstowe and Daventry'), ('Systems', 'Live stock via the tracker')],
 'project': [('Heaviest lift', '640 tonnes'), ('Surveys', 'Route and port surveys in-house'), ('Permits', 'Abnormal loads, escorts, police')],
}
rows = ''.join(f'''
    <section class="svc-row" id="{k}">
      <span class="num">0{n + 1}</span>
      <div class="rise">{icon(i)}<h2>{t}</h2><p>{d}</p><ul>{''.join(f'<li>{a}<span>{b}</span></li>' for a, b in FACTS[k])}</ul></div>
      <img class="rise" src="./img/{IMG[k]}.webp" width="1200" height="900" loading="lazy" alt="{ALT[k]}" />
    </section>''' for n, (k, i, t, d) in enumerate(SERVICES))
services = f'''  <main id="main">
    <header class="page-head"><h1>Everything your freight needs. <span>Under one group.</span></h1><p>Five services, one coordinator. Book them on their own or let us run the whole chain.</p></header>{rows}
  </main>'''

tracking = f'''  <main id="main">
    <header class="page-head"><h1>Track a <span>shipment.</span></h1><p>Every container, pallet and air waybill reports its milestones here as they happen.</p></header>
    <section class="section track">
      <form id="track-form" novalidate>
        <label for="ref">Tarnwell reference</label>
        <input id="ref" name="ref" autocomplete="off" placeholder="TW-48213" aria-describedby="ref-help" />
        <p id="ref-help" class="fine">Demo: enter TW-48213, or any TW number with five digits.</p>
        <button class="button" type="submit">Track</button>
      </form>
      <div id="track-out" class="track-out" aria-live="polite"><p class="fine">Your shipment's milestones will appear here.</p></div>
    </section>
  </main>'''

about = f'''  <main id="main">
    <header class="page-head"><h1>One group, <span>every leg.</span></h1><p>Tarnwell started in 1987 with one lorry and a customs desk in Felixstowe. It still answers the phone there.</p></header>
    <section class="section"><img class="wide-img rise" src="./img/port.webp" width="1200" height="900" loading="lazy" alt="Gantry cranes loading a container ship in a port at dawn" /></section>
    <section class="section cols">
      <div class="rise"><span class="n">01</span><h3>One coordinator</h3><p>You speak to the same person from quote to delivery. They can see every leg, so they can change any of them.</p></div>
      <div class="rise"><span class="n">02</span><h3>Brokers in the room</h3><p>Our customs team sits with operations. Documents are checked before cargo moves, not after it stops.</p></div>
      <div class="rise"><span class="n">03</span><h3>Plain invoices</h3><p>What we quote is what we bill. Any surcharge is named, explained and agreed before it applies.</p></div>
    </section>
    <section class="section"><span class="eyebrow">Milestones</span>
      <ol class="timeline">
        <li class="rise"><b>1987</b><p>One lorry and a two-person customs desk on the dock road at Felixstowe.</p></li>
        <li class="rise"><b>1998</b><p>First bonded warehouse and the first weekly consolidation from Shanghai.</p></li>
        <li class="rise"><b>2011</b><p>Air freight desk opens at Heathrow; agent network reaches 90 countries.</p></li>
        <li class="rise"><b>2019</b><p>Project cargo division formed for the offshore wind build-out.</p></li>
        <li class="rise"><b>2026</b><p>Live tracking for every shipment, shared with customers by default.</p></li>
      </ol>
    </section>
  </main>'''

contact = f'''  <main id="main">
    <header class="page-head"><h1>Get a <span>quote.</span></h1><p>Tell us the lane, the dates and roughly what it weighs. A coordinator replies with an itemised price.</p></header>
    <section class="section quote">
      <div>
        <form id="quote-form">
          <label>Service<select name="service" required><option value="">Choose one</option><option>Air freight</option><option>Ocean freight</option><option>Customs brokerage</option><option>Warehousing and 3PL</option><option>Project cargo</option></select></label>
          <label>Ready date<input type="date" name="date" required /></label>
          <label>From<input name="from" placeholder="City or port" required /></label>
          <label>To<input name="to" placeholder="City or port" required /></label>
          <label>Approximate weight (kg)<input name="weight" inputmode="numeric" placeholder="e.g. 18,000" /></label>
          <label>Your name<input name="name" autocomplete="off" required /></label>
          <label class="full">What is moving?<textarea name="what" placeholder="Goods, packaging, anything unusual"></textarea></label>
          <div class="full"><button class="button" type="submit">Request a quote</button><p class="fine">Demo form. Nothing is sent or stored.</p></div>
        </form>
        <div id="quote-done" tabindex="-1" hidden><h2>Thanks, that's with us.</h2><p>In a real Tarnwell office a coordinator would now price your lane. This is a demo, so nothing was sent.</p></div>
      </div>
      <aside>
        <div><h2>Operations desk</h2><p>Open around the clock, every day of the year.</p></div>
        <div><h2>Typical reply</h2><p>Same working day for air and road, within one day for ocean and project cargo.</p></div>
        <div><h2>Already moving?</h2><p><a href="tracking.html">Track a shipment</a> with your TW reference.</p></div>
      </aside>
    </section>
  </main>'''

pages = {
 'index.html': ('Tarnwell Freight Group: air, ocean, customs and road under one group', 'A fictional freight forwarder. Follow one container from the stack to the sea.', home, 'home'),
 'services.html': ('Services | Tarnwell Freight Group', 'Air freight, ocean freight, customs brokerage, warehousing and project cargo from one fictional group.', services, 'site'),
 'tracking.html': ('Track a shipment | Tarnwell Freight Group', 'A demo shipment tracker for a fictional freight group.', tracking, 'site'),
 'about.html': ('About | Tarnwell Freight Group', 'The story of a fictional freight group that started on the dock road at Felixstowe.', about, 'site'),
 'contact.html': ('Get a quote | Tarnwell Freight Group', 'A demo quote form for a fictional freight group.', contact, 'site'),
}
for name, (title, desc, body, script) in pages.items():
    (ROOT / name).write_text(shell(name, title, desc, body, script))
print('wrote', len(pages), 'pages')
