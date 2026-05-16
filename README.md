# Zoo Cash Desk — Final Assignment

## Overview

A zoo cash register information system implemented in Vanilla JS (ES6 modules, browser-based).  
The goal is not to build a fully working production application, but to **correctly apply design patterns** to the structure of a real business problem.

Five design patterns are applied — three addressing core business requirements, two addressing technical concerns.

---

## High-Level Application Design

The system models a zoo that needs to sell tickets (on-site and online), validate visitor entry through turnstiles, process sponsorships, and produce reports — all without any single class knowing too much about the others.

```
┌─────────────────────────────────────────────────────────────────────┐
│                        ZooCashDeskFacade                            │
│  (single entry point — hides all subsystem complexity from callers) │
└───────────┬──────────────┬──────────────┬──────────────┬────────────┘
            │              │              │              │
    ┌───────▼──────┐ ┌─────▼──────┐ ┌────▼─────┐ ┌─────▼──────────┐
    │ CashRegister │ │  Turnstile │ │ Onsite / │ │ Sponsorship    │
    │  (Command)   │ │ (Observer) │ │ Online   │ │ Command        │
    └───────┬──────┘ └─────┬──────┘ │Processing│ └────────────────┘
            │              │        │(Template)│
    Commands wrap:  Notifies:        └────┬─────┘
    - SellTicket    - DailyReport         │
    - RefundTicket  - Analytics    Uses injected:
    - Sponsorship   - SecurityLog  - PaymentStrategy
                                     (Cash/Card/Online)
```

### Domain models (no pattern involvement)

| Class | Responsibility |
|---|---|
| `Zoo` | Holds pavilions and zookeepers |
| `Pavilion` | Animal capacity (max animals), accepted species; enforces both constraints on `addAnimal()` |
| `Animal` | Registered animal with species, weight, health status, pavilion assignment |
| `Zookeeper` | Allowed species list; `feed(animal)` checks authorization before acting |
| `Visitor` | Zoo guest with name and email (email required for online ticket purchase) |
| `Sponsor` | Corporate/foundation donor; records contributions per target (animal, pavilion, or general) |
| `Ticket` | Issued ticket with tariff, price, channel, and status (`issued → used / refunded`) |
| `Turnstile` | Entry gate; validates tickets and notifies all subscribed observers |

### Tariff configuration

Pricing lives in a single config file (`src/config/tariffs.js`) as a plain lookup — no pattern needed because there are no dynamic calculation differences between tariff groups, only different fixed prices.

```js
{ adult: $18,  child: $9,  student: $12,  senior: $10 }
```

---

## Pattern Selection — Reasoning

### Pattern 1 — Strategy: Payment Methods
**Business requirement:** The cash desk must support cash, card, and online payment — each with completely different processing logic.

**Why Strategy fits:**  
Cash payment calculates change, card payment contacts an authorization terminal and returns an auth code, online payment calls a payment gateway and returns a transaction reference. These are three distinct algorithms performing the same job (charge an amount, return a result). Strategy lets the ticket processing pipeline call `paymentStrategy.processPayment(amount)` without knowing which algorithm runs underneath. Swapping from cash to card requires no change to the pipeline — only a different object is passed in.

**Why not a simple `if/else`:**  
Adding a new payment method (e.g. voucher, crypto) would require editing the processing class. With Strategy, a new class is added and injected — no existing code changes.

```
PaymentStrategy (abstract)
  ├── CashPaymentStrategy    → calculates change
  ├── CardPaymentStrategy    → authorizes terminal, returns auth code
  └── OnlinePaymentStrategy  → calls gateway, returns transaction ref
```

---

### Pattern 2 — Observer: Turnstile Integration and Reporting
**Business requirement:** The system must integrate with turnstiles and support various reporting views.

**Why Observer fits:**  
When a turnstile validates or rejects a ticket, multiple independent systems need to react: the daily sales report updates its entry count, the analytics system records the channel and tariff, and the security log fires an alert for rejected tickets. These systems have nothing to do with each other — they should not be coupled together or to the turnstile itself.

Observer decouples the event source (Turnstile) from all event consumers (observers). The turnstile calls `notify(event, ticket)` and does not know how many observers exist or what they do. New reporting views can be added by creating a new `ZooObserver` subclass and subscribing it — no turnstile code changes.

```
Turnstile (observable)
  subscribe(observer) / unsubscribe(observer)
  validate(ticket) → notifies all subscribers

ZooObserver (abstract, default no-op onEvent)
  ├── DailyReportObserver  → counts entries/rejections, revenue by tariff
  ├── AnalyticsObserver    → tracks events by channel and tariff
  └── SecurityLogObserver  → logs alerts for rejected tickets only
```

