import {booleanAttribute, Component, computed, inject, input, model} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {type FormValueControl} from '@angular/forms/signals';
import {TranslocoPipe, TranslocoService} from '@jsverse/transloco';
import {AutoComplete} from '@openng/optimus-ui/autocomplete';
import {DatePicker} from '@openng/optimus-ui/datepicker';
import {InputText} from '@openng/optimus-ui/inputtext';
import {Select} from '@openng/optimus-ui/select';
import {Textarea} from '@openng/optimus-ui/textarea';

import {type MetadataFieldValue, type MetadataValueField} from '../../../../shared/metadata';
import {AuthorInputComponent} from '../author-input/author-input.component';
import {FacetSuggestionsDirective} from '../facet-suggestions.directive';

@Component({
  selector: 'app-metadata-field-input',
  imports: [AuthorInputComponent, AutoComplete, DatePicker, FacetSuggestionsDirective, FormsModule, InputText, Select, Textarea, TranslocoPipe],
  templateUrl: './metadata-field-input.component.html',
  styleUrl: './metadata-field-input.component.scss',
})
export class MetadataFieldInputComponent implements FormValueControl<MetadataFieldValue> {
  private readonly t = inject(TranslocoService);

  readonly field = input.required<MetadataValueField>();
  readonly value = model<MetadataFieldValue>(null);
  readonly disabled = input(false, {transform: booleanAttribute});
  readonly inputId = input<string>();
  readonly size = input<'small' | 'large'>();

  protected readonly names = computed(() => {
    const value = this.value();
    return Array.isArray(value) ? value : [];
  });

  protected readonly options = computed(() => {
    const field = this.field();
    if (field.kind !== 'enum') {
      return [
        {label: this.t.translate('metadata.editor.booleanUnknown'), value: null},
        {label: this.t.translate('metadata.editor.booleanYes'), value: true},
        {label: this.t.translate('metadata.editor.booleanNo'), value: false},
      ];
    }
    const labelKeys: Readonly<Record<string | number, string>> = field.labelKeys;
    return field.values.map(value => ({label: this.t.translate(labelKeys[value]), value}));
  });

  protected addTyped(event: Event): void {
    const input = event.target;
    if (!(input instanceof HTMLInputElement)) return;
    const name = input.value.trim();
    const names = this.names();
    if (name && !names.includes(name)) this.value.set([...names, name]);
    input.value = '';
  }

  protected keepFocus(event: Event): void {
    if (event.target instanceof Element && event.target.closest('.p-autocomplete-overlay')) event.preventDefault();
  }
}
