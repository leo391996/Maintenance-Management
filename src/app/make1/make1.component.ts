import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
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
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { DashboardComponent } from '../dashboard/dashboard.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MaintenanceService } from '../maintenance.service';
import Swal from 'sweetalert2';
import { FormsModule } from '@angular/forms';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';

@Component({
  selector: 'app-make1',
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
      MatPaginatorModule
    ],
  providers: [DatePipe,MaintenanceService],
  templateUrl: './make1.component.html',
  styleUrl: './make1.component.css'
})
export class Make1Component implements OnInit, AfterViewInit {
  makeForm!: FormGroup;
  departmentForm!: FormGroup;
  designationForm!: FormGroup;
  supplierForm!: FormGroup;
  groupForm!: FormGroup;

  makedata: any[] = [];
  departmentdata: any[] = [];
  designationdata: any[] = [];
  supplierdata: any[] = [];
  groupdata: any[] = [];

  // MatTable Data Sources
  makeDataSource = new MatTableDataSource<any>();
  departmentDataSource = new MatTableDataSource<any>();
  designationDataSource = new MatTableDataSource<any>();
  supplierDataSource = new MatTableDataSource<any>();
  groupDataSource = new MatTableDataSource<any>();


  displayedColumns: string[] = ['makename', 'actions'];
  displayedColumns1: string[] = ['supplierid', 'supplier', 'contactnumber', 'mailid', 'actions'];
  displayedColumns2: string[] = ['makename', 'location', 'actions'];
  displayedColumns3: string[] = ['group', 'actions'];
  displayedColumns4: string[] = ['designation', 'actions'];
 
 
  @ViewChild('makePaginator') makePaginator!: MatPaginator;
  @ViewChild('departmentPaginator') departmentPaginator!: MatPaginator;
  @ViewChild('designationPaginator') designationPaginator!: MatPaginator;
  @ViewChild('supplierPaginator') supplierPaginator!: MatPaginator;
  @ViewChild('groupPaginator') groupPaginator!: MatPaginator;
  

  ngAfterViewInit(): void {
    // Ensure Paginators are properly set
    this.makeDataSource.paginator = this.makePaginator;
    this.departmentDataSource.paginator = this.departmentPaginator;
    this.designationDataSource.paginator = this.designationPaginator;
    this.supplierDataSource.paginator = this.supplierPaginator;
    this.groupDataSource.paginator = this.groupPaginator;
  }
  

  constructor(private fb: FormBuilder, private datePipe: DatePipe,private equipmentService: MaintenanceService) {
    this.makeForm = this.fb.group({
      makename: ['', Validators.required],
      location:['', Validators.required],
    });

    this.departmentForm = this.fb.group({
      department: ['', Validators.required],
    });
    this.designationForm = this.fb.group({
      designation: ['', Validators.required],
    });

    this.groupForm = this.fb.group({
      group: ['', Validators.required],
    });

    this.supplierForm = this.fb.group({
      supplierid: ['', Validators.required],
      supplier: ['', Validators.required],
      contactnumber: [
        '', 
        [Validators.required, Validators.pattern('^[0-9]{10}$')] // Ensures exactly 10 digits
      ],
      address: ['', Validators.required],
      mailid: [
        '', 
        [Validators.required, Validators.email, Validators.pattern('^[a-zA-Z0-9._%+-]+@gmail\\.com$')] // Ensures it's a Gmail address
      ]
    });
    
  }

  ngOnInit(): void {
    this.getemakeData();
    this.getdepartmentData();
    this.getsupplierData();
    this.getgroupData();
    this.getdesignationData();
  }

