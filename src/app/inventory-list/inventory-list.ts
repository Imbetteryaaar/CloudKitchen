import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { InventoryService } from '../inventory';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inventory-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './inventory-list.html',
  styleUrl: './inventory-list.css'
})
export class InventoryList implements OnInit {
  inventory: any[] = [];
  stats: any;
  filterCategory = '';
  sortBy = 'ingredientName';
  order = 'asc';

  private modalService = inject(NgbModal);
  private inventoryService = inject(InventoryService);
  private router = inject(Router);

  ngOnInit() {
    this.loadInventory();
  }

  loadInventory() {
    this.inventoryService.getAllInventory({
      filterCategory: this.filterCategory,
      sortBy: this.sortBy,
      order: this.order
    }).subscribe({
      next: res => {
        this.inventory = res.items;
        this.stats = res.stats;
      },
      error: err => console.error('Error fetching inventory', err)
    });
  }

  confirmDelete(content: any, id: string) {
    const modalRef = this.modalService.open(content);
    modalRef.result
      .then(result => {
        if (result === 'yes') {
          this.inventoryService.deleteInventory(id).subscribe(() => this.loadInventory());
        }
      })
      .catch(() => {});
  }

  onEdit(id: string) {
    this.router.navigate(['/edit-inventory', id]);
  }

  onAdd() {
    this.router.navigate(['/add-inventory']);
  }

  toggleSort(field: string) {
    this.sortBy = field;
    this.order = this.order === 'asc' ? 'desc' : 'asc';
    this.loadInventory();
  }
}
