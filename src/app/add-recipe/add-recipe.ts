import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Recipe } from '../recipe';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth';

@Component({
  selector: 'app-add-recipe',
  standalone: true,
  imports: [FormsModule, CommonModule],
  templateUrl: './add-recipe.html',
  styleUrls: ['./add-recipe.css']
})
export class AddRecipe {
  title = '';
  chef = '';
  cuisineType = '';
  mealType = '';
  prepTime = 0;
  servings = 0;
  difficulty = 'Easy';
  ingredients = [{ name: '', quantity: 0, unit: '' }];
  instructions = [''];

  cuisineTypes = ['Italian', 'Asian', 'Mexican', 'American', 'French', 'Indian', 'Mediterranean', 'Other'];
  mealTypes = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  errors: string[] = [];
  successMessage = '';

  constructor(
    private recipeService: Recipe,
    private authService: AuthService,
    private router: Router
  ) {}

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

  trackByIndex(index: number): number {
  return index;
}


  onSave() {
    this.errors = [];
    this.successMessage = '';

    const currentUser = this.authService.getCurrentUser();

    const ingredientName = this.ingredients.map(i => i.name).join(',');
    const ingredientQuantity = this.ingredients.map(i => i.quantity).join(',');
    const ingredientUnit = this.ingredients.map(i => i.unit).join(',');
    const instructionText = this.instructions.join(',');

    const newRecipe = {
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
      instructions: instructionText,
      userId: currentUser?.userId || 'U-00001'
    };

    this.recipeService.addRecipe(newRecipe).subscribe({
      next: (res: any) => {
        if (res.success) {
          this.successMessage = res.message || 'Recipe added successfully!';
          setTimeout(() => this.router.navigate(['/list-recipe']), 1000);
        }
      },
      error: (err) => {
        console.error('Error adding recipe:', err);
        if (err.error?.errors) this.errors = err.error.errors;
        else this.errors = [err.error?.message || 'An unexpected error occurred'];
      }
    });
  }
}
