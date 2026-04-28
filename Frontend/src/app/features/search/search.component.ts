import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil, finalize } from 'rxjs';
import { SearchService } from '../../core/services/search.service';
import {
  AlgorithmId,
  AlgorithmInfo,
  FileContent,
  MultiFileSearchResult,
  SearchResult,
} from '../../core/models/search.models';

@Component({
  selector: 'app-search',
  templateUrl: './search.component.html',
  styleUrls: ['./search.component.scss'],
})
export class SearchComponent implements OnInit, OnDestroy {
  // ─── State ────────────────────────────────────────────────────────────────
  algorithms: AlgorithmInfo[] = [];
  selectedAlgorithm: AlgorithmId = 'kmp';
  pattern = '';
  textInput = '';
  uploadedFiles: FileContent[] = [];

  isLoading = false;
  isCompareLoading = false;
  errorMessage = '';

  searchResult: SearchResult | null = null;
  compareResults: SearchResult[] = [];
  multiFileResult: MultiFileSearchResult | null = null;

  activeTab: 'search' | 'compare' | 'files' = 'search';

  private destroy$ = new Subject<void>();

  constructor(private searchService: SearchService) {}

  ngOnInit(): void {
    this.loadAlgorithms();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadAlgorithms(): void {
    this.searchService
      .getAlgorithms()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => (this.algorithms = data),
        error: (err) => (this.errorMessage = this.friendlyError(err, 'Não foi possível carregar os algoritmos. Verifique se o backend está rodando.')),
      });
  }

  onExecute(): void {
    if (!this.isValid()) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.searchResult = null;

    this.searchService
      .execute({
        text: this.textInput,
        pattern: this.pattern,
        algorithm: this.selectedAlgorithm,
      })
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (result) => (this.searchResult = result),
        error: (err) => (this.errorMessage = this.friendlyError(err, 'Erro ao executar busca.')),
      });
  }

  onCompareAll(): void {
    if (!this.isValid()) return;

    this.isCompareLoading = true;
    this.errorMessage = '';
    this.compareResults = [];

    this.searchService
      .compareAll({
        text: this.textInput,
        pattern: this.pattern,
        algorithm: this.selectedAlgorithm,
      })
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.isCompareLoading = false))
      )
      .subscribe({
        next: (results) => {
          this.compareResults = results;
          this.activeTab = 'compare';
        },
        error: (err) => (this.errorMessage = this.friendlyError(err, 'Erro na comparação.')),
      });
  }

  onSearchFiles(): void {
    if (this.uploadedFiles.length === 0 || !this.pattern.trim()) return;

    this.isLoading = true;
    this.errorMessage = '';
    this.multiFileResult = null;

    this.searchService
      .multiFile({
        files: this.uploadedFiles,
        pattern: this.pattern,
        algorithm: this.selectedAlgorithm,
      })
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => (this.isLoading = false))
      )
      .subscribe({
        next: (result) => {
          this.multiFileResult = result;
          this.activeTab = 'files';
        },
        error: (err) => (this.errorMessage = this.friendlyError(err, 'Erro na busca em arquivos.')),
      });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    this.uploadedFiles = [];
    const files = Array.from(input.files);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.uploadedFiles.push({
          fileName: file.name,
          content: e.target?.result as string,
        });
        if (this.uploadedFiles.length === 1) {
          this.textInput = this.uploadedFiles[0].content.slice(0, 2000);
        }
      };
      reader.readAsText(file);
    });
  }

  // ─── Helpers ──────────────────────────────────────────────────────────────

  private friendlyError(err: unknown, fallback: string): string {
    if (typeof err === 'string') return err;
    if (err && typeof err === 'object') {
      const e = err as Record<string, unknown>;
      if (typeof e['error'] === 'string') return e['error'];
      if (e['status'] === 0) return 'Não foi possível conectar ao backend. Verifique se o servidor está rodando.';
      if (typeof e['message'] === 'string') return e['message'];
    }
    return fallback;
  }

  isValid(): boolean {
    return !!this.textInput.trim() && !!this.pattern.trim();
  }

  getAlgorithmInfo(): AlgorithmInfo | undefined {
    return this.algorithms.find((a) => a.id === this.selectedAlgorithm);
  }

  get compareWinner(): SearchResult | null {
    if (!this.compareResults.length) return null;
    return this.compareResults.reduce((a, b) =>
      a.totalComparisons < b.totalComparisons ? a : b
    );
  }

  setActiveTab(tab: typeof this.activeTab): void {
    this.activeTab = tab;
  }
}
