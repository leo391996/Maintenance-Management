import { Component, ViewChild, AfterViewInit, OnInit } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, FormArray } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule, MatOptionModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MaintenanceService } from '../maintenance.service';
import { FormsModule } from '@angular/forms';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FileUploadComponent } from '../file-upload/file-upload.component';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';
import { debounceTime, distinctUntilChanged, Observable, of, switchMap } from 'rxjs';
import { ManualService } from '../manual.service';


@Component({
  selector: 'app-equipment',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, FormsModule,
    MatInputModule, MatFormFieldModule, MatButtonModule,
    MatSelectModule, MatOptionModule, MatCardModule, MatDatepickerModule,
    MatNativeDateModule, MatRadioModule, MatTabsModule, MatTableModule,
    MatIconModule, MatDialogModule, MatToolbarModule, MatPaginatorModule
  ],
  providers: [DatePipe, MaintenanceService],
  templateUrl: './equipment.component.html',
  styleUrls: ['./equipment.component.css']
})
export class EquipmentComponent implements OnInit, AfterViewInit {

  userForm: FormGroup;
  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = [
    'equipmentid', 'equipmentname', 'department', 'make', 'modelno', 'suplier',
    'purchasedate', 'installationdate', 'warrantyTo', 'maintenancedate',
    'maintenancepriority', 'location', 'groupname', 'manual', 'actions'
  ];
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  Equipmentdata: any[] = [];
  makes: any[] = [];
  departments: any[] = [];
  suppliers: any[] = [];
  groups: any[] = [];
  sparepartsdata: any[] = [];
  manualUrl: string = '';


  maintenancepriority = [
    { value: 'High Priority', viewValue: 'High Priority' },
    { value: 'Medium Priority', viewValue: 'Medium Priority' },
    { value: 'Low Priority', viewValue: 'Low Priority' },
  ];
  maintenance = [
    { value: '5', viewValue: '5' },
    { value: '10', viewValue: '10' },
    { value: '15', viewValue: '15' },
  ];

  uploadedUrl: string | null = null;
  apiUrl: any;
  equipmentForm: any;
  form: any;

  constructor(
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private equipmentService: MaintenanceService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog,
    private http: HttpClient,
    private manualService: ManualService
  ) {
    this.userForm = this.initializeForm();
    this.handleWarrantyValidation();
    this.handleExpriationValidation();
    this.form = this.fb.group({
      manual: [''], // Make sure this matches your formControlName
      // other fields...
    });

    console.log('📦 Subscribing component created');
  }

  ngOnInit(): void {

    console.log('EquipmentComponent initialized');
    this.equipmentService.uploadedUrl$.subscribe((url: string | null) => {
      if (url) {
        console.log('📥 Received uploaded URL:', url);
        this.uploadedUrl = url;
        if (this.uploadedUrl) {
          this.userForm.get('manual')?.setValue(this.uploadedUrl);
        }
        
      }
    });
  
    // this.onModelNoBlur();
    this.loadInitialData();
    this.setupFilterPredicate();
    this.userForm.get('modelno')?.valueChanges.pipe(
      debounceTime(500),
      distinctUntilChanged(),
      switchMap(modelno => {
        if (modelno && modelno.trim() !== '') {
          return this.equipmentService.getManualByModelNo(modelno);
        } else {
          return of(null);
        }
      })
    ).subscribe(response => {
      if (response && response.manual) {
        this.userForm.get('usermanual1')?.setValue(response.manual);
      } else {
        this.userForm.get('usermanual1')?.setValue('');
      }
    });

    this.userForm.get('usermanual')?.valueChanges.subscribe(value => {
      const usermanual1Control = this.userForm.get('usermanual1');
      const manualControl = this.userForm.get('manual');
      
      if (value === 'yes') {
        const manualValue = manualControl?.value;
        if (manualValue) {
          usermanual1Control?.setValue(manualValue);
        }
      } else {
        usermanual1Control?.setValue('');
      }
    });

    this.initializeForm();
    this.addSparepart();
    this.getSpareParts();

  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }
  initializeForm(): FormGroup {
    return this.fb.group({
      equipmentid: ['', Validators.required],
      equipmentname: ['', Validators.required],
      department: ['', Validators.required],
      make: ['', Validators.required],
      modelno: ['', Validators.required],
      suplier: ['', Validators.required],
      purchasedate: ['', Validators.required],
      installationdate: ['', Validators.required],
      warranty: ['', Validators.required],
      warrantyFrom: [''],
      warrantyTo: [''],
      expriation: ['', Validators.required],
      expriationFrom: [''],
      expriationTo: [''],
      maintenancedate: ['', Validators.required],
      maintenancepriority: ['', Validators.required],
      location: ['', Validators.required],
      groupname: ['', Validators.required],
      usermanual: ['', Validators.required],
      usermanual1: [''],
      manual: [''],
      spareparts: this.fb.array([])
    });
  }

