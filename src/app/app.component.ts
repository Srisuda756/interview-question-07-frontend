import { Component, OnInit, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

interface Product {
  id: number;
  productCode: string;
  name: string;
  price: number;
  stock: number;
}

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {

  title = 'product-code';

  productCode = '';

  products: Product[] = [];

  private readonly http = inject(HttpClient);

  private readonly productCodeRegex =
    /^[A-Z0-9]{5}(?:-[A-Z0-9]{5}){5}$/;

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.http
      .get<Product[]>('/api/Products')
      .subscribe({
        next: (response) => {
          console.log('Products:', response);
          this.products = response;
        },
        error: (error) => {
          console.error('Failed to load products:', error);
        }
      });
  }

  get isProductCodeValid(): boolean {
    return this.productCodeRegex.test(this.productCode);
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
}