/* PawGlow Toys demo store — shared config, cart, delivery dates, header/footer, cart drawer. */

const STORE = {
  name: 'PawGlow Toys',
  wordmark: ['PawGlow', 'Toys'], // [brand, suffix] as shown in the logo
  email: 'orders@pawglowtoys.com',
  currency: 'USD',
  rating: 4.7,
  ratingWord: 'Excellent',
  reviewCount: 2483,
  ratingBreakdown: [1987, 348, 99, 24, 25], // 5★ → 1★, sums to reviewCount, averages 4.7
  returnsDays: 30,
  supportReplyDays: 1,
  product: {
    id: 'preytoy-3d-dog-projector',
    title: 'PawGlow 3D Dog Projector',
    short: 'PawGlow',
    tagline: 'A squirrel hunt for your dog',
    price: 37.99,
    compareAt: 64.99,
    colors: [
      { id: 'orange', name: 'Orange', hex: '#F07A1F', img: 'img/dog-orange' },
      { id: 'red', name: 'Red', hex: '#D7332B', img: 'img/dog-red' },
      { id: 'blue', name: 'Blue', hex: '#2F8EE0', img: 'img/dog-blue' },
    ],
  },
  addons: [
    { id: 'protection', name: 'Shipping Protection', desc: 'Cover for your order if it is lost, stolen or damaged in transit', price: 5 },
    { id: 'warranty', name: '1-Year Warranty', desc: 'Extends fault cover from 30 days to a full year', price: 5 },
  ],
  discountCodes: { WELCOME5: 5 },
  shipping: {
    cutoffHour: 14, // 2 PM in the shopper's own timezone
    processingDays: 1,
    standard: { id: 'standard', name: 'Standard Tracked', carrier: 'USPS', price: 0, min: 2, max: 4 },
    express: { id: 'express', name: 'Express FedEx', carrier: 'FedEx', price: 14.95, min: 1, max: 1 },
  },
  sale: { name: 'Black Friday', end: new Date(2026, 10, 30, 23, 59, 59) },
};

