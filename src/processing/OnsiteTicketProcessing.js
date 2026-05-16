import { TicketProcessing } from './TicketProcessing.js';

export class OnsiteTicketProcessing extends TicketProcessing {
  constructor() { super('OnsiteProcessing', 'onsite'); }

  _verifyEligibility(visitor) {
    const ok = !!visitor.name;
    console.log(`  [OnsiteProcessing] Physical presence verified for ${visitor.name}: ${ok ? 'OK' : 'FAIL'}.`);
    return ok;
  }

  _deliverTicket(ticket, visitor, paymentResult) {
    const detail = paymentResult.change !== undefined
      ? `change $${paymentResult.change}`
      : `auth ${paymentResult.authCode}`;
    console.log(`  [OnsiteProcessing] Receipt printed for ${visitor.name} (${detail}).`);
  }
}
