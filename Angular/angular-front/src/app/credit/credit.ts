import { AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { catchError, map, Observable, of } from 'rxjs';
import { LoadingService } from '../services/loading';

interface CreditRecord {
  id: number;
  customerId: number;
  amount: number;
  interestRate: number;
  durationMonths: number;
  createdAt: string;
  status: string;
  customer?: {
    id: number;
    name: string;
    email: string;
  };
}

type CreditPageState =
  | { status: 'loaded'; credits: CreditRecord[] }
  | { status: 'error'; message: string };

@Component({
  imports: [AsyncPipe, CurrencyPipe, DatePipe, DecimalPipe],
  selector: 'app-credit',
  styleUrl: './credit.css',
  templateUrl: './credit.html',
})
export class Credit {
  private readonly http = inject(HttpClient);
  readonly loadingService = inject(LoadingService);

  readonly creditState$: Observable<CreditPageState> = this.http
    .get<CreditRecord[]>('http://localhost:9999/credits')
    .pipe(
      map((credits): CreditPageState => ({ status: 'loaded', credits })),
      catchError((error): Observable<CreditPageState> =>
        of({
          status: 'error',
          message: error.error?.message ?? error.message ?? 'Could not load credits.',
        }),
      ),
    );
}
