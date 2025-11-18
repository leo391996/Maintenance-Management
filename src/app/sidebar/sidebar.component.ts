import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { RouterModule } from '@angular/router';
import { OverviewComponent } from "../overview/overview.component";
import { ReportsComponent } from "../reports/reports.component";
import { DashboardComponent } from "../dashboard/dashboard.component";
import { UsermainComponent } from "../usermain/usermain.component";
import { EquipmentComponent } from "../equipment/equipment.component";
import { SparepartsComponent } from "../spareparts/spareparts.component";
import { SupplierComponent } from "../supplier/supplier.component";
import { WorkorderComponent } from "../workorder/workorder.component";
import { MatSnackBar } from '@angular/material/snack-bar';
import { MaintenanceService } from '../maintenance.service';
import { FormBuilder } from '@angular/forms';
import { CalendarComponent } from "../calendar/calendar.component";
import { Make1Component } from "../make1/make1.component";
import { ReportComponent } from '../report/report.component';
import { AssetdashboardComponent } from "../assetdashboard/assetdashboard.component";


@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, MatIconModule, RouterModule, OverviewComponent, DashboardComponent, UsermainComponent, EquipmentComponent, SparepartsComponent, SupplierComponent, WorkorderComponent, CalendarComponent, ReportComponent, Make1Component, AssetdashboardComponent],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent {
  userDesignation:any;
  isCollapsed = false;
  isUsermainOpen = false;
  isMaintenanceOpen = false;
  isAssetOpen = false;
  isMakeOpen = false;
  isMake1Open = false;
  activeComponent: string | null = 'calendar';
    constructor(private fb: FormBuilder,private equipmentService: MaintenanceService,
      private router: Router,private snackBar: MatSnackBar) {

    }
    ngOnInit(){
      this.userDesignation= sessionStorage.getItem('userDesignation');
}
  // Toggle Sidebar Collapse
  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }

  // Toggle Submenu Sections
  toggleSubmenu(menu: string) {
    switch (menu) {
      case 'usermain':
        this.isUsermainOpen = !this.isUsermainOpen;
        break;
      case 'maintenance':
        this.isMaintenanceOpen = !this.isMaintenanceOpen;
        break;
      case 'asset':
        this.isAssetOpen = !this.isAssetOpen;
        break;
      case 'make':
        this.isMakeOpen = !this.isMakeOpen;
        break;
        case 'make1':
          this.isMake1Open = !this.isMake1Open;
          break;
    }
  }

  // Load Component into Content Area
  loadComponent(componentName: string) {
    this.activeComponent = componentName;
  }
  onLogout() {
    localStorage.removeItem('login'); // Clear login status
    this.router.navigate(['/login']); // Redirect to login page
    this.showSnackBar('🔒 Successfully logged out!', 'success');
  }
  showSnackBar(message: string, type: 'success' | 'error') {
    this.snackBar.open(message, 'OK', {
      duration: 3000,
      panelClass: type === 'success' ? 'snackbar-success' : 'snackbar-error',
      horizontalPosition: 'center',
      verticalPosition: 'top',
    });
  }
  
}
