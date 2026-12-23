import {CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray} from '@angular/cdk/drag-drop';
import {booleanAttribute, Component, input, model, signal} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {AutoComplete} from '@openng/optimus-ui/autocomplete';

import {FacetSuggestionsDirective} from '../facet-suggestions.directive';

@Component({
  selector: 'app-author-input',
  imports: [AutoComplete, CdkDrag, CdkDropList, FacetSuggestionsDirective, FormsModule],
  templateUrl: './author-input.component.html',
  styleUrl: './author-input.component.scss',
})
export class AuthorInputComponent {
  readonly value = model<string[]>([]);
  readonly disabled = input(false, {transform: booleanAttribute});
  readonly inputId = input<string>();
  readonly size = input<'small' | 'large'>();

  protected readonly draft = signal<string | null>('');

  private add(author: string): void {
    const name = author.trim();
    if (name && !this.value().includes(name)) {
      this.value.update(authors => [...authors, name]);
    }
  }

  protected addDraft(): void {
    this.add(this.draft() ?? '');
    this.draft.set('');
  }

  protected addSuggestion(author: string): void {
    this.add(author);
    setTimeout(() => this.draft.set(''));
  }

  protected keepFocus(event: Event): void {
    if (!(event.target instanceof HTMLInputElement)) event.preventDefault();
  }

  protected remove(index: number): void {
    this.value.update(authors => authors.filter((_, i) => i !== index));
  }

  protected reorder({previousIndex, currentIndex}: CdkDragDrop<string[]>): void {
    const authors = [...this.value()];
    moveItemInArray(authors, previousIndex, currentIndex);
    this.value.set(authors);
  }
}