/* ---------- reviews (carousel, featured quotes) ---------- */
const REVIEWS = [
  { name: "Carmen G.", rating: 5, date: "2026-11-26", color: "orange", photo: "img/dog-review-5", title: "my pug is obsessed", text: "ok so my pug is about as lazy as they come but she actually gets up for this thing lol. first night she just sat and stared, second night she was slapping the squirrels with her paw. 10/10" },
  { name: "Kyle B.", rating: 5, date: "2026-11-25", color: "blue", photo: "img/dog-review-6", title: "Best 40 bucks I've spent on her", text: "Our dalmatian has literal zoomies constantly and nothing tires her out short of an hour at the park. Set this up in the living room and she goes nuts chasing the holes around. Noticeably calmer after twenty minutes of play." },
  { name: "Rachel K.", rating: 5, date: "2026-11-24", color: "blue", photo: "img/dog-review-7", title: "My aussie approves", text: "Picked blue because it matches her eyes which is silly reason but whatever. She loves it. The flying squirrel ones are what really gets her, she jumps over them." },
  { name: "Daniel K.", rating: 5, date: "2026-11-18", color: "orange", cartQuote: true, photo: "img/dog-review-4", title: "Better than another squeaky toy", text: "We have a whole basket of toys he ignores. This one he actually cares about. Watching him tilt his head at the floor is the best part of my evening." },
  { name: "jess m.", rating: 5, date: "2026-11-09", color: "red", photo: "img/dog-review-2", title: "both my dogs go nuts", text: "bought it for the puppy but my 9 yr old collie joins in every single time i switch it on. did not expect that at all" },
  { name: "Tom W.", rating: 5, date: "2026-11-03", color: "blue", photo: "img/dog-review-3", title: "Takes the edge off my husky", text: "Ten minutes of this and she's calmer than after a walk. Not a replacement for exercise obviously, but on my late shifts it's been great." },
  { name: "Hannah B.", rating: 5, date: "2026-10-09", color: "blue", photo: "img/dog-review-1", title: "My Jack Russell's favorite thing", text: "He hears me pick it up and sprints to the living room. 10/10, no notes." },
  { name: "Stacey P.", rating: 5, date: "2026-11-17", color: "orange", photo: "img/dog-review-5", title: "A hit with my senior dog", text: "My 11-year-old lab doesn't do much anymore but she perks right up for this. Watching her try to figure out what's going on is honestly the sweetest thing. Great buy." },
  { name: "Kenji T.", rating: 5, date: "2026-11-13", color: "orange", photo: "img/dog-review-6", title: "Shiba approved", text: "My shiba is normally too dignified for toys but she will deign to chase the glowing squirrels. High praise coming from her." },
  { name: "Grace Watanabe", rating: 5, date: "2026-10-21", color: "orange", photo: "img/dog-review-7", title: "gift for my sister", text: "Bought this for my sister's birthday since her new puppy has been destroying her apartment. Both the dog and the sister are now obsessed. Sister sends me videos daily. Great gift idea." },
  { name: "Megan R.", rating: 5, date: "2026-11-21", color: "orange", featured: true, title: "Rainy day saver", text: "My lab refuses to go out when it's pouring, so this has been a lifesaver. He stalks the little squirrels like it's his actual job lol" },
  { name: "Devon M.", rating: 5, date: "2026-11-23", color: "orange", title: "Honestly didnt expect it to work", text: "Was skeptical. Figured my dog would sniff it once and walk away. Nope, he was pouncing on the squirrels within like 2 minutes. Been using it every night this week." },
  { name: "Maria L.", rating: 5, date: "2026-11-21", color: "red", title: "Worth every penny", text: "Rainy season in Oregon is brutal for an energetic dog. This has been a lifesaver during the stretches I can't take him on our usual hike. He treats it like a job." },
  { name: "J.T. Hendricks", rating: 5, date: "2026-11-20", color: "orange", title: "kids love it as much as the dog", text: "Fair warning — the kids will want to play with the dog while this is on. It becomes a whole family thing. Not complaining." },
  { name: "brandon", rating: 5, date: "2026-11-19", color: "blue", title: "solid", text: "does what it says. my corgi loves it." },
  { name: "Lee H.", rating: 4, date: "2026-11-18", color: "red", title: "Works better in a darker room", text: "Really cool concept. The only issue is that it's not that bright in a well-lit room — I basically have to turn off the overheads for it to show up properly. Not a dealbreaker but worth knowing." },
  { name: "Michael D.", rating: 5, date: "2026-11-16", color: "blue", title: "Great idea executed well", text: "Smart concept and honestly pretty well-made. The projection is sharp and the animations are convincing enough that my dog clearly thinks there's something there. Worth the price." },
  { name: "Priya S.", rating: 4, date: "2026-11-15", color: "red", title: "Great, just needs a dark room", text: "Works really well once the lights are low. In a bright room the squirrels are hard to see, so we use it after dinner. Our beagle is obsessed." },
  { name: "Yolanda C.", rating: 5, date: "2026-11-15", color: "red", title: "Finally something new", text: "He's bored of literally every toy I've bought him. This is the first one in months he's actually engaged with. Thank you." },
  { name: "Francesca", rating: 4, date: "2026-11-12", color: "blue", title: "love it, cable is short", text: "This is one of the only toys my mini schnauzer has stuck with. The one real downside is the power cable isn't very long so we can only use it near outlets. Would've paid extra for a longer cord." },
  { name: "Ty", rating: 5, date: "2026-11-10", color: "red", title: "", text: "rescue dog with anxiety issues, she loves this. keeps her mind busy. that's all i can ask for." },
  { name: "Ellen W.", rating: 5, date: "2026-11-09", color: "orange", title: "Great conversation piece too", text: "Had friends over last weekend and everyone ended up watching the dog chase squirrels for like 20 minutes. Lol. Also he was tired afterwards which means I got a quiet evening." },
  { name: "Ryan.", rating: 5, date: "2026-11-08", color: "blue", title: "better than I expected", text: "I bought this half as a joke thinking it'd be a dud. Nope. My GSD is fully invested. The 3D effect is pretty convincing in the dark." },
  { name: "Hanna N.", rating: 5, date: "2026-11-06", color: "orange", title: "adorable design too", text: "the little puppy face on the projector is so cute. my daughter named it. the dog loves the squirrels, we all win." },
  { name: "Marco Ruiz", rating: 3, date: "2026-11-05", color: "red", title: "My dog was not into it", text: "To be honest, mine was interested for about two days then stopped caring. I think it depends heavily on the dog. The product itself is well-made and the projections look cool, just didn't hold my pup's attention past the novelty." },
  { name: "tabitha", rating: 5, date: "2026-11-04", color: "blue", title: "perfect for apartment dwellers", text: "we can't exactly let our dog run around outside at 11pm when she's bouncing off the walls. this does the trick. small enough to tuck away too." },
  { name: "G. Patel", rating: 5, date: "2026-11-02", color: "orange", title: "Kept my pup entertained during a thunderstorm", text: "We had a really bad storm last Tuesday and normally my poor dog is a mess for hours. I turned this on to distract her and it genuinely worked. She was so focused on chasing the squirrels she forgot about the thunder. Worth it for that alone." },
  { name: "Dakota S.", rating: 5, date: "2026-10-31", color: "red", title: "spooky season approved", text: "halloween candy, horror movie, dog chasing red glowy squirrels on the floor. vibe is immaculate." },
  { name: "Pete R.", rating: 4, date: "2026-10-29", color: "blue", title: "Took a few days", text: "Didn't work great out of the box for my dog — he basically ignored it. Kept setting it up for a few evenings in a row though and by day four he was all in. Give it time." },
  { name: "Carla D.", rating: 3, date: "2026-10-28", color: "red", title: "Cute, delivery ran a day late", text: "The projector is great and my dog loves it. It arrived one day after the estimate, but the tracking was accurate the whole way. Would still buy again." },
  { name: "Nicole Vargas", rating: 5, date: "2026-10-28", color: "orange", title: "Love this thing", text: "My doberman chases the squirrels like she's actually hunting them. Eyes locked in. She's a working breed and desperately needs mental stimulation, this gives her just enough." },
  { name: "Jon", rating: 5, date: "2026-10-27", color: "red", title: "fun for us too honestly", text: "my wife and i have no kids, just our dog, and watching her run around like a lunatic chasing this is now a regular evening activity. we have a whole cult of personality around 'squirrel time'" },
  { name: "Val", rating: 2, date: "2026-10-25", color: "orange", title: "projector arrived not working", text: "mine arrived with the light not turning on properly. support responded within a day and sent a replacement which works great, bumping up to 2 star because the replacement is fine but still frustrated it was DOA" },
  { name: "Priscilla K.", rating: 5, date: "2026-10-24", color: "blue", title: "My blue heeler goes insane for it", text: "She's herding breed and needs constant stimulation. This is one of the few things that holds her attention for more than two minutes. Ordered a second as backup because I'm not willing to live without it." },
  { name: "Ashley P.", rating: 5, date: "2026-10-22", color: "orange", checkoutQuote: true, title: "Bought one for my sister too", text: "Ordered an orange one for us and a blue one for my sister's corgi. Both dogs love it! The colors look even better when they're glowing." },
  { name: "oliver.", rating: 5, date: "2026-10-22", color: "red", title: "packaging was nice", text: "small thing but the packaging actually looked premium. felt like a real product and not aliexpress junk. projector works great, dog loves it." },
  { name: "Ron", rating: 5, date: "2026-10-19", color: "blue", title: "quiet which is a plus", text: "no annoying squeaker, no beeping, no battery warnings. just plug it in and let the dog have fun. appreciate not having another noisy toy in the house." },
  { name: "LaToya M.", rating: 5, date: "2026-10-18", color: "red", title: "Second one bought", text: "First one is at home, second one is for our cabin. My pup's reaction to it first time was pure confusion followed by pure joy. That's what I want from every purchase, honestly." },
  { name: "Marcus L.", rating: 4, date: "2026-10-16", color: "blue", title: "Solid, wish the cable was longer", text: "Does exactly what it says. My only wish is a longer power cable so I could put it in the middle of the room instead of by the wall." },
  { name: "Adam", rating: 4, date: "2026-10-16", color: "orange", title: "Dog likes it, just wish it did more", text: "Does what it says, just pretty one-note. Would love a mode with different animals or patterns. For the price it's fine though." },
  { name: "Chels", rating: 5, date: "2026-10-15", color: "blue", title: "perfect evening wind-down", text: "we do 10-15 min with this before bed and our dog sleeps like a rock. was worried she'd be too wound up from the chasing but opposite effect" },
  { name: "Trevor H.", rating: 5, date: "2026-10-13", color: "red", title: "Finally an interesting toy", text: "Cannot overstate how many dog toys I've bought that end up in the bin after a week. This one has survived three weeks of daily use and he still runs over when he sees me grab it." },
  { name: "anushka", rating: 5, date: "2026-10-12", color: "orange", title: "husband is more into it than the dog", text: "he keeps asking to 'test' it when the dog is asleep. i know he just likes watching the holograms on the floor. the dog likes it too when he gets a turn" },
  { name: "Diana F.", rating: 5, date: "2026-10-10", color: "blue", title: "Great for my working-from-home sanity", text: "I WFH and my dog used to pester me constantly in the afternoon. Now I turn this on for 15 mins mid-afternoon and get a solid hour of peace. Life-changing honestly." },
  { name: "Sam K.", rating: 5, date: "2026-10-09", color: "red", title: "My pup is terrified of it", text: "Will be returning. My pup is scared of it. 5 stars because that's not the product's fault, it's my particular dog. If your dog isn't skittish I imagine this is great." },
  { name: "Kate Maddox", rating: 5, date: "2026-10-07", color: "orange", title: "Highly recommend", text: "Our bernese mountain dog is enormous and we were worried she'd just squash the projector. She hasn't. She actually treats it with more care than her other toys. And she has a blast chasing the squirrels." },
  { name: "ashton b", rating: 5, date: "2026-10-05", color: "blue", title: "does exactly what i needed", text: "needed something to tire my border collie out when we can't go to the park. this does it. no complaints" },
  { name: "Miranda W.", rating: 5, date: "2026-10-03", color: "red", title: "LOVE IT", text: "LOVE IT!!! my dog LOVES IT!!! not sure what else to say. buy it!!" },
  { name: "Harold T.", rating: 5, date: "2026-10-02", color: "orange", title: "Grandkids love it too", text: "Got this for when my grandkids bring their dog over. Keeps the dog busy and the kids entertained watching. Both at once, which is the best outcome I can hope for at my age." },
  { name: "Jenna", rating: 5, date: "2026-09-29", color: "blue", title: "Took one picture of my dog going for the squirrel and it was the best photo I have of her", text: "ok title says it all. the moment where she has the little cartoon squirrel between her paws and is staring at it in confusion is now my phone background. 10/10" },
];
/* ---------- money ---------- */
const round2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const money = (n) => '$' + round2(n).toFixed(2);

