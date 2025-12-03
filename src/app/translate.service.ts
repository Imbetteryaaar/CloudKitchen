import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TranslateService {
  private baseUrl = '/api/34380884/translate';

  constructor(private http: HttpClient) {}

  translateRecipe(data: any): Observable<any> {
    return this.http.post(this.baseUrl, data);
  }
}