  makepost() {
    if (this.makeForm.valid) {
      const formValue = { ...this.makeForm.value };
  
      this.equipmentService.postmake(formValue).subscribe({
        next: (response) => {
          if (response.message === 'Success') {
            this.getemakeData();
            Swal.fire({
              title: 'Success!',
              text: 'The Make data was submitted successfully.',
              icon: 'success',
              confirmButtonText: 'Okay',
              background: '#d4edda', // Light green background for success
              iconColor: '#155724', // Dark green icon
              confirmButtonColor: '#28a745', // Green confirm button
            });
          } else {
            Swal.fire({
              title: 'Error!',
              text: 'There was an issue with submitting the equipment data.',
              icon: 'error',
              confirmButtonText: 'Retry',
              background: '#f8d7da', // Light red background for error
              iconColor: '#721c24', // Dark red icon
              confirmButtonColor: '#dc3545', // Red confirm button
            });
          }

        },
        error: (error) => {

        },
      });
  
    } else {

    }
  }
  departmentpost() {
    if (this.departmentForm.valid) {
      const formValue = { ...this.departmentForm.value };
  
      this.equipmentService.postdepartment(formValue).subscribe({
        next: (response) => {
          if (response.message === 'Success') {
            this.getdepartmentData();
            Swal.fire({
              title: 'Success!',
              text: 'The Department data was submitted successfully.',
              icon: 'success',
              confirmButtonText: 'Okay',
              background: '#d4edda', // Light green background for success
              iconColor: '#155724', // Dark green icon
              confirmButtonColor: '#28a745', // Green confirm button
            });
          } else {
            Swal.fire({
              title: 'Error!',
              text: 'There was an issue with submitting the equipment data.',
              icon: 'error',
              confirmButtonText: 'Retry',
              background: '#f8d7da', // Light red background for error
              iconColor: '#721c24', // Dark red icon
              confirmButtonColor: '#dc3545', // Red confirm button
            });
          }
        },
        error: (error) => {

        },
      });
  
    } else {

    }
  }
  designationpost() {
    if (this.designationForm.valid) {
      const formValue = { ...this.designationForm.value };
  
      this.equipmentService.postdesignation(formValue).subscribe({
        next: (response) => {
   


          if (response.message === 'Success') {
            this.getdepartmentData();
            Swal.fire({
              title: 'Success!',
              text: 'The Designation data was submitted successfully.',
              icon: 'success',
              confirmButtonText: 'Okay',
              background: '#d4edda', // Light green background for success
              iconColor: '#155724', // Dark green icon
              confirmButtonColor: '#28a745', // Green confirm button
            });
          } else {
            Swal.fire({
              title: 'Error!',
              text: 'There was an issue with submitting the equipment data.',
              icon: 'error',
              confirmButtonText: 'Retry',
              background: '#f8d7da', // Light red background for error
              iconColor: '#721c24', // Dark red icon
              confirmButtonColor: '#dc3545', // Red confirm button
            });
          }

        },
        error: (error) => {

        },
      });
  
    } else {

    }
  }
  supplierpost() {
    if (this.supplierForm.valid) {
      const formValue = { ...this.supplierForm.value };
  
      this.equipmentService.postsupplier(formValue).subscribe({
        next: (response) => {
          if (response.message === 'Success') {
            this.getsupplierData();
            Swal.fire({
              title: 'Success!',
              text: 'The supplier data was submitted successfully.',
              icon: 'success',
              confirmButtonText: 'Okay',
              background: '#d4edda', // Light green background for success
              iconColor: '#155724', // Dark green icon
              confirmButtonColor: '#28a745', // Green confirm button
            });
          } else {
            Swal.fire({
              title: 'Error!',
              text: 'There was an issue with submitting the equipment data.',
              icon: 'error',
              confirmButtonText: 'Retry',
              background: '#f8d7da', // Light red background for error
              iconColor: '#721c24', // Dark red icon
              confirmButtonColor: '#dc3545', // Red confirm button
            });
          }
        },
        error: (error) => {
  
        },
      });
  
    } else {

    }
  }
  grouppost() {
    if (this.groupForm.valid) {
      const formValue = { ...this.groupForm.value };
  
      this.equipmentService.postgroup(formValue).subscribe({
        next: (response) => {
          if (response.message === 'Success') {
            this.getgroupData();
            Swal.fire({
              title: 'Success!',
              text: 'The group data was submitted successfully.',
              icon: 'success',
              confirmButtonText: 'Okay',
              background: '#d4edda', // Light green background for success
              iconColor: '#155724', // Dark green icon
              confirmButtonColor: '#28a745', // Green confirm button
            });
          } else {
            Swal.fire({
              title: 'Error!',
              text: 'There was an issue with submitting the equipment data.',
              icon: 'error',
              confirmButtonText: 'Retry',
              background: '#f8d7da', // Light red background for error
              iconColor: '#721c24', // Dark red icon
              confirmButtonColor: '#dc3545', // Red confirm button
            });
          }
        },
        error: (error) => {
        },
      });
    } else {
    }
  }
  getemakeData(): void {
    this.equipmentService.getmake().subscribe(
      (data) => {
        this.makedata = data;
        this.makeDataSource.data = this.makedata;
        this.makeDataSource.paginator = this.makePaginator;
      },
      (error) => {

      }
    );
  }