/* ---------- delivery dates (business days, skips weekends + US carrier holidays) ---------- */
const Delivery = (() => {
  const key = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const cache = {};
  function holidays(y) {
    if (cache[y]) return cache[y];
    const nth = (m, dow, n) => { const f = new Date(y, m, 1); return new Date(y, m, 1 + ((dow - f.getDay() + 7) % 7) + 7 * (n - 1)); };
    const last = (m, dow) => { const l = new Date(y, m + 1, 0); return new Date(y, m, l.getDate() - ((l.getDay() - dow + 7) % 7)); };
    cache[y] = new Set([new Date(y, 0, 1), last(4, 1), new Date(y, 6, 4), nth(8, 1, 1), nth(10, 4, 4), new Date(y, 11, 25)].map(key));
    return cache[y];
  }
  const isBiz = (d) => d.getDay() !== 0 && d.getDay() !== 6 && !holidays(d.getFullYear()).has(key(d));
  function addBiz(d, n) { const r = new Date(d); while (n > 0) { r.setDate(r.getDate() + 1); if (isBiz(r)) n--; } return r; }

  function estimate(now = new Date()) {
    const s = STORE.shipping;
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const afterCutoff = now.getHours() >= s.cutoffHour;
    const start = (!isBiz(today) || afterCutoff) ? addBiz(today, 1) : today;
    const ready = addBiz(start, s.processingDays);
    return {
      ordered: today,
      afterCutoff,
      ready,
      standard: [addBiz(ready, s.standard.min), addBiz(ready, s.standard.max)],
      express: [addBiz(ready, s.express.min), addBiz(ready, s.express.max)],
    };
  }
  const fmt = (d, opts = { month: 'short', day: 'numeric' }) => d.toLocaleDateString('en-US', opts);
  const fmtLong = (d) => fmt(d, { weekday: 'short', month: 'short', day: 'numeric' });
  const range = (a, b, f = fmt) => (key(a) === key(b) ? f(a) : `${f(a)} – ${f(b)}`);
  const s = STORE.shipping;
  const p = s.processingDays;
  const windowText = (m) => (m.min === m.max ? `${p + m.min} business days` : `${p + m.min}–${p + m.max} business days`);
  return { estimate, isBiz, fmt, fmtLong, range, windowText };
})();