  handleWarrantyValidation(): void {
    this.userForm.get('warranty')?.valueChanges.subscribe(value => {
      const fromControl = this.userForm.get('warrantyFrom');
      const toControl = this.userForm.get('warrantyTo');
  
      if (value === 'yes') {
        fromControl?.setValidators(Validators.required);
        toControl?.setValidators(Validators.required);
      } else {
        fromControl?.clearValidators();
        toControl?.clearValidators();
        fromControl?.setValue(''); 
        toControl?.setValue('');
      }
  
      fromControl?.updateValueAndValidity();
      toControl?.updateValueAndValidity();
    });
  
    this.userForm.get('usermanual')?.valueChanges.subscribe(value => {
      const manualControl = this.userForm.get('manual');
      const manual1Control = this.userForm.get('usermanual1');
  
      if (value === 'yes') {
        manual1Control?.setValidators([Validators.required]);
        manualControl?.clearValidators();
        manualControl?.setValue('');
      } else {
        manualControl?.setValidators([Validators.required]);
        manual1Control?.clearValidators();
        manual1Control?.setValue('');
      }
  
      manualControl?.updateValueAndValidity();
      manual1Control?.updateValueAndValidity();
    });
  }
      handleExpriationValidation(): void {
   
    this.userForm.get('expriation')?.valueChanges.subscribe(value => {
      const fromControl = this.userForm.get('expriationFrom');
      const toControl = this.userForm.get('expriationTo');
  
      if (value === 'yes') {
        fromControl?.setValidators(Validators.required);
        toControl?.setValidators(Validators.required);
      } else {
        fromControl?.clearValidators();
        toControl?.clearValidators();
        fromControl?.setValue(''); // Optional: clear values
        toControl?.setValue('');
      }
  
      fromControl?.updateValueAndValidity();
      toControl?.updateValueAndValidity();
    });
  
  
    this.userForm.get('usermanual')?.valueChanges.subscribe(value => {
      const manualControl = this.userForm.get('manual');
      const manual1Control = this.userForm.get('usermanual1');
  
      if (value === 'yes') {
        manual1Control?.setValidators([Validators.required]);
        manualControl?.clearValidators();
        manualControl?.setValue('');
      } else {
        manualControl?.setValidators([Validators.required]);
        manual1Control?.clearValidators();
        manual1Control?.setValue('');
      }
  
      manualControl?.updateValueAndValidity();
      manual1Control?.updateValueAndValidity();
    });
  }
  loadInitialData(): void {
    this.getMakes();
    this.getDepartments();
    this.getSuppliers();
    this.getGroups();
    this.getEquipment();
    this.getSpareParts();
  }

