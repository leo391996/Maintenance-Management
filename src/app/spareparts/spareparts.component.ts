import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatTabsModule } from '@angular/material/tabs';
import { MatButtonModule } from '@angular/material/button';
import { MaintenanceService } from '../maintenance.service';
import { MatTableDataSource } from '@angular/material/table';
import Swal from 'sweetalert2';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar } from '@angular/material/snack-bar';
import {MatPaginatorModule, MatPaginator} from '@angular/material/paginator';


@Component({
  selector: 'app-spareparts',
  standalone: true,
  templateUrl: './spareparts.component.html',
  styleUrls: ['./spareparts.component.css'],
  imports: [
    MatToolbarModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatOptionModule,
    MatTabsModule,
    MatButtonModule,
    CommonModule,
    ReactiveFormsModule,
    MatTableModule,
    FormsModule,
    MatPaginatorModule
  ],
})
export class SparepartsComponent implements OnInit {
  sparepartsForm!: FormGroup;
  Equipmentdata: any;
  makedata:any;
  supplierdata:any;
  departmentdata:any;
  suppliers :any;
  makes:any;
  departments:any;
  groupnames:any;
  sparepartcodes:any;
  selectedEquipmentName: any;
  public sparepartcodes1:any;
  sparepartcodes2:any;
  displayedColumns: string[] = [
    'sparepartcode',
    // 'sparepartid',
    'sparepartsname',
    'department',
    'groupname',
    'make',
    'suplier',
    'model',
    'serialnumber',
    'notes',
    'actions' // Added actions column
  ];
 dataSource = new MatTableDataSource<any>();
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  
  constructor(private fb: FormBuilder, private equipmentService: MaintenanceService,private snackBar: MatSnackBar) {
    // this.getEquipmentData();
  }

  ngOnInit() {
    this.sparepartsForm = this.fb.group({
      sparepartcode: ['', Validators.required],
      // sparepartcode: [{ value: '', disabled: true }],
      // sparepartid: ['', Validators.required],
      sparepartsname: ['', Validators.required],
      department: ['', Validators.required], // Must match formControlName
      notes: ['', Validators.required],
      make: ['', Validators.required],
      suplier: ['', Validators.required],
      model: ['', Validators.required],
      serialnumber: ['', Validators.required],
      groupname: ['', Validators.required],
      equipmentid: [''],
      // equipmentname: [''],
      equipmentname: [{ value: '', disabled: true }, Validators.required],
    });

    this.onFormValueChanges();
    this.getSparePartsData();

  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }
  
  onEquipmentChange(event: any) {
    console.log('Selection event:', event);
    console.log('Selected Equipment:', event.value);
  
    // Only set equipmentname in the form
    if (event && event.value) {
      this.sparepartsForm.patchValue({
        equipment: event.value // Store only the equipmentname
      });
    }
  }
  
  onEquipmentSelect(selectedId: string) {
    const selectedEquipment = this.Equipmentdata.find(
      (equipment:any) => equipment.equipmentid === selectedId
    );

    if (selectedEquipment) {
      this.selectedEquipmentName = selectedEquipment.equipmentname;

      // Update the equipment name dynamically
      this.sparepartsForm.patchValue({
        equipmentname: this.selectedEquipmentName,
      });
    } else {
      this.selectedEquipmentName = null;
      this.sparepartsForm.patchValue({
        equipmentname: '',
      });
    }
  }
  

  compareEquipment(e1: any, e2: any): boolean {
    return e1 && e2 ? e1 === e2 : e1 === e2;
  }