/* ---------- sale window (Black Friday, then a rolling weekend sale) ---------- */
function saleWindow(now = new Date()) {
  if (now < STORE.sale.end) return { label: STORE.sale.name, name: `${STORE.sale.name} Sale`, end: STORE.sale.end };
  const end = new Date(now); end.setDate(end.getDate() + ((7 - end.getDay()) % 7)); end.setHours(23, 59, 59, 0);
  return { label: 'Weekend', name: 'Weekend Sale', end };
}
const salePct = () => Math.round((1 - STORE.product.price / STORE.product.compareAt) * 100);
const pad2 = (n) => String(n).padStart(2, '0');
function renderCountdown(ids, now = new Date()) {
  const w = saleWindow(now);
  const ms = Math.max(0, w.end - now);
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set(ids.name, w.name);
  set(ids.ends, `Ends ${Delivery.fmtLong(w.end)}`);
  set(ids.d, pad2(Math.floor(ms / 864e5)));
  set(ids.h, pad2(Math.floor(ms / 36e5) % 24));
  set(ids.m, pad2(Math.floor(ms / 6e4) % 60));
  set(ids.s, pad2(Math.floor(ms / 1e3) % 60));
}

const cutoffLabel = () => { const h = STORE.shipping.cutoffHour; return `${h % 12 || 12}:00 ${h < 12 ? 'AM' : 'PM'}`; };

/* ---------- storage (never required for the page to render) ---------- */
const store = {
  get(k, fallback) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fallback; } catch { return fallback; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } },
};

