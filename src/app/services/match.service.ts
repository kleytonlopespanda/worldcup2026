import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Match } from '../models/match.model';

@Injectable({ providedIn: 'root' })
export class MatchService {

  private readonly baseUrl = 'http://localhost:8080/api/matches';

  constructor(private http: HttpClient) {}

  getAll(): Observable<Match[]> {
    return this.http.get<Match[]>(this.baseUrl);
  }

  getGrouped(): Observable<Record<string, Match[]>> {
    return this.http.get<Record<string, Match[]>>(`${this.baseUrl}/grouped`);
  }

  getByStage(stage: string): Observable<Match[]> {
    return this.http.get<Match[]>(`${this.baseUrl}/stage/${stage}`);
  }
}