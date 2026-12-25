import { Component, computed, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { keycloak } from './auth';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  private readonly routePath = signal('/dashboard');
  readonly username = computed(() => keycloak.tokenParsed?.['preferred_username'] || 'Operator');
  readonly year = new Date().getFullYear();
  readonly todayLabel = new Intl.DateTimeFormat(undefined, { weekday: 'short', month: 'short', day: 'numeric' }).format(new Date());
  readonly currentSection = computed(() => ({
    '/dashboard': 'Overview', '/customers': 'Clients', '/accounts': 'Accounts', '/credits': 'Credit applications', '/bot': 'Assistant',
  }[this.routePath()] ?? 'Overview'));

  constructor(router: Router) {
    router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd)).subscribe((event) => {
      this.routePath.set(event.urlAfterRedirects.split('?')[0]);
    });
  }

  logout() { void keycloak.logout({ redirectUri: window.location.origin }); }
}
