import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { BankApiService, CreditRecord, CreditStatus, Customer, apiErrorMessage } from '../bank-api.service';

@Component({
  imports: [FormsModule, DatePipe, DecimalPipe],
  selector: 'app-credit',
  styleUrl: './credit.css',
  templateUrl: './credit.html',
})
export class Credit {
  private readonly api = inject(BankApiService);
  readonly credits = signal<CreditRecord[]>([]);
  readonly customers = signal<Customer[]>([]);
  readonly query = signal('');
  readonly statusFilter = signal('ALL');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly processingId = signal<number | null>(null);
  readonly error = signal('');
  readonly notice = signal('');
  readonly dialogOpen = signal(false);
  readonly decisionTarget = signal<CreditRecord | null>(null);
  readonly decisionStatus = signal<CreditStatus>('APPROVED');
  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.credits().filter((credit) => {
      const customer = credit.customer ?? this.customerFor(credit.customerId);
      return (this.statusFilter() === 'ALL' || credit.status === this.statusFilter())
        && (!query || `${credit.id} ${credit.customerId} ${credit.amount} ${customer?.name ?? ''} ${customer?.email ?? ''}`.toLowerCase().includes(query));
    });
  });
  readonly pendingCount = computed(() => this.credits().filter((credit) => credit.status === 'PENDING').length);
  readonly approvedAmount = computed(() => this.credits().filter((credit) => credit.status === 'APPROVED').reduce((sum, credit) => sum + credit.amount, 0));
  draft = { customerId: '', amount: '', interestRate: '', durationMonths: '' };

  constructor() { this.load(); }

  customerFor(id: number) { return this.customers().find((customer) => customer.id === id); }
  formattedStatus(status: CreditStatus) { return status.charAt(0) + status.slice(1).toLowerCase(); }

  load() {
    this.loading.set(true); this.error.set('');
    forkJoin({ credits: this.api.getCredits(), customers: this.api.getCustomers() }).subscribe({
      next: (data) => { this.credits.set(data.credits); this.customers.set(data.customers); this.loading.set(false); },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'We could not load credit applications.')); this.loading.set(false); },
    });
  }

  openCreate() { this.draft = { customerId: '', amount: '', interestRate: '', durationMonths: '' }; this.error.set(''); this.dialogOpen.set(true); }
  closeCreate() { if (!this.saving()) this.dialogOpen.set(false); }

  saveCredit() {
    const customerId = Number(this.draft.customerId);
    const amount = Number(this.draft.amount);
    const interestRate = Number(this.draft.interestRate);
    const durationMonths = Number(this.draft.durationMonths);
    if (this.saving() || !customerId || !Number.isFinite(amount) || amount <= 0 || !Number.isFinite(interestRate) || interestRate < 0 || !Number.isInteger(durationMonths) || durationMonths < 1) return;
    this.saving.set(true); this.error.set('');
    this.api.createCredit({ customerId, amount, interestRate, durationMonths }).subscribe({
      next: (credit) => {
        this.credits.update((items) => [credit, ...items]);
        this.dialogOpen.set(false); this.saving.set(false);
        this.notice.set(`Credit application #${credit.id} was submitted for review.`);
      },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'The credit application could not be created. Check that the client exists.')); this.saving.set(false); },
    });
  }

  askDecision(credit: CreditRecord, status: CreditStatus) {
    this.decisionTarget.set(credit); this.decisionStatus.set(status); this.error.set('');
  }

  cancelDecision() { if (this.processingId() === null) this.decisionTarget.set(null); }

  confirmDecision() {
    const credit = this.decisionTarget();
    if (!credit || this.processingId() !== null) return;
    this.processingId.set(credit.id); this.error.set('');
    this.api.updateCredit({ ...credit, status: this.decisionStatus() }).subscribe({
      next: (updated) => {
        this.credits.update((items) => items.map((item) => item.id === updated.id ? updated : item));
        this.notice.set(`Application #${updated.id} marked ${this.formattedStatus(updated.status).toLowerCase()}.`);
        this.decisionTarget.set(null); this.processingId.set(null);
      },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'The application status could not be updated.')); this.processingId.set(null); this.decisionTarget.set(null); },
    });
  }
}