  submitForm(): void {

  
    if (this.sparepartsForm.valid) {

    } else {

    }
  
    const formValue = this.sparepartsForm.value;
    if (!this.sparepartsForm.valid) {
      Swal.fire({
        title: 'Invalid Form',
        text: 'Please complete all required fields before submitting.',
        icon: 'warning',
        confirmButtonText: 'OK',
      });
      return;
    }
  
    
  
    this.equipmentService.postSpareparts(formValue).subscribe({
      next: (response) => {
        this.sparepartsForm.reset();
        this.getSparePartsData();
  
        Swal.fire({
          title: 'Success!',
          text: 'Spare parts data submitted successfully.',
          icon: 'success',
          confirmButtonText: 'OK'
        });
      },
      error: (error) => {
        this.sparepartsForm.reset();
  
        Swal.fire({
          title: 'Error!',
          text: 'Failed to submit spare parts data. Please try again.',
          icon: 'error',
          confirmButtonText: 'OK'
        });
      }
    });

  
    // Handle API call here, passing only the equipment name (e.g., equipmentname)
    this.equipmentService.postSpareparts(formValue).subscribe({
      next: (response) => {
        this.sparepartsForm.reset();

        this.getSparePartsData();
  
        // Show success alert using MatSnackBar
        this.showSnackBar('Spareparts data submitted successfully!', 'success');
      },
      error: (error) => {
        this.sparepartsForm.reset();

  
        // Show error alert using MatSnackBar
        this.showSnackBar('Error submitting spareparts data. Please try again.', 'error');
      }
    });
    
  }
  
  // Helper method to show MatSnackBar alerts
  showSnackBar(message: string, type: 'success' | 'error') {
    this.snackBar.open(message, 'Close', {
      duration: 3000, // Duration for the snackBar to stay visible
      panelClass: type === 'success' ? 'snackbar-success' : 'snackbar-error',
      horizontalPosition: 'center', // Align in center horizontally
      verticalPosition: 'top', // Align at the top vertically
    });
  }
  

  getSparePartsData(): void {
    this.equipmentService.getSparePartsData().subscribe(
      (data) => {

        this.Equipmentdata = data.map((equipment: any) => ({
          equipmentid: equipment.equipmentid, // Ensure you extract necessary fields
          equipmentname: equipment.equipmentname,
          groupname: equipment.groupname,
        }));

        // Extract unique group names
        this.groupnames = [...new Set(this.Equipmentdata.map((item: any) => item.groupname))];
        // this.sparepartcodes = [...new Set(this.Equipmentdata.map((item: any) => item.sparepartcode))];

        
  
        // Call other functions after data is set
        this.getemakeData();
        this.getdepartmentData();
        this.getsupplierData();
        this.getspareparts();
      },
      (error) => {

      }
    );
  }
  
  getemakeData(): void {
    this.equipmentService.getmake().subscribe(
      (data) => {
        this.makedata = data;  // Assign the API response to the spareParts array

        this.makes = this.makedata.map((dept:any) => ({ value: dept.makename, viewValue: dept.makename }));
        
      },
      (error) => {

      }
    );
  }

  getdepartmentData(): void {
    this.equipmentService.getdepartment().subscribe(
      (data) => {
        this.departmentdata = data;  // Assign the API response to the spareParts array
        this.departments = this.departmentdata.map((dept:any) => ({ value: dept.department, viewValue: dept.department }));

      },
      (error) => {

      }
    );
  }

  getspareparts(): void {
    this.equipmentService.getspareparts().subscribe(
      (data) => {
        this.sparepartcodes1 = data;
        this.sparepartcodes2 = [...new Set(this.sparepartcodes1.map((item: any) => item.sparepartcode))];

        this.dataSource.data = this.sparepartcodes1; // Set table data
        
        // Ensure paginator is updated properly
        setTimeout(() => {
          this.dataSource.paginator = this.paginator;
        });

      },
      (error) => {

      }
    );
  }


  
  getsupplierData(): void {
    this.equipmentService.getsupplier().subscribe(
      (data) => {
        this.supplierdata = data;  // Assign the API response to the spareParts array
         // Log the data for debugging
        this.suppliers = this.supplierdata.map((dept:any) => ({ value: dept.supplier, viewValue: dept.supplier }));

      },
      (error) => {

      }
    );
  }
  onFormValueChanges(): void {
    this.sparepartsForm.get('department')?.valueChanges.subscribe(() => {
      this.updateSparePartCode();
    });
    this.sparepartsForm.get('groupname')?.valueChanges.subscribe(() => {
      this.updateSparePartCode();
    });
    this.sparepartsForm.get('make')?.valueChanges.subscribe(() => {
      this.updateSparePartCode();
    });
  }

