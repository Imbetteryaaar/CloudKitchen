import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { AIService } from '../ai.service';
import { TranslateService } from '../translate.service';
import { TextSpeech } from '../text-speech'; 
import { Recipe } from '../recipe';

@Component({
  selector: 'app-view-recipe',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './view-recipe.html',
  styleUrls: ['./view-recipe.css']
})
export class ViewRecipe implements OnInit {
  recipe: any;
  aiResult: any = null;
  translated: any = null;
  loading = false;
  translating = false;
  ttsLoading = false;
  audioUrl: string | null = null;

  selectedLang = 'es'; 

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private aiService = inject(AIService);
  private translateService = inject(TranslateService);
  private ttsService = inject(TextSpeech); 

  constructor(private recipeService: Recipe) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id')!;
    this.recipeService.getRecipeById(id).subscribe({
      next: (data) => (this.recipe = data),
      error: (err) => console.error('Error loading recipe', err),
    });
  }

  analyseHealth() {
    if (!this.recipe?.ingredients?.length) return;

    const ingredients = this.recipe.ingredients
      .map((ing: any) => `${ing.quantity} ${ing.unit} ${ing.name}`)
      .join(', ');

    this.loading = true;
    this.aiService.analyseRecipe(ingredients).subscribe({
      next: (res) => {
        this.aiResult = res.analysis;
        this.loading = false;
      },
      error: (err) => {
        console.error('AI analysis failed', err);
        this.loading = false;
      },
    });
  }

  translateRecipe() {
    if (!this.recipe) return;

    const data = {
      title: this.recipe.title,
      instructions: this.recipe.instructions,
      ingredients: this.recipe.ingredients,
      targetLanguage: this.selectedLang,
    };

    this.translating = true;
    this.translateService.translateRecipe(data).subscribe({
      next: (res) => {
        this.translating = false;
        if (res.success && res.translations) {
          const [tTitle, tInstructions, tIngredients] = res.translations;
          this.translated = {
            title: tTitle,
            instructions: tInstructions.split('\n'),
            ingredients: tIngredients.split(', '),
          };
        }
      },
      error: (err) => {
        console.error('Translation failed:', err);
        this.translating = false;
      },
    });
  }

  playInstructions() {
    if (!this.recipe?.instructions?.length) return;

    const text = this.recipe.instructions.join('. ');
    this.ttsLoading = true;
    this.audioUrl = null;

    this.ttsService.sendText(text);

    this.ttsService.onResult().subscribe((res) => {
      this.ttsLoading = false;
      if (res.success) {
        this.audioUrl = 'http://localhost:8080/34380884/audio' + res.url;
      } else {
        alert('Text-to-Speech failed: ' + res.error);
      }
    });
  }

  goBack() {
    this.router.navigate(['/list-recipe']);
  }
}
