import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Recipe } from '../recipe';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-edit-recipe',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './edit-recipe.html',
  styleUrls: ['./edit-recipe.css']
})
export class EditRecipe implements OnInit {
  recipeId = '';
  title = '';
  chef = '';
  cuisineType = '';
  mealType = '';
  prepTime = 0;
  servings = 0;
  difficulty = 'Easy';
  ingredients: any[] = [];
  instructions: string[] = [];

  cuisineTypes = ['Italian', 'Asian', 'Mexican', 'American', 'French', 'Indian', 'Mediterranean', 'Other'];
  mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  errors: string[] = [];
  successMessage = '';

  constructor(
    private route: ActivatedRoute,
    private recipeService: Recipe,
    private router: Router
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.recipeId = id;
    this.recipeService.getRecipeById(id).subscribe({
      next: (data) => {
        this.title = data.title;
        this.chef = data.chef;
        this.cuisineType = data.cuisineType;
        this.mealType = data.mealType;
        this.prepTime = data.prepTime;
        this.servings = data.servings;
        this.difficulty = data.difficulty;
        this.ingredients = data.ingredients || [];
        this.instructions = data.instructions || [''];
      },
      error: (err) => console.error('Error loading recipe', err)
    });
  }

  addIngredient() {
    this.ingredients.push({ name: '', quantity: 0, unit: '' });
  }

  removeIngredient(index: number) {
    this.ingredients.splice(index, 1);
  }

  addInstruction() {
    this.instructions.push('');
  }

  removeInstruction(index: number) {
    this.instructions.splice(index, 1);
  }

  onUpdate() {
    this.errors = [];
    this.successMessage = '';

    const ingredientName = this.ingredients.map(i => i.name).join(',');
    const ingredientQuantity = this.ingredients.map(i => i.quantity).join(',');
    const ingredientUnit = this.ingredients.map(i => i.unit).join(',');
    const instructions = this.instructions.join(',');

    const updatedRecipe = {
      title: this.title,
      chef: this.chef,
      cuisineType: this.cuisineType,
      mealType: this.mealType,
      prepTime: this.prepTime,
      servings: this.servings,
      difficulty: this.difficulty,
      ingredientName,
      ingredientQuantity,
      ingredientUnit,
      instructions
    };

    this.recipeService.updateRecipe(this.recipeId, updatedRecipe).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.successMessage = res.message || 'Recipe updated successfully!';
          setTimeout(() => this.router.navigate(['/list-recipe']), 1000);
        }
      },
      error: (err) => {
        console.error('Error updating recipe', err);
        if (err.error?.errors) this.errors = err.error.errors;
        else this.errors = [err.error?.message || 'An unexpected error occurred'];
      }
    });
  }
}
