import {Component, inject} from '@angular/core';
import {HttpClient, HttpParams} from '@angular/common/http';
import {Observable} from 'rxjs';
import {FormsModule} from '@angular/forms';
import {MarkdownComponent} from 'ngx-markdown';
import {AsyncPipe} from '@angular/common';
import {LoadingService} from '../services/loading';

@Component({
  imports: [
    FormsModule,
    MarkdownComponent,
    AsyncPipe
  ],
  selector: 'app-bot-ui',
  styleUrl: './bot-ui.css',
  templateUrl: './bot-ui.html',
})
export class BotUi {
  query = '';
  private readonly http = inject(HttpClient);
  response$?: Observable<string>;
  readonly loadingService = inject(LoadingService);

  askAgent() {
    const query = this.query.trim();
    if (!query) return;

    this.response$ = this.http.get('http://localhost:9999/chat', {
      params: new HttpParams().set('query', query),
      responseType: 'text',
    });
  }
}
