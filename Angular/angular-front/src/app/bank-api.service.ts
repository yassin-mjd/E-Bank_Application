import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

export interface Customer {
  id: number;
  name: string;
  email: string;
  credit: boolean;
}

export interface Account {
  id: string;
  balance: number;
  createdat: string;
  type: string;
  customerId: number;
  customer?: Customer;
}

export type CreditStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export interface CreditRecord {
  id: number;
  customerId: number;
  amount: number;
  interestRate: number;
  durationMonths: number;
  createdAt: string;
  status: CreditStatus;
  customer?: Customer;
}

@Injectable({ providedIn: 'root' })
export class BankApiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:9999';

  getCustomers(): Observable<Customer[]> {
    return this.http.get<Customer[]>(`${this.baseUrl}/customers`);
  }

  createCustomer(details: Pick<Customer, 'name' | 'email'>): Observable<Customer> {
    // CustomerRestController binds a model attribute, so send form fields rather than JSON.
    const body = new HttpParams().set('name', details.name).set('email', details.email);
    return this.http.post<Customer>(`${this.baseUrl}/customers`, body, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  }

  updateCustomerCredit(id: number, credit: boolean): Observable<Customer> {
    return this.http.patch<Customer>(`${this.baseUrl}/customers/${id}/credit`, null, {
      params: { credit },
    });
  }

  getAccounts(): Observable<Account[]> {
    return this.http.get<Account[]>(`${this.baseUrl}/accounts`);
  }

  createAccount(account: Pick<Account, 'balance' | 'type' | 'customerId'>): Observable<Account> {
    return this.http.post<Account>(`${this.baseUrl}/accounts`, account);
  }

  getCredits(): Observable<CreditRecord[]> {
    return this.http.get<CreditRecord[]>(`${this.baseUrl}/credits`);
  }

  createCredit(credit: Pick<CreditRecord, 'customerId' | 'amount' | 'interestRate' | 'durationMonths'>): Observable<CreditRecord> {
    return this.http.post<CreditRecord>(`${this.baseUrl}/credits`, credit);
  }

  updateCredit(credit: CreditRecord): Observable<CreditRecord> {
    return this.http.put<CreditRecord>(`${this.baseUrl}/credits/${credit.id}`, credit);
  }

  deleteCredit(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/credits/${id}`);
  }
}

export function apiErrorMessage(error: unknown, fallback: string): string {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = Number((error as { status: unknown }).status);
    if (status === 0) return 'The banking API could not be reached. Check that the gateway is running.';
    if (status === 401) return 'Your session is not authorized. Sign in again and retry.';
    if (status === 403) return 'Your account does not have permission to perform this action.';
    if (status === 404) return 'The requested record was not found.';
    if (status === 409) return 'This record conflicts with data that already exists.';
  }
  return fallback;
}
