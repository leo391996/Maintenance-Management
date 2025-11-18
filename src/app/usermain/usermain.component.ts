import { Component, ViewChild ,OnInit, AfterViewInit} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs'; 
import { DatePipe } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DashboardComponent } from '../dashboard/dashboard.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MaintenanceService } from '../maintenance.service';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';
import { UserComponent } from '../user/user.component';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
@Component({
  selector: 'app-usermain',
  imports: [
        CommonModule, 
        ReactiveFormsModule, 
        MatInputModule, 
        MatFormFieldModule,
        MatButtonModule, 
        MatSelectModule, 
        MatCardModule, 
        MatDatepickerModule,
        MatNativeDateModule,
        MatRadioModule, 
        MatTabsModule,
        MatTableModule,
        MatIconModule,
        MatDialogModule,
        MatToolbarModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatOptionModule,
        MatTabsModule,
        MatButtonModule,
        MatRadioModule,
        MatDatepickerModule,
        MatNativeDateModule,
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        MatPaginator,
        MatSort
  ],
  templateUrl: './usermain.component.html',
  styleUrl: './usermain.component.css'
})
export class UsermainComponent implements OnInit, AfterViewInit {
  defaultDepartment:any;
  departmentdata:any;
  departments:any;
  defaultDesignation:any;
  designationdata:any;
  designations:any;
  displayedColumns: string[] = [
    'employeeid', 'fullname', 'email', 'phone', 
    'department', 'designation', 'password' ,'actions'];
  userdata = new MatTableDataSource<any>([]);
  editingRow: string | null = null; 
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  constructor(private equipmentService: MaintenanceService, private dialog: MatDialog) {}
  ngOnInit() {
    this.getemakeData();
    this.getdepartmentData();
    this.getdesignationData();
  }
  getdepartmentData(): void {
    this.equipmentService.getdepartment().subscribe(
      (data) => {
        this.departmentdata = data;
        this.departments = this.departmentdata.map((dept: any) => ({
          value: dept.department,
          viewValue: dept.department
        }));
  
        // Optional: Set default department if needed
        if (this.departments.length > 0) {
          this.defaultDepartment = this.departments[0].value;
        }
      },
      (error) => {
      }
    );
  }
  getdesignationData(): void {
    this.equipmentService.getdesignation().subscribe(
      (data) => {
        this.designationdata = data;
        this.designations = this.designationdata.map((dept: any) => ({
          value: dept.designation,
          viewValue: dept.designation
        }));
  
        // Optional: Set default department if needed
        if (this.designations.length > 0) {
          this.defaultDesignation = this.designations[0].value;
        }
      },
      (error) => {
      }
    );
  }
  ngAfterViewInit() {
    this.userdata.paginator = this.paginator;
    this.userdata.sort = this.sort;
  }
  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.userdata.filter = filterValue.trim().toLowerCase();
  }
  openDialog() {
    const dialogRef = this.dialog.open(UserComponent, {
    width: '100vw',  
    height: '100vh',
    maxHeight: '100vh',
    panelClass: 'full-screen-dialog', 
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.getemakeData(); 
      }
    });
  }

  getemakeData(): void {
    this.equipmentService.getuser().subscribe(
      (data) => {
        this.userdata.data = data;
      },
      (error) => {
      }
    );
  }
  editUser(user: any) {
    this.editingRow = user._id;
  }
  saveUser(user: any) {

    this.equipmentService.updateUser(user._id, user).subscribe(
      (response) => {
        this.userdata.data = [...this.userdata.data];
        this.editingRow = null;
      },
      (error) => {

      }
    );
  }
  deleteUser(id: string) {
    this.equipmentService.deleteUser(id).subscribe(
      (response) => {
        this.userdata.data = this.userdata.data.filter(user => user._id !== id);
      },
      (error) => {

      }
    );
  }
}