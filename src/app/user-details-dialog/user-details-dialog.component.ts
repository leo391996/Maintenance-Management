import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MaintenanceService } from '../maintenance.service';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-user-details-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule], 
  templateUrl: './user-details-dialog.component.html',
  styleUrl: './user-details-dialog.component.css'
})
export class UserDetailsDialogComponent {
  selectedFile: File | null = null;
  isLoading = false;
  status: string;
  commands: string = '';
  image: any;
  workorderHistory: any[] = [];
  statushistory:any;
  submittedByButton = false;
  userDesignation:any;
  constructor(
    public dialogRef: MatDialogRef<UserDetailsDialogComponent>,

    @Inject(MAT_DIALOG_DATA) public data: { 
      id: string;
      workorderid: string;
      workordertype: string;
      equipmentid: string;
      department: string;
      equipmentlocation: string;
      assignedto: string;
      priority: string;
      duedate: string;
      fullname: string;
      email: string;
      phone: string;
      status: string;
      commands: string;
      image: any;
      groupname: string;
      sparepartcode: string;
      sparepartname: string;
      history:any;
    },
  
    private maintenanceService: MaintenanceService
  ) {

    this.status = this.data.status || 'Pending';
    this.commands = this.data.commands || '';
    this.image = this.data.image || null;
     
      this.statushistory = data
       console.log('this.statushistory',this.statushistory)
  }

  onFileChange(event: any) {
    if (event.target.files.length > 0) {
      const file = event.target.files[0];
      this.selectedFile = file;
      console.log("image uploaded", this.selectedFile);

      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        this.image = reader.result?.toString().split(',')[1]; // Convert to Base64
      };
    }
  }
  ngOnInit(): void {
    this.userDesignation = sessionStorage.getItem('userDesignation');
    this.loadWorkorderHistory();
  }

submitForm() {
  if (!this.status || !this.commands) {
    Swal.fire({
      icon: 'warning',
      title: 'Missing Input',
      text: 'Please enter both status and command before submitting.',
    });
    return;
  }

  this.isLoading = true;
  const formData = new FormData();
  formData.append('status', this.status);
  formData.append('commands', this.commands);

  if (this.selectedFile) {
    formData.append('file', this.selectedFile);
  }
  const createdBy = {
  email: sessionStorage.getItem('userEmail') || '',
  userId: sessionStorage.getItem('userEmployeeid') || '',
  fullname: sessionStorage.getItem('userFullname') || ''
};

  formData.append('createdBy', JSON.stringify(createdBy));
  console.log('Updating Work Order ID:', this.data.id);
  console.log('Form Data to be sent:', [...formData.entries()]);

  this.maintenanceService.updateWorkOrder(this.data.id, formData).subscribe({
    next: (response) => {
      this.isLoading = false;
      console.log('Work order updated successfully:', response);

      Swal.fire({
        icon: 'success',
        title: 'Update Successful',
        text: 'The work order has been updated successfully.',
        confirmButtonColor: '#28a745'
      }).then(() => {
        this.maintenanceService.notifyWorkOrderUpdated();
        this.dialogRef.close(response);
      });

      this.submittedByButton = false;
    },
    error: (error) => {
      this.isLoading = false;
      console.error('Error updating work order:', error);

      Swal.fire({
        icon: 'error',
        title: 'Update Failed',
        text: 'Failed to update the work order. Please try again.',
        confirmButtonColor: '#d33'
      });

      this.submittedByButton = false;
    }
  });
}
  onSubmitButtonClick() {
    this.submittedByButton = true;
  }
  loadWorkorderHistory() {
    this.maintenanceService.getWorkorderHistory(this.data.equipmentid).subscribe({
      next: (res) => {
        this.workorderHistory = res;
      },
      error: (err) => {
        console.error('Error loading workorder history:', err);
      }
    });
  }
  closeDialog() {
    Swal.close();
    this.dialogRef.close();
}

}
