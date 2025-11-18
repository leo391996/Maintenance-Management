import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ManualService {
  constructor(private http: HttpClient) {}


searchManual(modelNo: string): Observable<{ url: string }> {
  return this.http.get<{ url: string }>(`http://localhost:4000/api/upload/search?modelno=${modelNo}`);
  
}

}
