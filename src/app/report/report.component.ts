import { Component } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MaintenanceService } from '../maintenance.service';
import { PopupimageComponent } from '../popupimage/popupimage.component';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input'; 
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable'; 
import { MatIconModule } from '@angular/material/icon';


@Component({
  selector: 'app-report',
  standalone: true,
  imports: [CommonModule, RouterModule, MatDialogModule, MatToolbarModule, MatFormFieldModule, MatInputModule, ReactiveFormsModule, MatIconModule],
  providers: [DatePipe],
  templateUrl: './report.component.html',
  styleUrl: './report.component.css'
})
export class ReportComponent {
  workorderdata: any[] = [];
  filteredData: any[] = [];
  filterInput = new FormControl('');
  constructor(private maintenanceService: MaintenanceService, private dialog: MatDialog) {}
  ngOnInit() {
    this.loadReportData();
    this.maintenanceService.workOrderUpdated$.subscribe(() => {
      this.loadReportData();
    });r
    this.filterInput.valueChanges.subscribe(() => {
      this.applyFilters();
    });
  }

  loadReportData(): void {
    this.maintenanceService.getworkorder().subscribe({
      next: (response: any) => {

        const userEmail = sessionStorage.getItem('userEmail');
        const userEmployeeid = sessionStorage.getItem('userEmployeeid');
        const userDesignation = sessionStorage.getItem('userDesignation');
        const userDepartment = sessionStorage.getItem('userDepartment');
        let filteredData = response;
    
        if (userDesignation === 'manager' || userDesignation === 'supervisor') {
        
          filteredData = response.filter((order: { department: string | null; }) => order.department === userDepartment);
        } else if (userDesignation === 'user') {
          
          filteredData = response.filter((order: { assignedto: string | null; }) => order.assignedto === userEmployeeid);
        }
        if (Array.isArray(filteredData)) {
          this.workorderdata = filteredData.map(order => ({
            id: order.id || order._id || 'N/A',
            workorderid: order.workorderid || 'N/A',
            workordertype: order.workordertype || 'N/A',
            department: order.department || 'N/A',
            equipmentlocation: order.equipmentlocation || 'N/A',
            equipmentid: order.equipmentid,
            assignedby: order.assignedby || 'Auto Generated',
            assignedto: order.assignedto || 'N/A',
            fullname: order.fullname || 'N/A',
            email: order.email || 'N/A',
            phone: order.phone || 'N/A',
            priority: order.priority || 'N/A',
            status: order.status || 'N/A',
            updatedAt: order.updatedAt || 'N/A',
            commands: order.commands || 'N/A',
            image: order.images ? this.getImageUrl(order.images) : 'assets/default.png',
            duedate: order.duedate || 'N/A'
          }));
          this.filteredData = [...this.workorderdata]; // Set the initial filtered data
          this.applyFilters(); // Apply filters right after data is loaded
        } else {
          this.workorderdata = [];
          this.filteredData = [];
        }
      },
      error: () => {
        this.workorderdata = [];
        this.filteredData = [];
      }
    });
  }

  getImageUrl(image: string | undefined): string {
    if (image && image.startsWith('data:image')) {
      // If the image is already a base64 data URI, return it as is
      return image;
    } else if (image) {
      // If it's a valid base64 string without the prefix
      return `data:image/jpeg;base64,${image}`;
    } else {
      // Fallback image when no image is provided
      return 'assets/default-image.jpg';
    }
  }

  // Function to apply the filter based on the single input field
  applyFilters(): void {
    const filterValue = this.filterInput.value?.toLowerCase() || ''; // Get the filter input value

    this.filteredData = this.workorderdata.filter(order => {
      return (
        order.workorderid.toLowerCase().includes(filterValue) ||
        order.workordertype.toLowerCase().includes(filterValue) ||
        order.department.toLowerCase().includes(filterValue) ||
        order.equipmentid.toLowerCase().includes(filterValue) ||
        order.assignedby.toLowerCase().includes(filterValue) ||
        order.assignedto.toLowerCase().includes(filterValue) ||
        order.fullname.toLowerCase().includes(filterValue) ||
        order.priority.toLowerCase().includes(filterValue) ||
        order.status.toLowerCase().includes(filterValue) 
      );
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
  downloadPDF(): void {
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    });
  
    const pageWidth = doc.internal.pageSize.getWidth();
    const title = 'Work Order Report';
    const titleFontSize = 16;
    doc.setFontSize(titleFontSize);
  
    // Measure text width
    const textWidth = doc.getTextWidth(title);
  
    // Calculate center position
    const x = (pageWidth - textWidth) / 2;
  
    // Draw background rectangle (optional: adjust height/padding as needed)
    doc.setFillColor(22, 160, 133); // ✅ Teal background
    doc.rect(0, 10, pageWidth, 10, 'F'); // full-width rectangle at y=10, height=10
  
    // Set text color to white and print centered
    doc.setTextColor(255, 255, 255);
    doc.text(title, x, 17); // y = 17 → vertically center in the 10 mm rectangle
  
    // Define table data
    const columns = [
      'Work Order ID', 'Type', 'Equipment ID', 'Department', 'Assigned By',
      'Assigned To', 'Name', 'Priority', 'Status', 'Updated At', 'Commands', 'Due Date'
    ];
    const rows = this.filteredData.map(order => [
      order.workorderid,
      order.workordertype,
      order.equipmentid,
      order.department,
      order.assignedby,
      order.assignedto,
      order.fullname,
      order.priority,
      order.status,
      order.updatedAt,
      order.commands,
      order.duedate
    ]);
    autoTable(doc, {
      head: [columns],
      body: rows,
      startY: 25, // move table down below the title box
      styles: { fontSize: 8 },
      margin: { top: 20 },
      headStyles: {
        fillColor: [22, 160, 133],
        textColor: 255,
        halign: 'center',
        fontStyle: 'bold'
      },
      bodyStyles: {
        halign: 'center'
      }
    });
    doc.save('work_order_report.pdf');
  }
}
