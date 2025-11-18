import { ActivatedRouteSnapshot, CanActivateFn, GuardResult, MaybeAsync, RouterStateSnapshot } from '@angular/router';
import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { MaintenanceService } from './maintenance.service';
export class AuthGuard implements CanActivate {
  constructor(private authService: MaintenanceService, private router: Router) {}

  canActivate(): boolean {
    const isLoggedIn = localStorage.getItem('login') === 'true';

    if (isLoggedIn) {
      return true;
    } else {
      this.router.navigate(['/login']);
      return false;
    }
  }
}
