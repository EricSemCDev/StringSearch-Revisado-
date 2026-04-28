import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../api.config';
import {
  SearchCommand,
  MultiFileSearchCommand,
  SearchResult,
  MultiFileSearchResult,
  AlgorithmInfo,
} from '../models/search.models';

@Injectable({ providedIn: 'root' })
export class SearchService {
  private readonly base = API_CONFIG.BASE_URL;
  private readonly ep = API_CONFIG.ENDPOINTS.SEARCH;

  constructor(private http: HttpClient) {}

  // ─── POST /search/execute ─────────────────────────────────────────────────
  execute(command: SearchCommand): Observable<SearchResult> {
    return this.http.post<SearchResult>(
      `${this.base}${this.ep.EXECUTE}`,
      command
    );
  }

  // ─── POST /search/multi-file ──────────────────────────────────────────────
  multiFile(command: MultiFileSearchCommand): Observable<MultiFileSearchResult> {
    return this.http.post<MultiFileSearchResult>(
      `${this.base}${this.ep.MULTI_FILE}`,
      command
    );
  }

  // ─── POST /search/compare-all ─────────────────────────────────────────────
  compareAll(command: SearchCommand): Observable<SearchResult[]> {
    return this.http.post<SearchResult[]>(
      `${this.base}${this.ep.COMPARE_ALL}`,
      command
    );
  }

  // ─── GET /search/algorithms ───────────────────────────────────────────────
  getAlgorithms(): Observable<AlgorithmInfo[]> {
    return this.http.get<AlgorithmInfo[]>(
      `${this.base}${this.ep.ALGORITHMS}`
    );
  }
}
