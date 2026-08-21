import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';

import { ConfirmDialogComponent } from './confirm-dialog/confirm-dialog.component';
import { QrDialogComponent } from './qr-dialog/qr-dialog.component';

export interface Product {
  id: number;
  productCode: string;
  name: string;
  price: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent {

  title = 'product-code';

  products: Product[] = [];

  productCode = '';

  private readonly productCodeRegex =
    /^[A-Z0-9]{5}(?:-[A-Z0-9]{5}){5}$/;

  constructor(
    private http: HttpClient,
    private dialog: MatDialog
  ) { }

  get isProductCodeValid(): boolean {
    return this.productCodeRegex.test(this.productCode);
  }

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {

    this.http
      .get<Product[]>('/api/Products')
      .subscribe({
        next: (data) => {
          this.products = data;
        },
        error: (error) => {
          console.error('Failed to load products:', error);
        }
      });
  }

  onProductCodeInput(event: Event): void {

    const input = event.target as HTMLInputElement;

    const raw = input.value
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .slice(0, 30);

    const groups = raw.match(/.{1,5}/g) ?? [];

    this.productCode = groups.join('-');

    input.value = this.productCode;
  }

  addProduct(): void {

    if (!this.isProductCodeValid) {
      return;
    }

    const product: Product = {
      id: 0,
      productCode: this.productCode,
      name: '',
      price: 0
    };

    this.http
      .post<Product>('/api/Products', product)
      .subscribe({
        next: (result) => {

          console.log('Product added:', result);

          this.products.push(result);

          this.productCode = '';
        },

        error: (error) => {
          console.error('Failed to add product:', error);
        }
      });
  }

  viewQr(product: Product): void {

    this.dialog.open(QrDialogComponent, {
      width: '360px',
      maxWidth: '90vw',
      maxHeight: '90vh',
      data: {
        productCode: product.productCode
      }
    });
  }

  deleteProduct(productCode: string): void {

    const dialogRef = this.dialog.open(
      ConfirmDialogComponent,
      {
        width: '400px',
        maxWidth: '90vw',
        data: {
          productCode: productCode
        }
      }
    );

    dialogRef.afterClosed().subscribe(
      (confirmed: boolean) => {

        // กด "ยกเลิก"
        if (!confirmed) {
          return;
        }

        // กด "ตกลง"
        this.http
          .delete(`/api/Products/${productCode}`)
          .subscribe({
            next: () => {

              // ลบออกจากตารางทันที
              this.products =
                this.products.filter(
                  x => x.productCode !== productCode
                );

            },

            error: (error) => {
              console.error(
                'Failed to delete product:',
                error
              );
            }
          });
      }
    );
  }
}