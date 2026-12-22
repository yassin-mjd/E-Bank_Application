import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { App } from './app/app';
import { keycloak } from './app/auth';

keycloak.init({ onLoad: 'login-required', pkceMethod: 'S256' })
  .then(() => bootstrapApplication(App, appConfig))
  .catch(err => console.error(err));
