import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { InventoryService } from '../inventory';

@Component({
  selector: 'app-add-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './add-inventory.html',
  styleUrl: './add-inventory.css'
})
export class AddInventory {
  model: any = {};
  errorMessages: string[] = [];
  successMessage = '';

  private inventoryService = inject(InventoryService);
  private router = inject(Router);

  onSubmit(form: any) {
    this.errorMessages = [];
    this.successMessage = '';

    if (form.valid) {
      this.inventoryService.addInventory(this.model).subscribe({
        next: (res) => {
          if (res.success) {
            this.successMessage = res.message || 'Item added successfully!';
            setTimeout(() => this.router.navigate(['/inventory-list']), 1200);
          }
        },
        error: (err) => {
          console.error('Add failed', err);
          if (err.error?.errors) this.errorMessages = err.error.errors;
          else if (err.error?.message) this.errorMessages = [err.error.message];
          else this.errorMessages = ['Unexpected error while saving item.'];
        }
      });
    } else {
      this.errorMessages.push('Please fill out all required fields correctly.');
    }
  }
}
