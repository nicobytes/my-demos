import { Component, inject, input, output } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

import { RecentDocument } from '../../models/compare.model';
import { RecentDocumentsService } from '../../services/recent-documents';
import { Dropzone } from './dropzone';

@Component({
  selector: 'app-recent-sidebar',
  imports: [RouterLink, RouterLinkActive, Dropzone],
  template: `
    <aside class="sidebar" aria-label="Recent documents">
      <a routerLink="/" class="sidebar__brand" aria-label="Go to home">
        <p class="sidebar__eyebrow">PDF → Markdown</p>
        <span class="sidebar__title">Parse dual</span>
      </a>

      <div class="sidebar__drop">
        <app-dropzone [compact]="true" (fileSelected)="onFilePicked($event)" />
      </div>

      <section class="recent" aria-labelledby="recent-heading">
        <h2 id="recent-heading" class="recent__heading">Recent documents</h2>

        @if (items().length === 0) {
          <p class="recent__empty">No recent documents yet.</p>
        } @else {
          <ul class="recent__list">
            @for (item of items(); track item.id) {
              <li class="recent__row">
                <a
                  class="recent__item"
                  [routerLink]="['/compare', item.id]"
                  routerLinkActive="recent__item--active"
                >
                  <span class="recent__rail" aria-hidden="true"></span>
                  <span class="recent__body">
                    <span class="recent__name" [title]="item.fileName">{{
                      displayName(item.fileName)
                    }}</span>
                    <span class="recent__meta">
                      <span class="recent__ext">{{ fileExt(item.fileName) }}</span>
                      <span class="recent__dot" aria-hidden="true"></span>
                      <span class="recent__time">{{ relativeTime(item.savedAt) }}</span>
                    </span>
                  </span>
                </a>
                <button
                  type="button"
                  class="recent__delete"
                  [attr.aria-label]="'Remove ' + item.fileName"
                  (click)="removeItem($event, item.id)"
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                    <path
                      d="M2.5 2.5l7 7M9.5 2.5l-7 7"
                      stroke="currentColor"
                      stroke-width="1.4"
                      stroke-linecap="round"
                    />
                  </svg>
                </button>
              </li>
            }
          </ul>
        }
      </section>
    </aside>
  `,
  styles: `
    :host {
      display: block;
      width: 240px;
      height: 100dvh;
      max-height: 100dvh;
      z-index: 5;
    }

    .sidebar {
      display: flex;
      flex-direction: column;
      gap: 0.85rem;
      height: 100%;
      max-height: 100dvh;
      padding: 1.35rem 1rem 1.5rem;
      overflow-y: auto;
      border-right: 1px solid var(--line);
      background:
        linear-gradient(180deg, color-mix(in srgb, var(--panel) 92%, #182338), var(--ink));
    }

    .sidebar__drop {
      flex: 0 0 auto;
      margin: 0.15rem 0.1rem 0.35rem;
    }

    .sidebar__brand {
      display: grid;
      gap: 0.25rem;
      padding: 0.35rem;
      margin: 0 0 0.25rem;
      border: 1px solid transparent;
      border-radius: 0.55rem;
      background: transparent;
      color: inherit;
      text-align: left;
      text-decoration: none;
      cursor: pointer;
    }

    .sidebar__brand:hover,
    .sidebar__brand:focus-visible {
      border-color: color-mix(in srgb, var(--accent) 30%, transparent);
      background: color-mix(in srgb, var(--accent) 8%, transparent);
      outline: none;
    }

    .sidebar__eyebrow {
      margin: 0;
      color: var(--mist);
      font-size: 0.7rem;
      font-weight: 650;
      letter-spacing: 0.14em;
      text-transform: uppercase;
    }

    .sidebar__title {
      margin: 0;
      font-size: 1.45rem;
      font-weight: 700;
      letter-spacing: -0.04em;
      color: var(--paper);
    }

    .recent {
      display: flex;
      flex-direction: column;
      gap: 0.55rem;
      min-height: 0;
      flex: 1;
    }

    .recent__heading {
      margin: 0;
      padding: 0 0.2rem;
      color: color-mix(in srgb, var(--mist) 78%, transparent);
      font-family: var(--font-mono);
      font-size: 0.62rem;
      font-weight: 500;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }

    .recent__empty {
      margin: 0;
      padding: 0.2rem 0.35rem;
      color: color-mix(in srgb, var(--mist) 80%, transparent);
      font-size: 0.78rem;
      line-height: 1.4;
    }

    .recent__list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 0.2rem;
      overflow: auto;
    }

    .recent__row {
      position: relative;
    }

    .recent__item {
      position: relative;
      display: grid;
      grid-template-columns: 3px minmax(0, 1fr);
      gap: 0.7rem;
      min-height: 3.1rem;
      padding: 0.55rem 2rem 0.55rem 0.55rem;
      border: 1px solid transparent;
      border-radius: 0.35rem;
      background: transparent;
      color: var(--mist);
      text-decoration: none;
      cursor: pointer;
      transition:
        background 160ms ease,
        border-color 160ms ease,
        color 160ms ease;
    }

    .recent__rail {
      width: 3px;
      border-radius: 999px;
      background: transparent;
      transition:
        background 160ms ease,
        box-shadow 160ms ease;
    }

    .recent__body {
      min-width: 0;
      display: grid;
      align-content: center;
      gap: 0.2rem;
    }

    .recent__name {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: color-mix(in srgb, var(--paper) 82%, var(--mist));
      font-family: var(--font-mono);
      font-size: 0.78rem;
      font-weight: 500;
      letter-spacing: -0.02em;
      line-height: 1.25;
    }

    .recent__meta {
      display: flex;
      align-items: center;
      gap: 0.35rem;
      min-width: 0;
      font-family: var(--font-mono);
      font-size: 0.62rem;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: color-mix(in srgb, var(--mist) 72%, transparent);
    }

    .recent__ext {
      color: color-mix(in srgb, var(--accent) 70%, var(--mist));
    }

    .recent__dot {
      width: 3px;
      height: 3px;
      border-radius: 50%;
      background: color-mix(in srgb, var(--mist) 55%, transparent);
    }

    .recent__time {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .recent__delete {
      position: absolute;
      top: 50%;
      right: 0.35rem;
      z-index: 1;
      display: inline-grid;
      place-items: center;
      width: 1.55rem;
      height: 1.55rem;
      margin: 0;
      padding: 0;
      border: 0;
      border-radius: 0.3rem;
      background: transparent;
      color: var(--mist);
      cursor: pointer;
      opacity: 0;
      transform: translateY(-50%);
      transition:
        opacity 140ms ease,
        color 140ms ease,
        background 140ms ease;
    }

    .recent__row:hover .recent__item,
    .recent__item:focus-visible {
      color: var(--paper);
      background: color-mix(in srgb, var(--panel) 55%, transparent);
      border-color: color-mix(in srgb, var(--line) 80%, transparent);
      outline: none;
    }

    .recent__row:hover .recent__rail,
    .recent__item:focus-visible .recent__rail {
      background: color-mix(in srgb, var(--accent) 45%, var(--line));
    }

    .recent__row:hover .recent__name,
    .recent__item:focus-visible .recent__name {
      color: var(--paper);
    }

    .recent__row:hover .recent__delete,
    .recent__row:focus-within .recent__delete {
      opacity: 0.75;
    }

    .recent__item--active {
      background: color-mix(in srgb, var(--accent) 12%, var(--panel));
      border-color: color-mix(in srgb, var(--accent) 38%, var(--line));
      box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent) 10%, transparent);
    }

    .recent__item--active .recent__rail {
      background: var(--accent);
      box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 45%, transparent);
    }

    .recent__item--active .recent__name {
      color: var(--paper);
    }

    .recent__item--active .recent__meta {
      color: color-mix(in srgb, var(--paper) 48%, var(--mist));
    }

    .recent__item--active .recent__ext {
      color: color-mix(in srgb, var(--accent) 85%, var(--paper));
    }

    .recent__delete:hover,
    .recent__delete:focus-visible {
      opacity: 1;
      color: #ffb0b0;
      background: color-mix(in srgb, #ff5c5c 16%, transparent);
      outline: none;
    }

    @media (hover: none) {
      .recent__delete {
        opacity: 0.65;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .recent__item,
      .recent__rail,
      .recent__delete {
        transition: none;
      }
    }

    @media (max-width: 899px) {
      :host {
        width: 100%;
        height: auto;
        max-height: none;
      }

      .sidebar {
        max-height: none;
        overflow: visible;
        border-right: 0;
        border-bottom: 1px solid var(--line);
        padding-bottom: 1rem;
      }

      .recent__list {
        flex-direction: row;
        overflow-x: auto;
        gap: 0.35rem;
        padding-bottom: 0.15rem;
      }

      .recent__row {
        flex: 0 0 auto;
        width: 13.5rem;
      }

      .recent__delete {
        opacity: 0.7;
      }
    }
  `,
})
export class RecentSidebar {
  private readonly recentDocs = inject(RecentDocumentsService);
  private readonly router = inject(Router);

