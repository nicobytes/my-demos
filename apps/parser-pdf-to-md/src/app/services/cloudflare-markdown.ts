import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';

import { ParseResult } from '../models/compare.model';

@Service()
export class CloudflareMarkdownService {
  private readonly http = inject(HttpClient);

  convert(file: File): Promise<ParseResult> {
    const body = new FormData();
    body.append('files', file, file.name);

    return firstValueFrom(this.http.post<ParseResult>('/api/tomarkdown', body));
  }
}
