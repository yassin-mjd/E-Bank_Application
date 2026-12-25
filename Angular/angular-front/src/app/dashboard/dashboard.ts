import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Account, BankApiService, CreditRecord, Customer, apiErrorMessage } from '../bank-api.service';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink, DecimalPipe, DatePipe],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly api = inject(BankApiService);
  readonly customers = signal<Customer[]>([]);
  readonly accounts = signal<Account[]>([]);
  readonly credits = signal<CreditRecord[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly totalBalance = computed(() => this.accounts().reduce((sum, account) => sum + account.balance, 0));
  readonly pendingCredits = computed(() => this.credits().filter((credit) => credit.status === 'PENDING').length);
  readonly approvedCredits = computed(() => this.credits().filter((credit) => credit.status === 'APPROVED').length);
  readonly creditRing = computed(() => {
    const total = Math.max(this.credits().length, 1);
    const pending = this.pendingCredits() / total * 100;
    const approved = this.approvedCredits() / total * 100;
    return `conic-gradient(#e7b64f 0 ${pending}%, #48a783 ${pending}% ${pending + approved}%, #d27e79 ${pending + approved}% 100%)`;
  });
  readonly recentCredits = computed(() => [...this.credits()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5));
  readonly accountTypes = computed(() => {
    const counts = new Map<string, number>();
    this.accounts().forEach((account) => counts.set(account.type, (counts.get(account.type) ?? 0) + 1));
    const total = Math.max(this.accounts().length, 1);
    return [...counts.entries()].map(([name, count]) => ({ name, count, width: (count / total) * 100 }));
  });

  constructor() { this.load(); }

  load() {
    this.loading.set(true);
    this.error.set('');
    forkJoin({ customers: this.api.getCustomers(), accounts: this.api.getAccounts(), credits: this.api.getCredits() }).subscribe({
      next: (data) => {
        this.customers.set(data.customers);
        this.accounts.set(data.accounts);
        this.credits.set(data.credits);
        this.loading.set(false);
      },
      error: (cause: unknown) => {
        this.error.set(apiErrorMessage(cause, 'We could not load the banking overview.'));
        this.loading.set(false);
      },
    });
  }
}
