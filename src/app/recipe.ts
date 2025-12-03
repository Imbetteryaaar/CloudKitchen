import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

const httpOptions = {
  headers: new HttpHeaders({ 'Content-Type': 'application/json' })
};

@Injectable({
  providedIn: 'root'
})
export class Recipe {
  private baseUrl = '/api/34380884/recipes';

  constructor(private http: HttpClient) { }

  getRecipes(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}`);
  }

  getRecipeById(id: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/${id}`);
  }

  addRecipe(recipe: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/add`, recipe, httpOptions);
  }

  updateRecipe(id: string, recipe: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/update/${id}`, recipe, httpOptions);
  }

  deleteRecipe(id: string): Observable<any> {
    return this.http.delete(`${this.baseUrl}/delete/${id}`, httpOptions);
  }
}
