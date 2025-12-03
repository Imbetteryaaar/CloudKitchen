import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AIService {
  private baseUrl = '/api/34380884/ai';

  constructor(private http: HttpClient) {}

  analyseRecipe(ingredients: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/analyse`, { ingredients });
  }
}
