import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Recipe } from '../recipe';

@Component({
  selector: 'app-delete-recipe',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './delete-recipe.html',
  styleUrl: './delete-recipe.css'
})
export class DeleteRecipe implements OnInit {
  recipeId = '';

  private modalService = inject(NgbModal);

  constructor(
    private route: ActivatedRoute,
    private recipeService: Recipe,
    private router: Router
  ) {}

  ngOnInit() {
    this.recipeId = this.route.snapshot.paramMap.get('id')!;
  }

  openConfirmationDialog(content: any) {
    const modalRef = this.modalService.open(content, {
      backdrop: 'static',
      centered: true,
      ariaLabelledBy: 'modal-basic-title'
    });

    modalRef.result
      .then((result) => {
        if (result === 'yes') this.deleteRecipe();
      })
      .catch(() => {});
  }

  private deleteRecipe() {
    this.recipeService.deleteRecipe(this.recipeId).subscribe({
      next: () => this.router.navigate(['/list-recipe']),
      error: (err) => console.error('Error deleting recipe', err)
    });
  }

  goBack() {
    this.router.navigate(['/list-recipe']);
  }
}
