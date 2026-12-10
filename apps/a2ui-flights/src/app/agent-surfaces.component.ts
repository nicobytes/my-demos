import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { A2uiRendererService, SurfaceComponent } from '@a2ui/angular';

@Component({
  selector: 'app-agent-surfaces',
  imports: [SurfaceComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @for (surfaceId of surfaceIds(); track surfaceId) {
      <a2ui-v09-surface [surfaceId]="surfaceId" />
    }
  `,
})
export class AgentSurfacesComponent {
  private readonly renderer = inject(A2uiRendererService);
  readonly surfaceIds = signal<string[]>([]);

  constructor() {
    const sync = () =>
      this.surfaceIds.set([...this.renderer.surfaceGroup.surfacesMap.keys()]);
    const created = this.renderer.surfaceGroup.onSurfaceCreated.subscribe(sync);
    const deleted = this.renderer.surfaceGroup.onSurfaceDeleted.subscribe(sync);
    inject(DestroyRef).onDestroy(() => {
      created.unsubscribe();
      deleted.unsubscribe();
    });
  }
}
