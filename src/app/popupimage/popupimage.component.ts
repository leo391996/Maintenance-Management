import { Component, Inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';


@Component({
  selector: 'app-popupimage',
  imports: [MatIconModule],
  templateUrl: './popupimage.component.html',
  styleUrl: './popupimage.component.css'
})
export class PopupimageComponent {
  constructor(
    @Inject(MAT_DIALOG_DATA) public data: { imageUrl: string },
    private dialogRef: MatDialogRef<PopupimageComponent>
  ) {}

  closeDialog(): void {
    this.dialogRef.close();
  }
}
