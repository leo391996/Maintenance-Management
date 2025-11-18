import { ChangeDetectorRef, Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { CommonModule, DatePipe } from '@angular/common';
import { MaintenanceService } from '../maintenance.service';
import { MatDatepicker } from '@angular/material/datepicker';
import Swal from 'sweetalert2';
import { MAT_DATE_FORMATS, DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';

export const MY_DATE_FORMATS = {
  display: {
    dateInput: 'dd/MM/yyyy',
    monthYearLabel: 'MMM YYYY',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM YYYY',
  },
  parse: {
    dateInput: 'dd/MM/yyyy',
  },
};
@Component({
  selector: 'app-workorder',
  standalone: true,
  templateUrl: './workorder.component.html',
  styleUrl: './workorder.component.css',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  providers: [
    DatePipe,
    { provide: MAT_DATE_FORMATS, useValue: MY_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'en-IN' }, // Optional: Set locale to 'en-IN' for India
  ],
})
export class WorkorderComponent {

  fileError: string = '';
  selectedFile: File | null | any = null;
  fileName: string = '';
  workOrderForm: FormGroup;
  departmentdata:any;
  departments:any;
  userdata:any;
  equipmentdata:any;
  workorderdata:any;
  formattedDate: string | null = null;
  assignedBy:any;
  userDepartment:any;

  constructor(private fb: FormBuilder,private equipmentService: MaintenanceService,
    private datePipe: DatePipe,private cdRef: ChangeDetectorRef,private snackBar: MatSnackBar,private http: HttpClient) {

    const userEmail = sessionStorage.getItem('userEmployeeid');
    console.log('Logged-in user email:', userEmail);
    this.assignedBy = userEmail;
this.workOrderForm = this.fb.group({
      workorderid: this.fb.control({ value: '', disabled: true }, Validators.required),
      workordertype: ['', Validators.required],
      department: ['', Validators.required],
      equipmentid: ['', Validators.required],
      equipmentname: ['', Validators.required],
      equipmentlocation: ['', Validators.required],
      assignedto: ['', Validators.required],
      fullname: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]*$')]],
      priority: ['', Validators.required],
      status: ['Pending', Validators.required],
      duedate: [null, Validators.required],
      commands: [''],
      file: [null, Validators.required],
      assignedby: this.fb.control({ value: userEmail, disabled: true }, Validators.required)
    });
  

  }
   ngOnInit(){
    this.workOrderForm.patchValue({ duedate: new Date() });
    this.getdepartmentData();
    this.getequipmentData();
    this.getuserData();
  }
  

onDepartmentSelect(department: string): void {
    if (!department) return;

    this.http.get<{ workorderid: string }>(`http://localhost:4000/api/user/workorder/${department}`)
      .subscribe({
        next: (res) => {
          console.log('Fetched workorderid:', res);
          this.workOrderForm.patchValue({ workorderid: res.workorderid });
        },
        error: (err) => {
          console.error('Failed to get workorder ID:', err);
        }
      });
  }

 onSubmit(): void {
    if (!this.workOrderForm.valid) {
      Swal.fire({
        icon: 'warning',
        title: 'Incomplete Form',
        text: 'Please fill all required fields correctly before submitting.'
      });
      return;
    }

    const rawForm = this.workOrderForm.getRawValue();
    const duedate = rawForm.duedate;
    const formattedDuedate = (duedate instanceof Date && !isNaN(duedate.getTime()))
      ? this.datePipe.transform(duedate, 'dd/MM/yyyy') || ''
      : '';

    const createdBy = {
      email: sessionStorage.getItem('userEmail') || '',
      userId: sessionStorage.getItem('userEmployeeid') || '',
      fullname: sessionStorage.getItem('userFullname') || '',

    };
    

    const formData = new FormData();
    const fieldsToAppend = [
      'workorderid', 'workordertype', 'department', 'equipmentid', 'equipmentlocation',
      'assignedto', 'fullname', 'email', 'phone', 'priority', 'status', 'commands'
    ];

    for (const field of fieldsToAppend) {
      formData.append(field, rawForm[field]);
    }

    formData.append('duedate', formattedDuedate);
    formData.append('assignedby', rawForm.assignedby);
    formData.append('createdBy', JSON.stringify(createdBy));

    if (this.selectedFile) {
      formData.append('file', this.selectedFile);
    }

    Swal.fire({
      title: 'Submitting Work Order...',
      allowOutsideClick: false,
      didOpen: () => Swal.showLoading()
    });

    console.log('Submitting Work Order:');
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}:`, pair[1]);
    }

    this.equipmentService.postworkorder(formData).subscribe({
      next: (response: any) => {
        this.workOrderForm.reset();
        this.selectedFile = '';
        this.fileName = '';

        Swal.fire('Success', 'Work Order created successfully!', 'success');
      },
      error: (error: any) => {
        console.error('Work Order Submission Error:', error);
        this.workOrderForm.reset();
        this.selectedFile = '';
        this.fileName = '';

        Swal.fire('Error', 'There was a problem creating the Work Order. Please try again.', 'error');
      }
    });
  }

  showSnackbar(message: string, type: string) {
    let panelClass = '';
    switch (type) {
      case 'success':
        panelClass = 'snackbar-success';
        break;
      case 'error':
        panelClass = 'snackbar-error';
        break;
      case 'warn':
        panelClass = 'snackbar-warn';
        break;
      default:
        panelClass = '';
    }
  
    this.snackBar.open(message, 'Close', {
      duration: 3000, // Duration in milliseconds
      horizontalPosition: 'end',
      verticalPosition: 'top',
      panelClass: [panelClass]
    });
  }

  getdepartmentData(): void {
    this.equipmentService.getdepartment().subscribe(
      (data) => {
        const userDesignation = sessionStorage.getItem('userDesignation'); 
        const userDepartment = sessionStorage.getItem('userDepartment');   
        this.userDepartment = userDepartment;
  
        let filteredData = data;
        console.log('All departments:', filteredData);
  
        if (userDesignation === 'supervisor') {
          //  Only filter for supervisors based on department
          filteredData = data.filter(
            (item: { department: string | null }) => item.department === userDepartment
          );
        }
  
        this.departmentdata = filteredData;
        console.log('Filtered department data:', this.departmentdata);
  
        this.departments = this.departmentdata.map((dept: any) => ({
          value: dept.department,
          viewValue: dept.department
        }));
      },
      (error) => {
        console.error('Error fetching department data:', error);
      }
    );
  }


  getequipmentData(): void {
    const userDesignation = sessionStorage.getItem('userDesignation');
    const userDepartment = sessionStorage.getItem('userDepartment');
  
    this.equipmentService.getSparePartsData().subscribe(
      (data) => {
        let filteredData = data;
          console.log('equipment',filteredData)
        if (userDesignation === 'supervisor') {
          filteredData = data.filter(
            (item: { department: string }) => item.department === userDepartment
          );
        }
  
        this.equipmentdata = filteredData;
        console.log('Filtered Equipment Data:', this.equipmentdata);
      },
      (error) => {
        console.error('Error fetching equipment data:', error);
      }
    );
  }
  
  onEquipmentSelect(selectedEquipmentId: string) {
    if (selectedEquipmentId) {
      const selectedEquipment = this.equipmentdata.find((equip:any) => equip.equipmentid === selectedEquipmentId);
      if (selectedEquipment) {
        this.workOrderForm.patchValue({
          equipmentname: selectedEquipment.equipmentname,
          equipmentlocation: selectedEquipment.location,
          equipmentid: selectedEquipment.equipmentid,
        });
      }
    }
  }
  getworkorder(): void {
    this.equipmentService.getworkorder().subscribe(
      (data) => {
        this.workorderdata = data;
      },
      (error) => {
      }
    );
  }
  getuserData(): void {
    const userDesignation = sessionStorage.getItem('userDesignation');
    const userDepartment = sessionStorage.getItem('userDepartment');
  
    this.equipmentService.getuser().subscribe(
      (data) => {
        let filteredData = data;
  
        if (userDesignation === 'supervisor') {
          filteredData = data.filter(
            (user: { department: string }) => user.department === userDepartment
          );
        }
  
        this.userdata = filteredData;
        console.log('Filtered User Data:', this.userdata);
      },
      (error) => {
        console.error('Error fetching user data:', error);
      }
    );
  }
  
  onNameSelect(selectedAssignedTo: string) {
    if (selectedAssignedTo) {
      const selectedWorkOrder = this.userdata.find((order:any) => order.
      employeeid === selectedAssignedTo);
      if (selectedWorkOrder) {
        this.workOrderForm.patchValue({
          
          employeeid: selectedWorkOrder.employeeid,
          fullname:selectedWorkOrder.fullname,
          email: selectedWorkOrder.email,
          phone: selectedWorkOrder.phone
        });
      }
    }
  }
  onDateChange(event: any) {
  }
  onFileSelected(event: any) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      if (!file.type.startsWith('image/')) {
        this.fileError = 'Please upload a valid image file.';
        this.fileName = '';
        this.selectedFile = null;
        return;
      }
  
      this.selectedFile = file;
      this.fileName = file.name;
      this.fileError = '';
  

      this.workOrderForm.patchValue({
        file: this.selectedFile
      });
  
      // Mark the file control as touched to trigger validation
      this.workOrderForm.get('file')?.markAsTouched();
    } else {
      // Handle case if no file is selected
      this.fileError = 'Please select a file.';
      this.fileName = '';
      this.selectedFile = null;
    }
  }

}