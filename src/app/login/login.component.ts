import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, NgForm } from '@angular/forms';
import { MaintenanceService } from '../maintenance.service';
import { Router, RouterModule } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
@Component({
  selector: 'app-login',
  standalone: true, 
  imports: [
    ReactiveFormsModule,
    CommonModule,
    RouterModule
    ],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;

  constructor(private fb: FormBuilder,private equipmentService: MaintenanceService,
    private router: Router,private snackBar: MatSnackBar) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      const formData = {
        email: this.loginForm.value.email,
        password: this.loginForm.value.password,
      };
  
      try {
        const response = await this.equipmentService.loginform(formData);
  
        if (response?.message === 'Successfully logged in') {
          this.showSnackBar('✅ Login successful! Redirecting...', 'success');
          this.loginForm.reset();
          localStorage.setItem('login', 'true'); // Store login status
          this.router.navigate(['/app']);
        } else {
          localStorage.setItem('login', 'false');
          this.showSnackBar('❌ Login failed. Please try again.', 'error');
        }
      } catch (error) {
        localStorage.setItem('login', 'false');
        this.showSnackBar('⚠️ Internal server error. Please try again later.', 'error');
        this.router.navigate(['/login']);
      }
    } else {
      this.showSnackBar('⚠️ Please fill in valid details!', 'error');
    }
  }
  
  showSnackBar(message: string, type: 'success' | 'error') {
    this.snackBar.open(message, 'OK', {
      duration: 3000,
      panelClass: type === 'success' ? 'snackbar-success' : 'snackbar-error',
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }

}
