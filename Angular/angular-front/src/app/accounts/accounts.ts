import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Account, BankApiService, Customer, apiErrorMessage } from '../bank-api.service';

@Component({
  imports: [FormsModule, DatePipe, DecimalPipe],
  selector: 'app-accounts',
  styleUrl: './accounts.css',
  templateUrl: './accounts.html',
})
class Accounts {
  private readonly api = inject(BankApiService);
  readonly accounts = signal<Account[]>([]);
  readonly customers = signal<Customer[]>([]);
  readonly query = signal('');
  readonly typeFilter = signal('ALL');
  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly dialogOpen = signal(false);
  readonly error = signal('');
  readonly notice = signal('');
  readonly filtered = computed(() => {
    const query = this.query().trim().toLowerCase();
    return this.accounts().filter((account) => {
      const customer = this.customers().find((item) => item.id === account.customerId);
      return (this.typeFilter() === 'ALL' || account.type === this.typeFilter())
        && (!query || `${account.id} ${account.type} ${account.customerId} ${customer?.name ?? ''} ${customer?.email ?? ''}`.toLowerCase().includes(query));
    });
  });
  readonly totalBalance = computed(() => this.accounts().reduce((sum, account) => sum + account.balance, 0));
  readonly accountCustomerCount = computed(() => new Set(this.accounts().map((account) => account.customerId)).size);
  draft = { customerId: '', balance: '0', type: 'CURRENT-ACCOUNT' };

  constructor() { this.load(); }

  customerFor(id: number) { return this.customers().find((customer) => customer.id === id); }

  load() {
    this.loading.set(true); this.error.set('');
    forkJoin({ accounts: this.api.getAccounts(), customers: this.api.getCustomers() }).subscribe({
      next: (data) => { this.accounts.set(data.accounts); this.customers.set(data.customers); this.loading.set(false); },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'We could not load account records.')); this.loading.set(false); },
    });
  }

  openCreate() { this.draft = { customerId: '', balance: '0', type: 'CURRENT-ACCOUNT' }; this.error.set(''); this.dialogOpen.set(true); }
  closeCreate() { if (!this.saving()) this.dialogOpen.set(false); }

  saveAccount() {
    const balance = Number(this.draft.balance);
    const customerId = Number(this.draft.customerId);
    if (this.saving() || !customerId || !Number.isFinite(balance) || balance < 0) return;
    this.saving.set(true); this.error.set('');
    this.api.createAccount({ customerId, balance, type: this.draft.type }).subscribe({
      next: (account) => {
        this.accounts.update((items) => [account, ...items]);
        this.dialogOpen.set(false); this.saving.set(false);
        this.notice.set(`Account ${account.id} was created.`);
      },
      error: (cause: unknown) => { this.error.set(apiErrorMessage(cause, 'The account could not be created. Check that the customer exists.')); this.saving.set(false); },
    });
  }
}

export default Accounts
