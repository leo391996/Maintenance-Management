import { Component, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaintenanceService } from '../maintenance.service';
import { MatDialog } from '@angular/material/dialog';
import { MatTableDataSource } from '@angular/material/table';
import { MatSort } from '@angular/material/sort';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { FormsModule } from '@angular/forms'; // Import FormsModule
@Component({
  selector: 'app-reports',
  imports: [
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    CommonModule,
    MatIconModule,
    MatSelectModule,
    MatOptionModule,
    FormsModule 
  ],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements AfterViewInit {
  userdata:any;
  editingRow!: any; 
  equipmentdata:any;
  displayedColumns: string[] = ['workordertype', 'equipmentid','equipmentlocation', 'assignedto','fullname','email','phone', 'duedate', 'status', 'priority','commands','images','actions'];
  dataSource = new MatTableDataSource<any>();
  workOrderTypes: string[] = ['Routine', 'Preventive', 'Corrective', 'Emergency'];
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
 selectedEquipment:any;
  constructor(private equipmentService: MaintenanceService, private dialog: MatDialog) {}

  ngOnInit() {
    this.getworkorder();
    this.getequipmentdata();
    this.getuserData();
  }

  getworkorder(): void {
    this.equipmentService.getworkorder().subscribe(
      (data) => {
        this.dataSource.data = data;
      },
      (error) => {

      }
    );
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator; 
    this.dataSource.sort = this.sort;
  }

  editWorkOrder(element: any) {
    this.editingRow = element._id; 
    this.selectedEquipment = element.equipmentid;  
    
    // Find and set the equipment location if available
    const selectedEquipmentData = this.equipmentdata.find((eq:any) => eq.equipmentid === element.equipmentid);
    if (selectedEquipmentData) {
      element.equipmentlocation = selectedEquipmentData.location;
    }
  }
  onEquipmentChange(element: any) {
    const selectedEquipmentData = this.equipmentdata.find((eq:any) => eq.equipmentid === element.equipmentid);
    if (selectedEquipmentData) {
      element.equipmentlocation = selectedEquipmentData.location;
    }
  }
  onEmployeeChange(element: any) {
    const selectedEmployee = this.userdata.find((user:any) => user.employeeid === element.assignedto);
    if (selectedEmployee) {
      element.fullname = selectedEmployee.fullname || 'N/A';
      element.email = selectedEmployee.email || 'N/A';
      element.phone = selectedEmployee.phone || 'N/A';
    } else {
      element.fullname = 'N/A';
      element.email = 'N/A';
      element.phone = 'N/A';
    }
  }
  
  saveWorkOrder(user: any) {
  }
  deleteWorkOrder(id: string) {
  }
  getequipmentdata(): void {
    this.equipmentService.getSparePartsData().subscribe(
      (data) => {
        
        this.equipmentdata = data;
      },
      (error) => {

      }
    );
  }
  getuserData(): void {
    this.equipmentService.getuser().subscribe(
      (data) => {
  
        this.userdata = data;
      },
      (error) => {

      }
    );
  }
}