/* ---------- cart ---------- */
const Cart = (() => {
  let state = store.get('pt-cart', { lines: [], addons: [] });
  const listeners = [];
  const save = () => { store.set('pt-cart', state); listeners.forEach((fn) => fn(state)); };
  const color = (id) => STORE.product.colors.find((c) => c.id === id) || STORE.product.colors[0];

  function totals() {
    const qty = state.lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = round2(qty * STORE.product.price);
    const compare = round2(qty * STORE.product.compareAt);
    const addons = STORE.addons.filter((a) => state.addons.includes(a.id));
    const addonTotal = addons.reduce((n, a) => n + a.price, 0);
    return { qty, subtotal, compare, addons, addonTotal };
  }
  return {
    get state() { return state; },
    color,
    totals,
    onChange(fn) { listeners.push(fn); },
    add(colorId, qty = 1) {
      const line = state.lines.find((l) => l.color === colorId);
      if (line) line.qty += qty; else state.lines.push({ color: colorId, qty });
      save();
    },
    setQty(colorId, qty) {
      state.lines = state.lines.map((l) => (l.color === colorId ? { ...l, qty } : l)).filter((l) => l.qty > 0);
      save();
    },
    remove(colorId) { state.lines = state.lines.filter((l) => l.color !== colorId); save(); },
    toggleAddon(id, on) {
      state.addons = on ? [...new Set([...state.addons, id])] : state.addons.filter((a) => a !== id);
      save();
    },
    clear() { state = { lines: [], addons: [] }; save(); },
  };
})();

/* ---------- icons (Lucide, ISC) ---------- */
const ICONS = {
  'shield-check': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  'circle-check': '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
  'bag-check': '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="m9 14 2 2 4-4"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  package: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  returns: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  minus: '<path d="M5 12h14"/>',
  plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'chevron-left': '<path d="m15 18-6-6 6-6"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  menu: '<path d="M4 6h16"/><path d="M4 12h16"/><path d="M4 18h16"/>',
  share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>',
  zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  gift: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/>',
  sparkles: '<path d="M9.94 14.06 4 20"/><path d="m12 3 1.9 5.8a2 2 0 0 0 1.3 1.3L21 12l-5.8 1.9a2 2 0 0 0-1.3 1.3L12 21l-1.9-5.8a2 2 0 0 0-1.3-1.3L3 12l5.8-1.9a2 2 0 0 0 1.3-1.3Z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
};
const icon = (name, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
function hydrateIcons(root = document) {
  root.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = icon(el.dataset.icon, el.className); });
}

