import { TicketProcessing } from './TicketProcessing.js';

export class OnlineTicketProcessing extends TicketProcessing {
  constructor() { super('OnlineProcessing', 'online'); }

  _verifyEligibility(visitor) {
    const ok = typeof visitor.email === 'string' && visitor.email.includes('@');
    console.log(`  [OnlineProcessing] Email check for ${visitor.name} (${visitor.email ?? 'none'}): ${ok ? 'OK' : 'FAIL'}.`);
    return ok;
  }

  _deliverTicket(ticket, visitor, paymentResult) {
    console.log(`  [OnlineProcessing] Confirmation email sent to ${visitor.email} — ref ${paymentResult.reference}, ticket ${ticket.id.slice(0, 8)}.`);
  }
}
