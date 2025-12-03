import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Recipe } from '../recipe';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-list-recipe',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './list-recipe.html',
  styleUrl: './list-recipe.css'
})
export class ListRecipe implements OnInit {
  recipes: any[] = [];

  constructor(private recipeService: Recipe, private router: Router) { }

  ngOnInit() {
    this.loadRecipes();
  }

  loadRecipes() {
    this.recipeService.getRecipes().subscribe({
      next: (data) => (this.recipes = data),
      error: (err) => console.error('Error fetching recipes', err)
    });
  }

  onView(id: string) {
    this.router.navigate(['/view-recipe', id]);
  }

  onEdit(id: string) {
    this.router.navigate(['/edit-recipe', id]);
  }

  onDelete(id: string) {
    this.router.navigate(['/delete-recipe', id]);
  }
}