  getdepartmentData(): void {
    this.equipmentService.getdepartment().subscribe(
      (data) => {
        this.departmentdata = data;
        this.departmentDataSource.data = this.departmentdata;
        this.departmentDataSource.paginator = this.departmentPaginator;
      },
      (error) => {

      }
    );
  }

  getdesignationData(): void {
    this.equipmentService.getdesignation().subscribe(
      (data) => {
        this.designationdata = data;
        this.designationDataSource.data = this.designationdata;
        this.designationDataSource.paginator = this.designationPaginator;
      },
      (error) => {

      }
    );
  }

  getsupplierData(): void {
    this.equipmentService.getsupplier().subscribe(
      (data) => {
        this.supplierdata = data;
        this.supplierDataSource.data = this.supplierdata;
        this.supplierDataSource.paginator = this.supplierPaginator;
      },
      (error) => {

      }
    );
  }

  getgroupData(): void {
    this.equipmentService.getgroup().subscribe(
      (data) => {
        this.groupdata = data;
        this.groupDataSource.data = this.groupdata;
        this.groupDataSource.paginator = this.groupPaginator;
      },
      (error) => {

      }
    );
  }

   // Update method
   updatemake(make: any): void {
    const equipmentId = make._id?.$oid || make._id; // Ensure correct ID format
  
    // Validate if name is empty
    if (!make.makename.trim()) {
      alert('Equipment name cannot be empty!');
      return;
    }
  
    const updatedData = {
      makename: make.makename,
      location:make.location
    };
  
    this.equipmentService.updatemake(equipmentId, updatedData).subscribe(
      (response) => {

        alert('Equipment updated successfully!');
        this.getemakeData(); // Refresh table after update
      },
      (error) => {

        alert('Failed to update equipment.');
      }
    );
  }
  updatedepartment(department: any): void {
    const equipmentId = department._id?.$oid || department._id; // Ensure correct ID format
    if (!department.department.trim()) {
      alert('Equipment name cannot be empty!');
      return;
    }
    const updatedData = {
      department: department.department
    };
    this.equipmentService.updatedepartment(equipmentId, updatedData).subscribe(
      (response) => {

        alert('Equipment updated successfully!');
        this.getdepartmentData(); // Refresh table after update
      },
      (error) => {

        alert('Failed to update equipment.');
      }
    );
  }
  updatedesignation(designation: any): void {
    const equipmentId = designation._id?.$oid || designation._id; // Ensure correct ID format
  
    // Validate if name is empty
    if (!designation.designation.trim()) {
      alert('Equipment name cannot be empty!');
      return;
    }
  
    const updatedData = {
      designation: designation.designation
    };
  
    this.equipmentService.updatedesignation(equipmentId, updatedData).subscribe(
      (response) => {

        alert('Equipment updated successfully!');
        this.getdepartmentData(); // Refresh table after update
      },
      (error) => {

        alert('Failed to update equipment.');
      }
    );
  }
  updatesupplier(supplier: any): void {
    const equipmentId = supplier._id?.$oid || supplier._id; // Ensure correct ID format
  
    // Validate if name is empty
    if (!supplier.supplier.trim()) {
      alert('Equipment name cannot be empty!');
      return;
    }
  
    const updatedData = {
      supplierid:supplier.supplierid,
      supplier: supplier.supplier,
      contactnumber:supplier.contactnumber,
      address:supplier.address,
      mailid:supplier.mailid

    };
  
    this.equipmentService.updatesupplier(equipmentId, updatedData).subscribe(
      (response) => {

        alert('Equipment updated successfully!');
        this.getdepartmentData(); // Refresh table after update
      },
      (error) => {

        alert('Failed to update equipment.');
      }
    );
  }
  updategroup(group: any): void {
    const equipmentId = group._id?.$oid || group._id; // Ensure correct ID format
  
    // Validate if name is empty
    if (!group.group.trim()) {
      alert('Equipment name cannot be empty!');
      return;
    }
    const updatedData = {
      group:group.group,


    };
    this.equipmentService.updategroup(equipmentId, updatedData).subscribe(
      (response) => {

        alert('Equipment updated successfully!');
        this.getgroupData(); // Refresh table after update
      },
      (error) => {

        alert('Failed to update equipment.');
      }
    );
  }
  
