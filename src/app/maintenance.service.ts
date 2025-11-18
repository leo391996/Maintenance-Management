import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class MaintenanceService {
  private workOrderUpdatedSource = new Subject<void>();
  workOrderUpdated$ = this.workOrderUpdatedSource.asObservable();
  private apiUrl = 'http://localhost:4000/api/user/equipment';
  private apiUrl1 = 'http://localhost:4000/api/user/spareparts';
  private apiUrl2 = 'http://localhost:4000/api/user/equipment';
  private apiUrl3 = 'http://localhost:4000/api/user/make';
  private apiUrl4 = 'http://localhost:4000/api/user/department';
  private apiUrl5 = 'http://localhost:4000/api/user/supplier';
  private apiUrl6 = 'http://localhost:4000/api/user/group';
  private apiUrl7 = 'http://localhost:4000/api/user/Register';
  private apiUrl8 = 'http://localhost:4000/api/user/workorders';
  private apiUrl9 = 'http://localhost:4000/api/user/newworkorder';
  private apiUrl10 = 'http://localhost:4000/api/user/login';
  private apiUrl11 = 'http://localhost:4000/api/user/designation';
  private uploadUrl = 'http://localhost:4000/api/user/upload';
  private apiUrl13 = 'http://localhost:4000/api/user/uploadedurl';
  private uploadedUrlSubject = new BehaviorSubject<string | null>(null);
  public uploadedUrl$ = this.uploadedUrlSubject.asObservable();
  private uploadedUrlEndpoint = 'http://localhost:4000/api/user/uploadedurl';
  getWorkOrders: any;
  constructor(private http: HttpClient,private router: Router) {}
  uploadFile(file: File): Observable<{ url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ url: string }>(this.uploadUrl, formData);
  }
  GetFile(): void {
    this.http.get<any>(this.uploadedUrlEndpoint).pipe(
      tap((res) => {
        console.log('Retrieved uploaded file URL:', res.url);
        this.uploadedUrlSubject.next(res.url);
      })
    ).subscribe({
      error: (err) => {
        console.error('Failed to retrieve uploaded URL:', err);
        this.uploadedUrlSubject.next(null);
      }
    });
  }
  
  postEquipment(data: any): Observable<any> {
       console.log(data)
    return this.http.post<any>(this.apiUrl, data);
  }
  postSpareparts(data: any): Observable<any> {
    return this.http.post<any>(this.apiUrl1, data);
  }
  getSparePartsData(): Observable<any> {
    return this.http.get<any>(this.apiUrl2);
  }
  postmake(data:any){
    return this.http.post<any>(this.apiUrl3, data);
  }
  postuser(data: any) {
    return this.http.post<any>(this.apiUrl7, data);
  }
  postdepartment(data:any){
    return this.http.post<any>(this.apiUrl4, data);
  }
  postdesignation(data:any){
    return this.http.post<any>(this.apiUrl11, data);
  }
  postsupplier(data:any){
    return this.http.post<any>(this.apiUrl5, data);
  }
  postgroup(data:any){
    return this.http.post<any>(this.apiUrl6, data);
  }
  postworkorder(data:any){
    return this.http.post<any>(this.apiUrl9, data);
  }
  getmake():Observable<any>{
    return this.http.get<any>(this.apiUrl3);
  }
  getdepartment(){
    return this.http.get<any>(this.apiUrl4);
  }
  getdesignation(){
    return this.http.get<any>(this.apiUrl11);
  }
  getsupplier(){
    return this.http.get<any>(this.apiUrl5);
  }
  getgroup(){
    return this.http.get<any>(this.apiUrl6);
  }
  getuser(){
    return this.http.get<any>(this.apiUrl7);
  }
  getspareparts(){
    return this.http.get<any>(this.apiUrl1);
  }
  getworkorder(){
    return this.http.get<any>(this.apiUrl8);
  }
  getWorkorderHistory(equipmentid: string): Observable<any[]> {
    return this.http.get<any[]>(`http://localhost:4000/api/user/history/${equipmentid}`);
  }
  updatemake(equipmentId: string, updatedData: any): Observable<any> {
    const url = `http://localhost:4000/api/user/makeupdate/${equipmentId}`;
    return this.http.put<any>(url, updatedData);
  }
  updatedepartment(equipmentId: string, updatedData: any): Observable<any> { 
    const url = `http://localhost:4000/api/user/departmentupdate/${equipmentId}`; 
    return this.http.put<any>(url, updatedData);
  }
  updatedesignation(equipmentId: string, updatedData: any): Observable<any> {
    const url = `http://localhost:4000/api/user/designationupdate/${equipmentId}`; 
    return this.http.put<any>(url, updatedData);
  }
  updatesupplier(equipmentId: string, updatedData: any): Observable<any> {
    const url = `http://localhost:4000/api/user/supplierupdate/${equipmentId}`;
    return this.http.put<any>(url, updatedData);
  }
  updategroup(equipmentId: string, updatedData: any): Observable<any> {
    const url = `http://localhost:4000/api/user/groupupdate/${equipmentId}`; 
    return this.http.put<any>(url, updatedData);
  }
  updateUser(equipmentId: string, updatedData: any): Observable<any> {
    const url = `http://localhost:4000/api/user/userupdate/${equipmentId}`;
    return this.http.put<any>(url, updatedData);
  }
  deleteEquipment(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/makedelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
  deletedepartment(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/departmentdelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
  deletedesignation(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/designationtdelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
  deletesupplier(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/supplierdelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
  deletegroup(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/groupdelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
  deleteUser(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/userdelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
  updatequipment(equipmentId: string, updatedData: any): Observable<any> {
    const url = `http://localhost:4000/api/user/equipmentupdate/${equipmentId}`;
    return this.http.put<any>(url, updatedData);
  }
  deletequipment(equipmentId: string): Observable<any> {
    const url = `http://localhost:4000/api/user/equipmentdelete/${equipmentId}`;
    return this.http.delete<any>(url);
  }
   updateSparePart(id: string, updatedData: any): Observable<any> {
    const apiUrl = `http://localhost:4000/api/user/sparepartsupdate/${id}`;
    return this.http.put(apiUrl, updatedData);
  }
  deleteSparePart(id: string): Observable<any> {
    const apiUrl = `http://localhost:4000/api/user/sparepartsdelete/${id}`;
    return this.http.delete(apiUrl);
  }
  async loginform(formData: any): Promise<any> {
    try {
      console.log('Raw formData:', formData);
      const formattedData = {
        email: formData.email,
        password: formData.password,  
      };
  
      console.log('Formatted data:', formattedData);
      const response = await this.http
        .post<any>(this.apiUrl10, formattedData, {
          headers: {
            'Content-Type': 'application/json'
          }
        })
        .toPromise();
         console.log('credencial details',response)
         sessionStorage.setItem('userEmail', response.employee.email);
         sessionStorage.setItem('userEmployeeid', response.employee.employeeid);
         sessionStorage.setItem('userDesignation', response.employee.designation);
         sessionStorage.setItem('userDepartment', response.employee.department);
         sessionStorage.setItem('userFullname', response.employee.fullname);
      return response;
    } catch (error: any) {
      console.error('Error during login:', error);
      throw error;
    }
  }
  updateWorkOrder(workOrderId: string, formData: any): Observable<any> {
            console.log(workOrderId)
            console.log(formData)
            const url = `${this.apiUrl8}/${workOrderId}`;
            return this.http.put<any>(url, formData);
  }
  getManualByModelNo(modelno: string): Observable<any> {
    return this.http.get<any>(`http://localhost:4000/api/user/manual/${modelno.trim()}`);
  }
  notifyWorkOrderUpdated() {
    this.workOrderUpdatedSource.next();
  }     
}