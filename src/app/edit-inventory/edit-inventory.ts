import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InventoryService } from '../inventory';

@Component({
  selector: 'app-edit-inventory',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './edit-inventory.html',
  styleUrl: './edit-inventory.css'
})
export class EditInventory implements OnInit {
  model: any = {};
  id!: string;

  errors: string[] = [];
  successMessage = '';
  today: Date = new Date();

  constructor(
    private route: ActivatedRoute,
    public router: Router,
    private inventoryService: InventoryService
  ) {}

  ngOnInit() {
    this.id = this.route.snapshot.paramMap.get('id')!;
    this.inventoryService.getInventoryById(this.id).subscribe({
  next: res => {
    this.model = res.item;

    if (this.model.purchaseDate)
      this.model.purchaseDate = this.model.purchaseDate.split('T')[0];
    if (this.model.expirationDate)
      this.model.expirationDate = this.model.expirationDate.split('T')[0];
  },
  error: err => console.error('Error fetching item', err)
});

  }

  onSubmit(form: any) {
    this.errors = [];
    this.successMessage = '';

    if (form.valid) {
      this.inventoryService.updateInventory(this.id, this.model).subscribe({
        next: res => {
          if (res.success) {
            this.successMessage = res.message || 'Inventory item updated successfully!';
            setTimeout(() => this.router.navigate(['/inventory-list']), 1000);
          }
        },
        error: err => {
          console.error('Update error:', err);
          if (err.error?.errors) this.errors = err.error.errors;
          else this.errors = [err.error?.message || 'Unexpected error'];
        }
      });
    } else {
      this.errors.push('Please fill all required fields correctly.');
    }
  }
}