const PAW = '<svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><ellipse cx="7.5" cy="13" rx="3.2" ry="4" fill="currentColor"/><ellipse cx="13" cy="7.5" rx="3.2" ry="4.2" fill="currentColor"/><ellipse cx="19.5" cy="7.5" rx="3.2" ry="4.2" fill="currentColor"/><ellipse cx="25" cy="13" rx="3.2" ry="4" fill="currentColor"/><path d="M16.2 14.5c-4.6 0-9 5.6-9 9.4 0 2.6 2.2 3.6 4.4 3.1 1.8-.4 3-1 4.6-1s2.8.6 4.6 1c2.2.5 4.4-.5 4.4-3.1 0-3.8-4.4-9.4-9-9.4Z" fill="currentColor"/></svg>';
const SEAL = '<svg class="seal" viewBox="0 0 40 40" width="40" height="40" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" d="M20 2.5l3.1 2.3 3.8-.6 1.8 3.4 3.6 1.3.1 3.8 2.8 2.7-1.5 3.6 1.5 3.6-2.8 2.7-.1 3.8-3.6 1.3-1.8 3.4-3.8-.6L20 37.5l-3.1-2.3-3.8.6-1.8-3.4-3.6-1.3-.1-3.8-2.8-2.7L6.3 21 4.8 17.4l2.8-2.7.1-3.8 3.6-1.3 1.8-3.4 3.8.6z"/><g fill="currentColor" transform="translate(11.2 11.2) scale(.55)"><ellipse cx="7.5" cy="13" rx="3.2" ry="4"/><ellipse cx="13" cy="7.5" rx="3.2" ry="4.2"/><ellipse cx="19.5" cy="7.5" rx="3.2" ry="4.2"/><ellipse cx="25" cy="13" rx="3.2" ry="4"/><path d="M16.2 14.5c-4.6 0-9 5.6-9 9.4 0 2.6 2.2 3.6 4.4 3.1 1.8-.4 3-1 4.6-1s2.8.6 4.6 1c2.2.5 4.4-.5 4.4-3.1 0-3.8-4.4-9.4-9-9.4Z"/></g></svg>';
const logoHTML = () => `${PAW}<span class="logo-word">${STORE.wordmark[0]}<span class="logo-suffix">${STORE.wordmark[1]}</span></span>`;
const logoLink = (attrs = '') => `<a class="logo" href="index.html" aria-label="${STORE.name} home"${attrs}>${logoHTML()}</a>`;
/* ---------- shared trust blocks (cart drawer + checkout) ---------- */
const reviewCountText = () => STORE.reviewCount.toLocaleString('en-US');
const quoteOf = (r, n = 2) => r.text.match(new RegExp(`^(?:.*?[.!?](?:\\s|$)){1,${n}}`))[0].trim(); // first n sentences, verbatim
const tpLogosHTML = (logoW = 98) => `<img src="img/trustpilot/logo.svg" alt="Trustpilot" width="${logoW}" height="${Math.round(logoW * 21 / 98)}"><img src="img/trustpilot/stars-4.5.svg" alt="4.5 out of 5 stars" width="${Math.round(logoW * 96 / 98)}" height="${Math.round(logoW * 18 / 98)}">`;
function tpCardHTML(review, attrs = '', cls = '') {
  return `<a class="tp-card ${cls}" href="index.html#reviews" ${attrs} aria-label="Rated ${STORE.rating} out of 5 on Trustpilot from ${reviewCountText()} reviews. Read reviews">
    <span class="tp-card-top">${tpLogosHTML()}<strong>${STORE.ratingWord}</strong></span>
    <span class="tp-card-meta">TrustScore ${STORE.rating} | ${reviewCountText()} reviews</span>
    <span class="tp-card-quote"><q>${quoteOf(review)}</q><span class="tp-card-by">— ${review.name}, verified buyer ${icon('circle-check')}</span></span>
  </a>`;
}
// Trustpilot-style star blocks: white star on a square, coloured by rating (5 green, 4 light green, 3 yellow, 2 orange, 1 red)
const TP_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.6 7.2h7.6l-6.1 4.5 2.3 7.3L12 17l-6.4 4.5 2.3-7.3-6.1-4.5h7.6z"/></svg>';
const tpStarsHTML = (n, cls = '') => `<span class="tps tps-${n} ${cls}" role="img" aria-label="Rated ${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">${TP_STAR}</span>`).join('')}</span>`;
const guaranteeHTML = () => `<div class="guarantee">${SEAL}<p><strong>${STORE.returnsDays}-day money-back guarantee</strong><span>Not a hit with your dog? Send it back free. We email you a prepaid label.</span></p></div>`;
const replyText = () => `${STORE.supportReplyDays} business day${STORE.supportReplyDays === 1 ? '' : 's'}`;

const PAY_ICONS = ['master', 'american_express', 'apple_pay', 'google_pay', 'shopify_pay', 'discover', 'visa'];
const PAY_NAMES = { master: 'Mastercard', american_express: 'American Express', apple_pay: 'Apple Pay', google_pay: 'Google Pay', shopify_pay: 'Shop Pay', discover: 'Discover', visa: 'Visa' };
const payIconsHTML = (cls = 'pay-icons') => `<ul class="${cls}" aria-label="Accepted payment methods">${PAY_ICONS.map((p) => `<li><img src="img/pay/${p}.svg" alt="${PAY_NAMES[p]}" width="38" height="24"></li>`).join('')}</ul>`;
const starsHTML = (n, cls = 'stars') => `<span class="${cls}" role="img" aria-label="${n} out of 5 stars">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= n ? 'on' : ''}">★</span>`).join('')}</span>`;