  deletemake(equipment: any): void {

    const id = equipment?._id?.$oid || equipment?._id; // Extract ID correctly

  
    if (!id) {
      alert('Invalid equipment ID!');
      return;
    }
  
    if (confirm('Are you sure you want to delete this equipment?')) {
      this.equipmentService.deleteEquipment(id).subscribe(
        (response) => {

          alert('Equipment deleted successfully!');
          this.getemakeData(); // Refresh the data
        },
        (error) => {

          alert('Failed to delete equipment.');
        }
      );
    }
  }

  deletedepartment(equipment: any): void {

    const id = equipment?._id?.$oid || equipment?._id; // Extract ID correctly

  
    if (!id) {
      alert('Invalid equipment ID!');
      return;
    }
  
    if (confirm('Are you sure you want to delete this equipment?')) {
      this.equipmentService.deletedepartment(id).subscribe(
        (response) => {

          alert('Equipment deleted successfully!');
          this.getdepartmentData(); // Refresh the data
        },
        (error) => {
;
          alert('Failed to delete equipment.');
        }
      );
    }
  }
  deletedesignation(equipment: any): void {

    const id = equipment?._id?.$oid || equipment?._id; // Extract ID correctly

  
    if (!id) {
      alert('Invalid equipment ID!');
      return;
    }
  
    if (confirm('Are you sure you want to delete this equipment?')) {
      this.equipmentService.deletedesignation(id).subscribe(
        (response) => {

          alert('Equipment deleted successfully!');
          this.getdesignationData(); // Refresh the data
        },
        (error) => {

          alert('Failed to delete equipment.');
        }
      );
    }
  }

  deletesupplier(equipment: any): void {

    const id = equipment?._id?.$oid || equipment?._id; // Extract ID correctly

  
    if (!id) {
      alert('Invalid equipment ID!');
      return;
    }
  
    if (confirm('Are you sure you want to delete this equipment?')) {
      this.equipmentService.deletesupplier(id).subscribe(
        (response) => {

          alert('Equipment deleted successfully!');
          this.getsupplierData(); // Refresh the data
        },
        (error) => {

          alert('Failed to delete equipment.');
        }
      );
    }
  }

  deletegroup(equipment: any): void {

    const id = equipment?._id?.$oid || equipment?._id; // Extract ID correctly

  
    if (!id) {
      alert('Invalid equipment ID!');
      return;
    }
  
    if (confirm('Are you sure you want to delete this equipment?')) {
      this.equipmentService.deletegroup(id).subscribe(
        (response) => {

          alert('Equipment deleted successfully!');
          this.getgroupData(); // Refresh the data
        },
        (error) => {

          alert('Failed to delete equipment.');
        }
      );
    }
  }
}