  readonly items = input.required<RecentDocument[]>();
  readonly fileSelected = output<File>();

  protected onFilePicked(file: File): void {
    this.fileSelected.emit(file);
  }

  protected removeItem(event: Event, id: string): void {
    event.preventDefault();
    event.stopPropagation();
    this.recentDocs.remove(id);
    if (this.router.url.startsWith(`/compare/${id}`)) {
      void this.router.navigateByUrl('/');
    }
  }

  protected displayName(fileName: string): string {
    const trimmed = fileName.trim();
    const dot = trimmed.lastIndexOf('.');
    if (dot <= 0) {
      return trimmed;
    }
    return trimmed.slice(0, dot);
  }

  protected fileExt(fileName: string): string {
    const trimmed = fileName.trim();
    const dot = trimmed.lastIndexOf('.');
    if (dot <= 0 || dot === trimmed.length - 1) {
      return 'file';
    }
    return trimmed.slice(dot + 1).toLowerCase();
  }

  protected relativeTime(savedAt: number): string {
    const deltaSec = Math.max(0, Math.floor((Date.now() - savedAt) / 1000));
    if (deltaSec < 45) {
      return 'just now';
    }
    const minutes = Math.floor(deltaSec / 60);
    if (minutes < 60) {
      return `${minutes}m ago`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 48) {
      return `${hours}h ago`;
    }
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }
}
