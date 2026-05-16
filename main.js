// ─── Config ───────────────────────────────────────────────────────────────────
import { TARIFFS } from './src/config/tariffs.js';

// ─── Models ───────────────────────────────────────────────────────────────────
import { Zoo }       from './src/models/Zoo.js';
import { Animal }    from './src/models/Animal.js';
import { Pavilion }  from './src/models/Pavilion.js';
import { Visitor }   from './src/models/Visitor.js';
import { Zookeeper } from './src/models/Zookeeper.js';
import { Sponsor }   from './src/models/Sponsor.js';
import { Turnstile } from './src/models/Turnstile.js';

// ─── Strategy ─────────────────────────────────────────────────────────────────
import { CashPaymentStrategy }   from './src/strategies/CashPaymentStrategy.js';
import { CardPaymentStrategy }   from './src/strategies/CardPaymentStrategy.js';
import { OnlinePaymentStrategy } from './src/strategies/OnlinePaymentStrategy.js';

// ─── Observer ─────────────────────────────────────────────────────────────────
import { DailyReportObserver }  from './src/observers/DailyReportObserver.js';
import { AnalyticsObserver }    from './src/observers/AnalyticsObserver.js';
import { SecurityLogObserver }  from './src/observers/SecurityLogObserver.js';

// ─── Command ──────────────────────────────────────────────────────────────────
import { CashRegister }        from './src/commands/CashRegister.js';
import { SellTicketCommand }   from './src/commands/SellTicketCommand.js';
import { RefundTicketCommand }  from './src/commands/RefundTicketCommand.js';
import { SponsorshipCommand }  from './src/commands/SponsorshipCommand.js';

// ─── Template Method ──────────────────────────────────────────────────────────
import { OnsiteTicketProcessing } from './src/processing/OnsiteTicketProcessing.js';
import { OnlineTicketProcessing } from './src/processing/OnlineTicketProcessing.js';

// ─── Facade ───────────────────────────────────────────────────────────────────
import { ZooCashDeskFacade } from './src/facade/ZooCashDeskFacade.js';

