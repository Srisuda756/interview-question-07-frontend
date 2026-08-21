import { Component, inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';

@Component({
  selector: 'app-qr-dialog',
  standalone: true,
  templateUrl: './qr-dialog.component.html',
  styleUrl: './qr-dialog.component.css'
})
export class QrDialogComponent {
  private readonly dialogRef = inject(MatDialogRef<QrDialogComponent>);
  public readonly data = inject<{ productCode: string }>(MAT_DIALOG_DATA);

  close(): void {
    this.dialogRef.close();
  }
}