---

### Pattern 3 — Command: Cash Register Transactions
**Business requirement:** The cash register must record all operations (sales, refunds, sponsorships) and support reversal of transactions.

**Why Command fits:**  
Every cash desk operation is encapsulated as a Command object with `execute()` and `undo()`. The `CashRegister` holds a history list and an undo stack. This gives the system a full audit log of every action (with timestamps), and the ability to reverse the last operation at any time — which is a standard requirement for a real-world cash register (e.g. voiding a miskeyed sale).

Each command carries everything it needs to reverse itself:
- `SellTicketCommand.undo()` — removes the ticket from the register and marks it refunded
- `RefundTicketCommand.undo()` — restores the ticket to its previous status
- `SponsorshipCommand.undo()` — removes the last contribution from the sponsor

**Why not just call functions directly:**  
Direct calls cannot be logged, queued, or undone uniformly. Command turns each operation into a first-class object that can be stored, inspected, and reversed.

```
Command (abstract)  execute() / undo()
  ├── SellTicketCommand      undo = removeTicket + refund
  ├── RefundTicketCommand    undo = restore previous status
  └── SponsorshipCommand     undo = removeLastContribution

CashRegister
  execute(command) → runs it, pushes to history + undo stack
  undoLast()       → pops undo stack, calls undo()
  getAuditLog()    → returns timestamped history
```

---

### Pattern 4 — Template Method: Ticket Processing Pipeline
**Business requirement:** Tickets can be purchased on-site (cash desk) or online — two channels with different verification and delivery steps but the same overall process.

**Why Template Method fits:**  
Both channels follow the exact same sequence of steps:

```
1. verifyEligibility(visitor)     ← ABSTRACT — different per channel
2. calculatePrice(tariffConfig)   ← INVARIANT — always tariff.price
3. processPayment(amount)         ← delegates to injected PaymentStrategy
4. issueTicket(visitor, tariff)   ← INVARIANT — always creates a Ticket
5. deliverTicket(ticket)          ← ABSTRACT — different per channel
6. logTransaction(ticket)         ← INVARIANT — always logs
```

The skeleton (steps and their order) is fixed in the abstract `TicketProcessing` class. Only the variable steps differ:

| Step | OnsiteTicketProcessing | OnlineTicketProcessing |
|---|---|---|
| `verifyEligibility` | Checks visitor name (physical presence) | Checks visitor has a valid email address |
| `deliverTicket` | Prints receipt with change/auth detail | Sends email confirmation with gateway ref |

This prevents code duplication (the invariant steps are written once) while enforcing a consistent process regardless of channel. Adding a third channel (e.g. kiosk) only requires a new subclass — the skeleton never changes.

Template Method and Strategy work together here: step 3 (`processPayment`) is delegated to whichever `PaymentStrategy` is passed in, so the pipeline is doubly extensible — new channels via subclassing, new payment methods via injection.

```
TicketProcessing (abstract)
  process()  ← template method, calls steps in order
  ├── OnsiteTicketProcessing   → presence check, printed receipt
  └── OnlineTicketProcessing   → email check, email delivery
```

---

### Pattern 5 — Facade: Unified Cash Desk API
**Technical concern:** The system has multiple subsystems (CashRegister, Turnstile, OnsiteProcessing, OnlineProcessing) that callers should not need to coordinate manually.

**Why Facade fits:**  
Without the Facade, every caller must know about the Template Method classes, the Command classes, the CashRegister, and the Turnstile — and must wire them together correctly for every operation. This creates tight coupling between callers and implementation details.

`ZooCashDeskFacade` provides one simple interface for everything the cash desk does:

```js
desk.buyTicketOnsite(visitor, tariff, tariffConfig, paymentStrategy)
desk.buyTicketOnline(visitor, tariff, tariffConfig, paymentStrategy)
desk.validateEntry(ticket)
desk.refundTicket(ticket)
desk.undoLastTransaction()
desk.sponsorAnimal(sponsor, animal, amount)
desk.sponsorPavilion(sponsor, pavilion, amount)
desk.sponsorZoo(sponsor, amount)
desk.getAuditLog()
desk.totalRevenue()
```

Internally, each method coordinates the Template Method, Command, and Turnstile subsystems. Callers see none of that complexity. The Facade also means internal subsystems can be refactored (e.g. replacing CashRegister with a different implementation) without breaking any caller.

---