// ─── helpers ──────────────────────────────────────────────────────────────────
function section(n, title) {
  console.log('');
  console.log('═'.repeat(64));
  console.log(`  ${n}. ${title}`);
  console.log('═'.repeat(64));
}
function row(label, value) {
  console.log(`  ${label.padEnd(32)} ${value}`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 0 — Setup
// ═══════════════════════════════════════════════════════════════════════════════
section(0, 'Setup — Zoo, Pavilions, Animals, Zookeepers, Visitors');

const zoo = new Zoo('Unicorn City Zoo');

// Pavilions — capacity = max number of animals
const reptiles = new Pavilion('Reptile House',     3, ['snake', 'crocodile']);
const savannah = new Pavilion('Savannah Panorama', 2, ['lion', 'giraffe']);
const aquatic  = new Pavilion('Aquatic Centre',    2, ['dolphin', 'seal']);
zoo.addPavilion(reptiles);
zoo.addPavilion(savannah);
zoo.addPavilion(aquatic);

// Animals — registered and assigned to pavilions
const nile    = new Animal('Nile',    'crocodile', 3); nile.weight    = 680;
const viper   = new Animal('Viper',   'snake',     1); viper.weight   = 1.8;
const leo     = new Animal('Leo',     'lion',      5); leo.weight     = 190;
const stretch = new Animal('Stretch', 'giraffe',   4); stretch.weight = 800;
const flipper = new Animal('Flipper', 'dolphin',   6); flipper.weight = 280;

console.log('\n  Registering animals to pavilions:');
reptiles.addAnimal(nile);
reptiles.addAnimal(viper);
savannah.addAnimal(leo);
savannah.addAnimal(stretch);
aquatic.addAnimal(flipper);

// Pavilion capacity enforcement — attempt to exceed limit
const extra = new Animal('Rex', 'crocodile', 2);
reptiles.addAnimal(extra);  // Reptile House only fits 3 — this is 4th crocodile but capacity is 3 animals total (2 already in)
// Actually capacity is 3 and we already have 2, so this will succeed. Add one more to hit the limit:
const mamba = new Animal('Mamba', 'snake', 1);
reptiles.addAnimal(mamba);  // 3/3 — full
const rejected = new Animal('Croc2', 'crocodile', 1);
console.log('\n  Attempting to add a 4th animal to Reptile House (capacity 3):');
reptiles.addAnimal(rejected);  // should be rejected

// Species mismatch
const wrongSpecies = new Animal('Sharky', 'shark', 2);
console.log('\n  Attempting to add a shark to Reptile House (species not accepted):');
reptiles.addAnimal(wrongSpecies);  // should be rejected

// Zookeepers — each restricted to specific species
const alice = new Zookeeper('Alice', ['snake', 'crocodile']);
const bob   = new Zookeeper('Bob',   ['lion', 'giraffe', 'dolphin']);
zoo.addZookeeper(alice);
zoo.addZookeeper(bob);

console.log('\n  Zookeeper feeding authorization checks:');
alice.feed(nile);     // ✓ crocodile
alice.feed(leo);      // ✗ lion — not authorized
bob.feed(leo);        // ✓ lion
bob.feed(flipper);    // ✓ dolphin
bob.feed(viper);      // ✗ snake — not authorized

// Visitors
const emma  = new Visitor('Emma',  'emma@mail.com');
const john  = new Visitor('John',  'john@mail.com');
const sofia = new Visitor('Sofia', 'sofia@mail.com');
const tommy = new Visitor('Tommy', null);  // no email — online purchase will fail

// Sponsors
const techCorp  = new Sponsor('TechCorp',  'corporate');
const greenLeaf = new Sponsor('GreenLeaf', 'foundation');

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 1 — STRATEGY: payment methods called directly
//   The same processPayment(amount) interface, three different algorithms
// ═══════════════════════════════════════════════════════════════════════════════
section(1, 'STRATEGY — Three payment algorithms, same interface');

console.log('\n  Cash payment (tendered $20, ticket $18):');
const cashResult = new CashPaymentStrategy(20).processPayment(18);
row('  Result:', `success=${cashResult.success}, change=$${cashResult.change}`);

console.log('\n  Cash payment (insufficient — tendered $10, ticket $18):');
const cashFail = new CashPaymentStrategy(10).processPayment(18);
row('  Result:', `success=${cashFail.success}`);

console.log('\n  Card payment (ticket $12):');
const cardResult = new CardPaymentStrategy('4242').processPayment(12);
row('  Result:', `success=${cardResult.success}, authCode=${cardResult.authCode}`);

console.log('\n  Online payment (ticket $9):');
const onlineResult = new OnlinePaymentStrategy('Stripe').processPayment(9);
row('  Result:', `success=${onlineResult.success}, ref=${onlineResult.reference}`);

console.log('');
console.log('  All three share the same processPayment(amount) interface.');
console.log('  Caller (Template Method or CashRegister) never knows which runs.');

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 2 — TEMPLATE METHOD: on-site vs online processing pipelines
//   Fixed skeleton: verify → calculatePrice → processPayment → issueTicket
//                   → deliver → logTransaction
//   Variable steps: _verifyEligibility, _deliverTicket
// ═══════════════════════════════════════════════════════════════════════════════
section(2, 'TEMPLATE METHOD — On-site and online pipelines, same skeleton');

const onsiteProcessing = new OnsiteTicketProcessing();
const onlineProcessing = new OnlineTicketProcessing();

console.log('\n  On-site — Emma, adult, cash ($20 tendered):');
const t1 = onsiteProcessing.process(emma, 'adult', TARIFFS.adult, new CashPaymentStrategy(20));

console.log('\n  On-site — John, child, card:');
const t2 = onsiteProcessing.process(john, 'child', TARIFFS.child, new CardPaymentStrategy('9999'));

console.log('\n  Online — Sofia, student (has email):');
const t3 = onlineProcessing.process(sofia, 'student', TARIFFS.student, new OnlinePaymentStrategy());

console.log('\n  Online — Tommy, adult (no email → eligibility fails):');
const t4 = onlineProcessing.process(tommy, 'adult', TARIFFS.adult, new OnlinePaymentStrategy());

console.log('');
row('  OnsiteProcessing channel:', t1?.channel ?? 'n/a');
row('  OnlineProcessing channel:', t3?.channel ?? 'n/a');
row('  Tommy ticket (email fail):', String(t4));

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 3 — COMMAND: transactions, undo, audit log
//   CashRegister wraps each operation in a Command; undo reverses the last one
// ═══════════════════════════════════════════════════════════════════════════════
section(3, 'COMMAND — Transactions, undo, sponsorships, audit log');

const register = new CashRegister('R-01');

// Sell tickets from Scenario 2 via SellTicketCommand
console.log('\n  Selling tickets via SellTicketCommand:');
if (t1) register.execute(new SellTicketCommand(t1, register));
if (t2) register.execute(new SellTicketCommand(t2, register));
if (t3) register.execute(new SellTicketCommand(t3, register));

// Sponsorship commands
console.log('\n  Sponsorship commands:');
register.execute(new SponsorshipCommand(techCorp,  5_000, leo));      // animal
register.execute(new SponsorshipCommand(greenLeaf, 2_000, reptiles)); // pavilion
register.execute(new SponsorshipCommand(techCorp,  1_500, 'zoo general fund'));

console.log('\n  Undo last command (zoo general fund sponsorship):');
register.undoLast();
console.log(`  TechCorp total after undo: $${techCorp.total.toLocaleString()}`);

// Direct refund via RefundTicketCommand
console.log('\n  Refunding John\'s ticket:');
register.execute(new RefundTicketCommand(t2));

console.log('\n  Undo the refund (restore John\'s ticket to issued):');
register.undoLast();
console.log(`  John's ticket status after undo: '${t2?.status}'`);

console.log('');
row('  Tickets in register:', String(register.getTickets().length));
row('  Revenue (excl. refunded):', `$${register.totalRevenue()}`);
console.log('\n  Audit log:');
register.getAuditLog().forEach(e => console.log(`    ${e.command.padEnd(16)} at ${e.executedAt.toISOString()}`));

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 4 — OBSERVER: turnstile validation → observers react
//   Turnstile notifies DailyReport, Analytics, SecurityLog on each validation
// ═══════════════════════════════════════════════════════════════════════════════
section(4, 'OBSERVER — Turnstile notifies three independent subscribers');

const dailyReport = new DailyReportObserver();
const analytics   = new AnalyticsObserver();
const security    = new SecurityLogObserver();

const turnstile = new Turnstile('Main Entrance');
turnstile.subscribe(dailyReport);
turnstile.subscribe(analytics);
turnstile.subscribe(security);

console.log('\n  Validating valid tickets (Emma adult, Sofia student):');
turnstile.validate(t1);   // issued → validated
turnstile.validate(t3);   // issued → validated

console.log('\n  Attempting to re-validate Emma\'s ticket (already used):');
turnstile.validate(t1);   // used → rejected → Security fires

console.log('\n  Attempting to validate a refunded ticket:');
if (t2) { t2.refund(); turnstile.validate(t2); }  // refunded → rejected → Security fires

console.log('');
row('  DailyReport entries:', String(dailyReport.getReport().entries));
row('  DailyReport rejections:', String(dailyReport.getReport().rejections));
row('  Security alerts:', String(security.getAlerts().length));

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 5 — FACADE: unified API hides all subsystem complexity
// ═══════════════════════════════════════════════════════════════════════════════
section(5, 'FACADE — ZooCashDeskFacade: one entry point for all operations');

const facadeRegister = new CashRegister('R-02');
const facadeTurnstile = new Turnstile('West Gate');
facadeTurnstile.subscribe(dailyReport);
facadeTurnstile.subscribe(analytics);

const desk = new ZooCashDeskFacade(
  facadeRegister,
  facadeTurnstile,
  new OnsiteTicketProcessing(),
  new OnlineTicketProcessing()
);

console.log('\n  desk.buyTicketOnsite(emma, adult, cash):');
const fa1 = desk.buyTicketOnsite(emma, 'adult', TARIFFS.adult, new CashPaymentStrategy(20));

console.log('\n  desk.buyTicketOnline(sofia, senior):');
const fa2 = desk.buyTicketOnline(sofia, 'senior', TARIFFS.senior, new OnlinePaymentStrategy());

console.log('\n  desk.buyTicketOnline(tommy, adult) — no email, will fail:');
desk.buyTicketOnline(tommy, 'adult', TARIFFS.adult, new OnlinePaymentStrategy());

console.log('\n  desk.validateEntry(fa1) — Emma enters:');
desk.validateEntry(fa1);

console.log('\n  desk.refundTicket(fa2) — Sofia requests refund:');
desk.refundTicket(fa2);

console.log('\n  desk.undoLastTransaction() — undo the refund:');
desk.undoLastTransaction();

console.log('\n  desk.sponsorAnimal(techCorp, leo, 3000):');
desk.sponsorAnimal(techCorp, leo, 3_000);

console.log('\n  desk.sponsorPavilion(greenLeaf, aquatic, 1000):');
desk.sponsorPavilion(greenLeaf, aquatic, 1_000);

console.log('\n  desk.sponsorZoo(techCorp, 500):');
desk.sponsorZoo(techCorp, 500);

console.log('');
row('  Facade tickets sold:', String(desk.getTickets().length));
row('  Facade revenue:', `$${desk.totalRevenue()}`);

// ═══════════════════════════════════════════════════════════════════════════════
// SCENARIO 6 — Reporting views (Observer data + Facade audit log)
// ═══════════════════════════════════════════════════════════════════════════════
section(6, 'Reporting views — Observer data + audit log');

const dr = dailyReport.getReport();
const an = analytics.getSummary();

console.log('\n  Daily Report (accumulated across all turnstiles):');
row('  Total entries:', String(dr.entries));
row('  Total rejections:', String(dr.rejections));
row('  Revenue from entries:', `$${dr.revenue}`);
row('  By tariff:', JSON.stringify(dr.byTariff));

console.log('\n  Analytics Summary:');
row('  Total events:', String(an.total));
row('  Validated / Rejected:', `${an.validated} / ${an.rejected}`);
row('  By channel:', JSON.stringify(an.byChannel));
row('  By tariff:', JSON.stringify(an.byTariff));

console.log('\n  Security Alerts:');
security.getAlerts().forEach((a, i) =>
  console.log(`    ${i + 1}. ${a.msg}`)
);

console.log('\n  Facade Audit Log (R-02):');
desk.getAuditLog().forEach(e =>
  console.log(`    ${e.command.padEnd(16)} at ${e.executedAt.toISOString()}`)
);

// ═══════════════════════════════════════════════════════════════════════════════
// FINAL SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════
section(7, 'Final Summary');
console.log('');
row('Patterns applied:', '5  (Strategy, Observer, Command, Template Method, Facade)');
row('Zoo:', zoo.name);
row('Pavilions:', String(zoo.getPavilions().length));
row('Animals registered:', String(
  zoo.getPavilions().reduce((s, p) => s + p.occupancy, 0)
));
row('Zookeepers:', String(zoo.getZookeepers().length));
row('Tariff tiers:', Object.keys(TARIFFS).join(', '));
row('Payment strategies:', 'Cash, Card, Online');
row('Processing pipelines:', 'Onsite, Online');
row('Turnstile observers:', '3  (DailyReport, Analytics, SecurityLog)');
row('TechCorp sponsorships:', `$${techCorp.total.toLocaleString()}`);
row('GreenLeaf sponsorships:', `$${greenLeaf.total.toLocaleString()}`);
row('Register R-01 revenue:', `$${register.totalRevenue()}`);
row('Register R-02 revenue:', `$${facadeRegister.totalRevenue()}`);
console.log('');
