import { Component } from '@angular/core';
import { MaintenanceService } from '../maintenance.service';
import { MatDialog } from '@angular/material/dialog';
import { UserDetailsDialogComponent } from '../user-details-dialog/user-details-dialog.component';
import { PopupimageComponent } from '../popupimage/popupimage.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatCardModule } from '@angular/material/card';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-overview',
    standalone: true, 
    imports: [
          MatToolbarModule,
           MatCardModule,
           CommonModule
      ],
  templateUrl: './overview.component.html',
  styleUrls: ['./overview.component.css']
})
export class OverviewComponent {
  allWorkorders: any[] = [];
  workorderdata: any[] = [];

  selectedStatus: string | null = null;

  statusCounts: Record<string, number> = {
    Pending: 0,
    Inprogress: 0,
    Closed: 0,
    Reopening: 0,
    Completed: 0
  };

  constructor(private equipmentService: MaintenanceService, private dialog: MatDialog) {}

  ngOnInit() {
    this.getworkorder();
    this.equipmentService.workOrderUpdated$.subscribe(() => {
      console.log('Work order updated event received.');
      this.getworkorder();
    });
  }

  getworkorder(): void {
    this.equipmentService.getworkorder().subscribe({
      next: (response: any) => {
        if (Array.isArray(response)) {
          this.statusCounts = { Pending: 0, Inprogress: 0, Closed: 0, Reopening: 0, Completed: 0 };

this.allWorkorders = response.map(order => {
  const status = order.status || "Unknown";
  if (this.statusCounts[status] !== undefined) {
    this.statusCounts[status]++;
  }
  return {
    id: order.id || order._id || "N/A",
    workorderid: order.workorderid || "N/A",
    workordertype: order.workordertype || "N/A",
    department: order.department || "N/A",
    equipmentlocation: order.equipmentlocation || "N/A",
    equipmentid: order.equipmentid,
    assignedby: order.assignedby || "Auto Generated",
    assignedto: order.assignedto || "N/A",
    fullname: order.fullname || "N/A",
    email: order.email || "N/A",
    phone: order.phone || "N/A",
    priority: order.priority || "N/A",
    status: status,
    updatedAt: order.updatedAt || "NA",
    commands: order.commands || "N/A",
    image: order.images ? this.getImageUrl(order.images) : 'assets/default.png',
    duedate: order.duedate || "N/A",
    history: order.history || "N/A",
  };
})
.sort((a, b) => {
  const dateA = new Date(a.duedate).getTime();
  const dateB = new Date(b.duedate).getTime();
  return dateB - dateA;
});

          this.filterByStatus(this.selectedStatus);
        } else {
          this.allWorkorders = this.workorderdata = [];
          console.error("Unexpected API response format:", response);
        }
      },
      error: (error) => {
        this.allWorkorders = this.workorderdata = [];
        console.error("Error fetching work orders:", error);
      }
    });
  }
isDueToday(duedate: string): boolean {
  const today = new Date();
  const due = new Date(duedate);
  return (
    due.getFullYear() === today.getFullYear() &&
    due.getMonth() === today.getMonth() &&
    due.getDate() === today.getDate()
  );
}

isOverdue(duedate: string, status: string): boolean {
  const today = new Date();
  const due = new Date(duedate);
  return (
    due < today &&
    !this.isDueToday(duedate) &&
    (status === 'Pending' || status === 'Inprogress')
  );
}
  filterByStatus(status: string | null): void {
    this.selectedStatus = status;
    if (!status) {
      this.workorderdata = this.allWorkorders;
    } else {
      this.workorderdata = this.allWorkorders.filter(order => order.status === status);
    }
  }

  getImageUrl(image: string | undefined): string {
    if (image && image.startsWith('data:image')) {
      return image;
    } else if (image) {
      return `data:image/jpeg;base64,${image}`;
    } else {
      return 'assets/default-image.jpg';
    }
  }

  openUserDetailsDialog(order: any, event: Event): void {
    event.preventDefault();
    this.dialog.open(UserDetailsDialogComponent, {
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      maxHeight: '100vh',
      panelClass: 'full-screen-dialog',
      data: { ...order }
    });
  }

  openImageDialog(order: any, event: Event): void {
    event.preventDefault();
    this.dialog.open(PopupimageComponent, {
      width: '100vw',
      height: '100vh',
      maxWidth: '100vw',
      maxHeight: '100vh',
      data: { imageUrl: order.image }
    });
  }
}