## How the Patterns Interact

The power of the design comes from how the patterns compose:

```
desk.buyTicketOnsite(emma, 'adult', TARIFFS.adult, new CashPaymentStrategy(20))
│
├─▶ OnsiteTicketProcessing.process()          [Template Method]
│     verifyEligibility → OK
│     calculatePrice    → $18                 [invariant step]
│     processPayment    → CashPaymentStrategy [Strategy]
│     issueTicket       → Ticket              [invariant step]
│     deliverTicket     → print receipt       [abstract step]
│     logTransaction    → logged              [invariant step]
│     returns Ticket
│
└─▶ CashRegister.execute(new SellTicketCommand(ticket, register))  [Command]
      stores ticket, pushes to history + undo stack
      returns Ticket
```

```
turnstile.validate(ticket)                    [Observable]
│
├─▶ DailyReportObserver.onEvent('validated')  [Observer]
├─▶ AnalyticsObserver.onEvent('validated')    [Observer]
└─▶ SecurityLogObserver.onEvent('validated')  → no-op for valid tickets
```

---

## File Structure

```
workshop/
├── index.html                        browser entry point with console → DOM capture
├── main.js                           7 scenarios, one per pattern + summary
├── README.md
└── src/
    ├── config/
    │   └── tariffs.js                adult/child/student/senior fixed prices
    ├── models/                       plain domain classes, no pattern involvement
    │   ├── Zoo.js
    │   ├── Animal.js
    │   ├── Pavilion.js               capacity = max animals; enforces species constraint
    │   ├── Visitor.js
    │   ├── Zookeeper.js              allowedSpecies list; canFeed() check before feeding
    │   ├── Sponsor.js                recordContribution / removeLastContribution (for undo)
    │   ├── Ticket.js                 status: issued → used | refunded
    │   └── Turnstile.js              subscribe / unsubscribe / validate → notify
    ├── strategies/                   PATTERN 1 — Strategy
    │   ├── PaymentStrategy.js        abstract: processPayment(amount)
    │   ├── CashPaymentStrategy.js    change calculation
    │   ├── CardPaymentStrategy.js    terminal authorization + auth code
    │   └── OnlinePaymentStrategy.js  gateway charge + transaction ref
    ├── observers/                    PATTERN 2 — Observer
    │   ├── ZooObserver.js            abstract: onEvent(event, ticket, turnstile)
    │   ├── DailyReportObserver.js    entries, rejections, revenue, by-tariff breakdown
    │   ├── AnalyticsObserver.js      validated/rejected counts, by-channel, by-tariff
    │   └── SecurityLogObserver.js    fires only on 'rejected' events
    ├── commands/                     PATTERN 3 — Command
    │   ├── Command.js                abstract: execute() / undo()
    │   ├── SellTicketCommand.js      undo = removeTicket + refund
    │   ├── RefundTicketCommand.js    undo = restore previous status
    │   ├── SponsorshipCommand.js     undo = removeLastContribution
    │   └── CashRegister.js           execute, undoLast, getAuditLog, totalRevenue
    ├── processing/                   PATTERN 4 — Template Method
    │   ├── TicketProcessing.js       abstract + invariant steps; process() is the template
    │   ├── OnsiteTicketProcessing.js verify=presence check, deliver=printed receipt
    │   └── OnlineTicketProcessing.js verify=email check, deliver=email confirmation
    └── facade/                       PATTERN 5 — Facade
        └── ZooCashDeskFacade.js      unified API over all subsystems
```

## Scenarios Demonstrated in main.js

| # | Scenario | Pattern shown |
|---|---|---|
| 0 | Zoo setup: pavilions reject wrong species and over-capacity animals; zookeepers reject unauthorized species | Domain models |
| 1 | Three payment strategies called directly — same interface, three algorithms | Strategy |
| 2 | On-site and online pipelines — same skeleton, different verify/deliver steps; Tommy (no email) rejected | Template Method + Strategy |
| 3 | CashRegister: sell tickets, sponsor an animal/pavilion/zoo, undo sponsorship, refund, undo refund | Command |
| 4 | Turnstile validates two tickets; re-entry and refunded ticket rejected; Security observer fires | Observer |
| 5 | All operations through ZooCashDeskFacade — one entry point for buy, validate, refund, undo, sponsor | Facade |
| 6 | Reports: DailyReport, Analytics summary, Security alerts, Facade audit log | Observer data |
| 7 | Final summary across all patterns | — |

## How to Run

```bash
cd workshop
npx serve .
# open http://localhost:3000
```
