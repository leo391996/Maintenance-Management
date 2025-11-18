import { Routes } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { MaintenanceComponent } from './maintenance/maintenance.component';
import { OverviewComponent } from './overview/overview.component';
import { ReportsComponent } from './reports/reports.component';
import { AssetComponent } from './asset/asset.component';
import { EquipmentComponent } from './equipment/equipment.component';
import { SparepartsComponent } from './spareparts/spareparts.component';
import { SupplierComponent } from './supplier/supplier.component';
import { MakeComponent } from './make/make.component';
import { UserComponent } from './user/user.component';
import { RegistrationComponent } from './registration/registration.component';
import { UsermainComponent } from './usermain/usermain.component';
import { WorkorderComponent } from './workorder/workorder.component';
import { LoginComponent } from './login/login.component';
import { MainComponent } from './main/main.component';
import { SidebarComponent } from './sidebar/sidebar.component';
import { AppComponent } from './app.component';
import { AuthGuard } from './auth.guard';
import { CalendarComponent } from './calendar/calendar.component';
import { FileUploadComponent } from './file-upload/file-upload.component';
import { ReportComponent } from './report/report.component';
import { AssetdashboardComponent } from './assetdashboard/assetdashboard.component';
export const routes: Routes = [
  { path: 'dashboard', component: DashboardComponent,canActivate:[AuthGuard]},
  { path: 'calendar', component: CalendarComponent,canActivate:[AuthGuard] },
  { path: 'report', component: ReportComponent,canActivate:[AuthGuard] },
  { 
    path: 'maintenance', 
    component: MaintenanceComponent, 
    children: [
      { path: 'overview', component: OverviewComponent,canActivate:[AuthGuard] },
      { path: 'reports', component: ReportsComponent,canActivate:[AuthGuard] }
    ] 
  },
  { 
    path: 'asset', 
    component: AssetComponent, 
    children: [
      { path: 'equipment', component: EquipmentComponent,canActivate:[AuthGuard] },
      { path: 'spareparts', component: SparepartsComponent ,canActivate:[AuthGuard]},
      { path: 'file-upload', component: FileUploadComponent ,canActivate:[AuthGuard]},
      { path: 'AssetDashboard', component: AssetdashboardComponent ,canActivate:[AuthGuard]}
    ] 
  },
  { 
    path: 'make', 
    component: MakeComponent, 
    children: [
      { path: 'supplier', component: SupplierComponent,canActivate:[AuthGuard] }
    ] 
  },
  { 
    path: 'user', component: RegistrationComponent, 
    children: [
      { path: 'usermain', component: UsermainComponent,canActivate:[AuthGuard] },
    ] 
  },
  { path: 'app', component: SidebarComponent},
  { path: 'login', component: LoginComponent },
  { path: '', redirectTo: 'login', pathMatch: 'full' }, // Default Route
  { path: '**', redirectTo: 'login', pathMatch: 'full' }
];