  // Method to generate sparepartcode
  updateSparePartCode(): void {
    this.getspareparts(); // Fetch latest spare parts
  
    const department = this.sparepartsForm.get('department')?.value;
    const groupname = this.sparepartsForm.get('groupname')?.value;
  
    if (department && groupname) {
      const departmentCode = department.substring(0, 2).toUpperCase(); // First two letters of department
      const groupnameCode = groupname.substring(0, 2).toUpperCase(); // First two letters of groupname
  
      let sparepartcode = `${departmentCode}-${groupnameCode}`;
  
      let lastNumber = 0; // Default starting number
  
      if (this.sparepartcodes2 && this.sparepartcodes2.length > 0) {
        // Extract only the numeric part from the last sparepartcode
        const lastSparePart = this.sparepartcodes2[this.sparepartcodes2.length - 1];
        const match = lastSparePart.match(/(\d+)$/); // Get last number in the string
  
        if (match) {
          lastNumber = parseInt(match[0]); // Extract the numeric part
        }
      }
  
      // Increment the extracted number
      sparepartcode += `-${lastNumber + 1}`;
  
      // Set the generated sparepartcode value
      this.sparepartsForm.get('sparepartcode')?.setValue(sparepartcode, { emitEvent: false });
    }
  }
  updateEquipment(element: any) {
    const updatedData = {
      sparepartcode: element.sparepartcode,
      sparepartsname: element.sparepartsname,
      department: element.department,
      notes: element.notes,
      make: element.make,
      suplier: element.suplier,
      model: element.model,
      serialnumber: element.serialnumber,
      groupname: element.groupname,
    };
  
    Swal.fire({
      title: 'Confirm Update',
      text: `Are you sure you want to update spare part: ${element.sparepartsname}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, update it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33'
    }).then((result) => {
      if (result.isConfirmed) {
        this.equipmentService.updateSparePart(element._id, updatedData).subscribe(
          (response) => {
            Swal.fire(
              'Updated!',
              'Spare part was updated successfully.',
              'success'
            );
            this.getSparePartsData(); // Refresh the table
          },
          (error) => {
            Swal.fire(
              'Error!',
              'Failed to update spare part. Please try again.',
              'error'
            );
          }
        );
      }
    });
  }
  

  /** Delete spare part */
  deleteEquipment(element: any) {
    if (confirm('Are you sure you want to delete this spare part?')) {
      this.equipmentService.deleteSparePart(element._id).subscribe(
        () => {
          this.snackBar.open('Spare Part Deleted Successfully', 'Close', { duration: 3000 });
          this.getSparePartsData(); // Refresh the table
        },
        (error) => {
          this.snackBar.open('Failed to delete spare part', 'Close', { duration: 3000 });

        }
      );
    }
    Swal.fire({
      title: 'Are you sure?',
      text: `This action will permanently delete spare part: ${element.sparepartsname}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6'
    }).then((result) => {
      if (result.isConfirmed) {
        this.equipmentService.deleteSparePart(element._id).subscribe(
          () => {
            Swal.fire(
              'Deleted!',
              'Spare part has been deleted.',
              'success'
            );
            this.getSparePartsData(); // Refresh the table
          },
          (error) => {
            Swal.fire(
              'Error!',
              'Failed to delete the spare part. Please try again.',
              'error'
            );
          }
        );
      }
    });
  }
  
  
}