  setupFilterPredicate() {
    this.dataSource.filterPredicate = (data, filter: string) => {
      const lowercaseFilter = filter.trim().toLowerCase();
      return (
        data.equipmentid?.toLowerCase().includes(lowercaseFilter) ||
        data.department?.toLowerCase().includes(lowercaseFilter) ||
        data.make?.toLowerCase().includes(lowercaseFilter)
      );
    };
  }
  openUploadDialog(): void {
    const dialogRef = this.dialog.open(FileUploadComponent, {
      width: '600px',
      height: '300px',
      disableClose: false
    });
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        console.log('✅ Upload successful, reloading file...');
        this.equipmentService.GetFile(); // Refresh the uploaded URL
      } else {
        console.log('ℹ️ Dialog closed without uploading.');
      }
    });
  }
  
  
  urlgetmethod(): void {
    this.http.get<any>('http://localhost:4000/api/user/uploadedurl').subscribe({
      
      next: (res) => {
        console.log('Retrieved uploaded file URL:', res.url);
      },
      error: (err) => {
        console.error('Failed to retrieve uploaded URL:', err);
      }
    });
  };


  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  submitForm() {
    if (!this.userForm.valid) {
      Swal.fire({
        icon: 'warning',
        title: 'Incomplete Form',
        text: 'Please complete all required fields.',
        confirmButtonColor: '#3085d6'
      });
      return;
    }
  
    const formValue = { ...this.userForm.value };
    this.formatDates(formValue);
  
    this.equipmentService.postEquipment(formValue).subscribe({
      next: () => {
        this.getEquipment();
        this.userForm.reset();
        Swal.fire({
          icon: 'success',
          title: 'Success',
          text: 'Equipment submitted successfully.',
          confirmButtonColor: '#28a745'
        });
      },
      error: () => {
        this.userForm.reset();
        Swal.fire({
          icon: 'error',
          title: 'Submission Failed',
          text: 'Failed to submit equipment. Please try again.',
          confirmButtonColor: '#d33'
        });
      }
    });
  }

  formatDates(formValue: any) {
    ['purchasedate', 'warrantyFrom', 'warrantyTo','expriationFrom','expriationTo', 'installationdate'].forEach(field => {
      formValue[field] = this.datePipe.transform(formValue[field], 'dd/MM/yyyy') || '';
    });
  }

  getEquipment(): void {
    this.equipmentService.getSparePartsData().subscribe(
      (data) => {
        this.Equipmentdata = data.map((item: any) => ({
          ...item,
          purchasedate: this.transformDate(item.purchasedate),
          warrantyFrom: this.transformDate(item.warrantyFrom),
          warrantyTo: this.transformDate(item.warrantyTo),
          expriationFrom: this.transformDate(item.expriationFrom),
          expriationTo: this.transformDate(item.expriationTo),
          installationdate: this.transformDate(item.installationdate)
        }));
        this.dataSource.data = this.Equipmentdata;
        console.log(this.dataSource)
      },
      (error) => {
        console.error('Failed to load equipment data', error);
      }
    );
  }

  transformDate(dateString: string): Date | string {
    const parts = dateString?.split('/');
    if (parts?.length === 3) {
      return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`);
    }
    return '';
  }

  updateEquipment(equipment: any) {
    const equipmentId = equipment?._id?.$oid || equipment?._id;
    if (!equipmentId) return;

    Swal.fire({
      title: 'Confirm Update',
      text: 'Update this equipment?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then((result) => {
      if (result.isConfirmed) {
        const updatedData = { ...equipment };
        this.formatDates(updatedData);

        this.equipmentService.updatequipment(equipmentId, updatedData).subscribe({
          next: () => {
            this.getEquipment();
            this.showSuccess('Equipment updated successfully.');
          },
          error: () => this.showError('Failed to update equipment.')
        });
      }
    });
  }

  deleteEquipment(equipment: any) {
    const id = equipment?._id?.$oid || equipment?._id;
    if (!id) return;

    Swal.fire({
      title: 'Confirm Deletion',
      text: 'This action is irreversible. Proceed?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
    }).then((result) => {
      if (result.isConfirmed) {
        this.equipmentService.deletequipment(id).subscribe({
          next: () => {
            this.getEquipment();
            this.showSuccess('Equipment deleted successfully.');
          },
          error: () => this.showError('Failed to delete equipment.')
        });
      }
    });
  }

  getMakes() {
    this.equipmentService.getmake().subscribe((data) => {
      this.makes = data.map((make: any) => ({ value: make.makename, viewValue: make.makename }));
    });
  }

  getDepartments() {
    this.equipmentService.getdepartment().subscribe((data) => {
      this.departments = data.map((dept: any) => ({ value: dept.department, viewValue: dept.department }));
    });
  }

  getSuppliers() {
    this.equipmentService.getsupplier().subscribe((data) => {
      this.suppliers = data.map((supplier: any) => ({ value: supplier.supplier, viewValue: supplier.supplier }));
    });
  }

  getGroups() {
    this.equipmentService.getgroup().subscribe((data) => {
      this.groups = data.map((group: any) => ({ value: group.group, viewValue: group.group }));
    });
  }

  getSpareParts() {
    this.equipmentService.getspareparts().subscribe((data) => {
      this.sparepartsdata = data;
      console.log('this.sparepartsdata',this.sparepartsdata)
    });
  }
  
  get spareparts(): FormArray {
    return this.userForm.get('spareparts') as FormArray;
  }
  

  addSparepart(): void {
    this.spareparts.push(this.fb.group({
      sparepartcode: [''],
      sparepartname: ['']
    }));
  }
  removeSparepart(index: number): void {
    this.spareparts.removeAt(index);
  }
  onSparepartChange(selectedCode: string, index: number): void {
    const selectedPart = this.sparepartsdata.find(part => part.sparepartcode === selectedCode);
  
    if (selectedPart) {
      this.spareparts.at(index).get('sparepartname')?.setValue(selectedPart.sparepartsname);
    } else {
      this.spareparts.at(index).get('sparepartname')?.setValue(''); // clear the field if not found
    }
  }
  
  downloadManual() {
    const manualUrl = this.userForm.get('manual')?.value;
    if (manualUrl) {
      const link = document.createElement('a');
      link.href = manualUrl;
      link.download = manualUrl.split('/').pop() || 'manual.pdf';
      link.target = '_blank';
      link.click();
    } else {
      this.showError('No manual selected.');
    }
  }
  private showSuccess(message: string) {
    this.showSnackBar(message, 'success');
  }
  private showError(message: string) {
    this.showSnackBar(message, 'error');
  }
  private showWarning(title: string, text: string) {
    Swal.fire({ title, text, icon: 'warning', confirmButtonText: 'OK' });
  }
  private showSnackBar(message: string, type: 'success' | 'error') {
    this.snackBar.open(message, 'Close', {
      duration: 3000,
      panelClass: type === 'success' ? 'snackbar-success' : 'snackbar-error',
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }
}