/* ---------- header, announcement, footer ---------- */
function renderChrome() {
  const est = Delivery.estimate();
  const P = STORE.product;
  const ann = [
    `${saleWindow().label} sale – save ${salePct()}%`,
    'Squirrels that pop up for your dog to catch',
    'Orange, Red or Blue',
    `Free tracked shipping – ${Delivery.windowText(STORE.shipping.standard)}`,
    `${STORE.returnsDays}-day money-back guarantee`,
  ];
  const annItems = ann.map((t) => `<span>${t}</span>`).join('');
  const header = document.getElementById('site-header');
  if (header) {
    header.innerHTML = `
      <a class="skip" href="#main">Skip to content</a>
      <div class="announce" aria-label="Store announcements"><div class="announce-track">${annItems}${annItems}</div></div>
      <div class="header-bar">
        <div class="container header-inner">
          <button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav">${icon('menu')}</button>
          ${logoLink()}
          <nav class="main-nav" aria-label="Main">
            <a href="index.html#buy">Shop</a><a href="index.html#how">How it works</a><a href="index.html#reviews">Reviews</a><a href="index.html#faq">FAQ</a><a href="catalog.html">Catalog</a>
          </nav>
          <div class="header-actions">
            <a class="btn btn-sm btn-dark shop-now" href="index.html#buy">Shop now</a>
            <button class="icon-btn cart-btn" aria-label="Open cart">${icon('bag')}<span class="cart-count" hidden>0</span></button>
          </div>
        </div>
      </div>
      <div class="mobile-nav" id="mobile-nav" hidden>
        <div class="scrim" data-close></div>
        <nav class="mobile-nav-panel" aria-label="Mobile">
          <div class="mobile-nav-head">${logoLink()}<button class="icon-btn" data-close aria-label="Close menu">${icon('x')}</button></div>
          <a href="index.html#buy" data-close>Shop</a><a href="index.html#how" data-close>How it works</a><a href="index.html#reviews" data-close>Reviews</a><a href="index.html#faq" data-close>FAQ</a><a href="catalog.html" data-close>Catalog</a><a href="policies.html#contact" data-close>Contact</a>
        </nav>
      </div>`;
  }
  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="container footer-grid">
        <div class="footer-brand">
          ${logoLink()}
          <p>Projected squirrels for your dog to stalk, chase and pounce on. Nothing to chew, swallow or lose.</p>
        </div>
        <div><h3>Shop</h3><a href="index.html#buy">${STORE.product.title}</a><a href="index.html#how">How it works</a><a href="index.html#reviews">Reviews</a><a href="catalog.html">Catalog</a></div>
        <div><h3>Help</h3><a href="policies.html#shipping">Shipping</a><a href="policies.html#returns">Returns & refunds</a><a href="policies.html#warranty">Warranty</a><a href="policies.html#contact">Contact us</a></div>
        <div><h3>Legal</h3><a href="policies.html#privacy">Privacy policy</a><a href="policies.html#terms">Terms of service</a></div>
      </div>
      <div class="container footer-bottom">
        <p>© ${new Date().getFullYear()} ${STORE.name}. All rights reserved.</p>
        ${payIconsHTML('pay-icons pay-icons-sm')}
      </div>`;
  }
  return est;
}

/* ---------- dialogs (focus trap, Escape, scrim) ---------- */
function openLayer(el, opener) {
  el.hidden = false;
  document.body.classList.add('no-scroll');
  requestAnimationFrame(() => el.classList.add('open'));
  const focusables = () => [...el.querySelectorAll('a[href],button:not([disabled]),input,select,textarea')].filter((n) => n.offsetParent !== null);
  (focusables()[0] || el).focus();
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = focusables(); if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  };
  const onClick = (e) => {
    const trigger = e.target.closest('[data-close]');
    if (!trigger) return;
    close();
    // same-page anchor: scroll once the scroll lock is released
    const a = trigger.closest('a[href*="#"]');
    if (!a) return;
    const url = new URL(a.href);
    const page = (p) => p.replace(/index\.html$/, '');
    if (page(url.pathname) !== page(location.pathname)) return;
    const target = document.querySelector(url.hash);
    if (!target) return;
    e.preventDefault();
    history.replaceState(null, '', url.hash);
    target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  function close() {
    el.classList.remove('open');
    document.body.classList.remove('no-scroll');
    document.removeEventListener('keydown', onKey);
    el.removeEventListener('click', onClick);
    setTimeout(() => { el.hidden = true; }, 250);
    opener && opener.focus();
  }
  document.addEventListener('keydown', onKey);
  el.addEventListener('click', onClick);
  el._close = close;
}

/* ---------- cart drawer ---------- */
function renderCartDrawer() {
  let drawer = document.getElementById('cart-drawer');
  if (!drawer) {
    drawer = document.createElement('div');
    drawer.id = 'cart-drawer';
    drawer.className = 'drawer';
    drawer.hidden = true;
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', 'Your cart');
    document.body.appendChild(drawer);
  }
  const t = Cart.totals();
  const lines = Cart.state.lines;
  const P = STORE.product;
  const est = Delivery.estimate();
  const saved = round2(t.compare - t.subtotal); // add-ons never count as savings
  drawer.innerHTML = `
    <div class="scrim" data-close></div>
    <div class="drawer-panel">
      <div class="drawer-head"><h2>Your cart</h2><button class="icon-btn" data-close aria-label="Close cart">${icon('x')}</button></div>
      ${lines.length === 0 ? `
        <div class="cart-empty">${icon('bag')}<p>Your cart is empty</p><a class="btn btn-primary" href="index.html#buy" data-close>Shop the ${STORE.product.short}</a></div>` : `
        <div class="drawer-scroll">
          <p class="cart-ship">${icon('truck')}<span>Free tracked shipping · Arrives <strong>${Delivery.range(est.standard[0], est.standard[1])}</strong></span></p>
          <ul class="cart-lines">${lines.map((l) => { const c = Cart.color(l.color); return `
            <li class="cart-line">
              <a href="index.html?color=${c.id}#buy" class="cart-thumb"><img src="${c.img}-480.webp" alt="${P.short} in ${c.name}" width="72" height="72"></a>
              <div class="cart-line-info">
                <p class="cart-line-title">${P.short} – ${c.name}</p>
                <div class="cart-line-row">
                  <div class="qty" role="group" aria-label="Quantity for ${c.name}">
                    <button data-qty="${c.id}" data-d="-1" aria-label="Decrease quantity">${icon('minus')}</button>
                    <span aria-live="polite">${l.qty}</span>
                    <button data-qty="${c.id}" data-d="1" aria-label="Increase quantity">${icon('plus')}</button>
                  </div>
                  <button class="link-btn" data-remove="${c.id}">Remove</button>
                </div>
              </div>
              <p class="cart-line-price">${money(l.qty * P.price)}${P.compareAt > P.price ? `<s>${money(l.qty * P.compareAt)}</s>` : ''}</p>
            </li>`; }).join('')}
          </ul>
          <div class="cart-section">
            <p class="cart-eyebrow" id="protect-label">Protect your order</p>
            <div class="addons" role="group" aria-labelledby="protect-label">${STORE.addons.map((a) => `
              <label class="addon"><input type="checkbox" data-addon="${a.id}" ${Cart.state.addons.includes(a.id) ? 'checked' : ''}><span class="addon-box">${icon('check')}</span><span class="addon-text"><strong>${a.name}</strong><small>${a.desc}</small></span><span class="addon-price">+${money(a.price)}</span></label>`).join('')}
            </div>
          </div>
          ${tpCardHTML(REVIEWS.find((r) => r.cartQuote), 'data-close')}
          ${guaranteeHTML()}
        </div>
        <div class="drawer-foot">
          ${saved > 0 ? `<p class="cart-savings">${icon('gift')} You save ${money(saved)}${new Date() < STORE.sale.end ? ` with the ${STORE.sale.name} price` : ''}</p>` : ''}
          <div class="cart-total"><span>Subtotal (${t.qty} item${t.qty > 1 ? 's' : ''})</span><span>${t.compare > t.subtotal ? `<s>${money(t.compare + t.addonTotal)}</s>` : ''}<strong>${money(t.subtotal + t.addonTotal)}</strong></span></div>
          <a class="btn btn-primary btn-block" href="checkout.html">${icon('lock')} Checkout</a>
          ${payIconsHTML('pay-icons pay-icons-xs')}
          <p class="cart-secure">${icon('lock')} Secure, encrypted checkout</p>
        </div>`}
    </div>`;
  drawer.querySelectorAll('[data-qty]').forEach((b) => b.addEventListener('click', () => {
    const line = Cart.state.lines.find((l) => l.color === b.dataset.qty);
    Cart.setQty(b.dataset.qty, Math.max(0, line.qty + Number(b.dataset.d)));
  }));
  drawer.querySelectorAll('[data-remove]').forEach((b) => b.addEventListener('click', () => Cart.remove(b.dataset.remove)));
  drawer.querySelectorAll('[data-addon]').forEach((b) => b.addEventListener('change', () => Cart.toggleAddon(b.dataset.addon, b.checked)));
}

function updateCartCount() {
  const n = Cart.totals().qty;
  document.querySelectorAll('.cart-count').forEach((el) => { el.textContent = n; el.hidden = n === 0; });
}

function openCart() {
  const drawer = document.getElementById('cart-drawer');
  const wasOpen = !drawer.hidden;
  if (!wasOpen) openLayer(drawer, document.querySelector('.cart-btn'));
}

/* ---------- reveal on scroll ---------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    els.forEach((e) => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
  }), { rootMargin: '0px 0px -8% 0px' });
  els.forEach((e) => io.observe(e));
}

/* ---------- names in static copy ---------- */
function fillNames(root = document) {
  const names = { store: STORE.name, title: STORE.product.title, short: STORE.product.short };
  root.querySelectorAll('[data-name]').forEach((el) => { el.textContent = names[el.dataset.name]; });
  root.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = logoHTML(); el.setAttribute('aria-label', `${STORE.name} home`); });
}

/* ---------- boot ---------- */
document.addEventListener('DOMContentLoaded', () => {
  renderChrome();
  fillNames();
  hydrateIcons();
  renderCartDrawer();
  updateCartCount();
  Cart.onChange(() => {
    const drawer = document.getElementById('cart-drawer');
    const focusedKey = document.activeElement && (document.activeElement.dataset.qty ? `[data-qty="${document.activeElement.dataset.qty}"][data-d="${document.activeElement.dataset.d}"]` : document.activeElement.dataset.addon ? `[data-addon="${document.activeElement.dataset.addon}"]` : null);
    renderCartDrawer();
    updateCartCount();
    if (!drawer.hidden) {
      const again = focusedKey && drawer.querySelector(focusedKey);
      (again || drawer.querySelector('.drawer-panel button')).focus();
    }
  });
  document.querySelector('.cart-btn')?.addEventListener('click', openCart);
  const menuBtn = document.querySelector('.menu-btn');
  const mnav = document.getElementById('mobile-nav');
  menuBtn?.addEventListener('click', () => { menuBtn.setAttribute('aria-expanded', 'true'); openLayer(mnav, menuBtn); });
  mnav?.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) menuBtn.setAttribute('aria-expanded', 'false'); });
  initReveal();
});
