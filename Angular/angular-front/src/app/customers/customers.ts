import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BankApiService, Customer, apiErrorMessage } from '../bank-api.service';

@Component({
  selector: 'app-customers',
  imports: [FormsModule],
  templateUrl: './customers.html',
  styleUrl: './customers.css',
})
export class Customers {
  private readonly api = inject(BankApiService);
  readonly customers = signal<Customer[]>([]);
  readonly query = signal('');
  readonly creditFilter = signal('ALL');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly updatingId = signal<number | null>(null);
  readonly error = signal('');
  readonly notice = signal('');
  readonly dialogOpen = signal(false);
  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.customers().filter((customer) => {
      const matchesQuery = !query || `${customer.name} ${customer.email} ${customer.id}`.toLowerCase().includes(query);
      const matchesCredit = this.creditFilter() === 'ALL' || (this.creditFilter() === 'YES' ? customer.credit : !customer.credit);
      return matchesQuery && matchesCredit;
    });
  });
  readonly creditEnabledCount = computed(() => this.customers().filter((customer) => customer.credit).length);
  readonly creditTarget = signal<Customer | null>(null);
  draft = { name: '', email: '' };

  constructor() { this.load(); }

  isCredit(customer: Customer) { return customer.credit; }

  load() {
    this.loading.set(true);
    this.error.set('');
    this.api.getCustomers().subscribe({
      next: (customers) => { this.customers.set(customers); this.loading.set(false); },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'We could not load clients.')); this.loading.set(false); },
    });
  }

  openCreate() { this.draft = { name: '', email: '' }; this.error.set(''); this.dialogOpen.set(true); }
  closeCreate() { if (!this.saving()) this.dialogOpen.set(false); }

  saveCustomer() {
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    this.api.createCustomer({ name: this.draft.name.trim(), email: this.draft.email.trim() }).subscribe({
      next: (customer) => {
        this.customers.update((items) => [customer, ...items]);
        this.dialogOpen.set(false);
        this.notice.set(`${customer.name} was added to clients.`);
        this.saving.set(false);
      },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'The client could not be added. Check the details and try again.')); this.saving.set(false); },
    });
  }

  askToggleCredit(customer: Customer) { this.creditTarget.set(customer); this.error.set(''); }

  cancelCreditChange() { if (this.updatingId() === null) this.creditTarget.set(null); }

  confirmCreditChange() {
    const customer = this.creditTarget();
    if (!customer || this.updatingId() !== null) return;
    this.updatingId.set(customer.id);
    this.error.set('');
    this.notice.set('');
    this.api.updateCustomerCredit(customer.id, !customer.credit).subscribe({
      next: (updated) => {
        this.customers.update((items) => items.map((item) => item.id === updated.id ? updated : item));
        this.notice.set(`Credit flag ${updated.credit ? 'enabled' : 'disabled'} for ${updated.name}.`);
        this.creditTarget.set(null);
        this.updatingId.set(null);
      },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'The client credit flag could not be updated.')); this.updatingId.set(null); this.creditTarget.set(null); },
    });
  }
}
