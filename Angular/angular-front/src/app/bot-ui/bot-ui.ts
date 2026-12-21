import {Component, inject} from '@angular/core';
import {HttpClient} from '@angular/common/http';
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
  query : any;
  http = inject(HttpClient)
  response$! : Observable<any>
  public loadingService=inject(LoadingService);
  askAgent(){
    this.response$=this.http.get('http://localhost:9999/chat?query='+this.query,{responseType:'text'})
  }
}
