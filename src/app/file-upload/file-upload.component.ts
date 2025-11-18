import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MaintenanceComponent } from '../maintenance/maintenance.component';
import { MaintenanceService } from '../maintenance.service';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-file-upload',
  imports: [],
  templateUrl: './file-upload.component.html',
  styleUrl: './file-upload.component.css'
})
export class FileUploadComponent {
  selectedFile: File | null = null;

  constructor(private http: HttpClient,
    public service:MaintenanceService,
    private dialogRef: MatDialogRef<FileUploadComponent>) {}

  onFileSelected(event: any): void {
    this.selectedFile = event.target.files[0];
  }
  upload(): void {
    if (!this.selectedFile) return;
  
    this.service.uploadFile(this.selectedFile).subscribe({
      next: (res) => {
        console.log('File uploaded:', res.url);
        this.service.GetFile();
        this.dialogRef.close(true);
      },
      error: (err) => {
        console.error('Upload error:', err);
        this.dialogRef.close(false);
      }
    });
  }
}