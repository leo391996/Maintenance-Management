// import { bootstrapApplication } from '@angular/platform-browser';
// import { appConfig } from './app/app.config';
// import { AppComponent } from './app/app.component';

// bootstrapApplication(AppComponent, appConfig)
//   .catch((err) => console.error(err));










import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { importProvidersFrom } from '@angular/core';
import { RouterModule } from '@angular/router'; // Import RouterModule here
import { routes } from './app/app.routes'; // Import routes
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient } from '@angular/common/http';
bootstrapApplication(AppComponent, {
  providers: [
    provideAnimations(), // ✅ Fix animation issues
    provideHttpClient(),
    importProvidersFrom(RouterModule.forRoot(routes))  // Initialize RouterModule with routes
  ],
})
  .catch((err) => console.error(err));
