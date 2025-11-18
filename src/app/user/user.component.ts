import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common'; // ✅ Use CommonModule instead of BrowserModule
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MaintenanceService } from '../maintenance.service';
import { MatDialogRef } from '@angular/material/dialog';
import { MatDialogModule } from '@angular/material/dialog'; 
import { BehaviorSubject, Observable } from 'rxjs';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

interface Task {
  _id: string;
  title: string;
}
@Component({
  selector: 'app-user',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDialogModule 
  ],
  templateUrl: './user.component.html',
  styleUrls: ['./user.component.css'],
})
export class UserComponent {
  @Output() formSubmitted = new EventEmitter<void>();
  public tasksData: Task[] = [];
  public user = {
    employeeid: '',
    fullname: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    designation: '',
    department: '',
    agree: false,
  };
  hidePassword = true;
  departmentdata:any;
  designationdata:any;
 constructor(
  private equipmentService: MaintenanceService,
  private dialogRef: MatDialogRef<UserComponent>,
  private dialog: MatDialog,
  private snackBar: MatSnackBar){}
  ngOnInit(){
    this.getdepartmentData();
    this.getdesignationData();
  }
  getdepartmentData(): void {
    this.equipmentService.getdepartment().subscribe(
      (data) => {
        this.departmentdata = data;


        // Populate user.department dropdown options
        this.departmentdata = this.departmentdata.map((dept: any) => ({ 
          value: dept.department, 
          viewValue: dept.department 
        }));


      },
      (error) => {
      }
    );
  }
  getdesignationData(): void {
    this.equipmentService.getdesignation().subscribe(
      (data) => {
        this.designationdata = data;


        // Populate user.department dropdown options
        this.designationdata = this.designationdata.map((desi: any) => ({ 
          value: desi.designation, 
          viewValue: desi.designation 
        }));

      },
      (error) => {

      }
    );
  }
  onSubmit(registerForm: any) {
    if (registerForm.invalid) {
      this.showSnackBar('Please fill all required fields correctly.', 'error');
      return;
    }
  
    if (this.user.password !== this.user.confirmPassword) {
      this.showSnackBar('Passwords do not match!', 'error');
      return;
    }
  
    const formValue = { ...this.user };
  
    this.equipmentService.postuser(formValue).subscribe(
      (response) => {
        this.showSnackBar('Registration Successful! 🎉', 'success');
        this.dialogRef.close(true); // Close dialog with success result
      },
      (error) => {

        this.showSnackBar('Error while registering. Please try again.', 'error');
      }
    );
  }
  showSnackBar(message: string, type: 'success' | 'error') {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? 'snackbar-success' : 'snackbar-error',
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }

  closeDialog() {
    this.dialogRef.close();
  }
}