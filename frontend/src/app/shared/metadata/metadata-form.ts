import {FormControl, FormRecord} from '@angular/forms';

import type {BookMetadata} from '../../features/book/model/book.model';
import {COMIC_METADATA_FIELDS, METADATA_FIELDS, METADATA_VALUE_FIELDS, type MetadataClearFlags, type MetadataField, type MetadataValueField} from './metadata-fields';

export type MetadataFieldValue = string | number | boolean | string[] | null | undefined;
export type MetadataForm = FormRecord<FormControl<MetadataFieldValue>>;

export function metadataFieldValue(metadata: BookMetadata | undefined, field: MetadataValueField): MetadataFieldValue {
  if (field.model === 'comic') return metadata?.comicMetadata?.[field.name];
  return metadata?.[field.name];
}

function isMetadataFieldLocked(metadata: BookMetadata | undefined, field: MetadataField): boolean {
  if (field.model === 'comic') return metadata?.comicMetadata?.[field.lockName] ?? false;
  return metadata?.[field.lockName] ?? false;
}

export function isMetadataValueEmpty(value: MetadataFieldValue): boolean {
  return value === null || value === undefined || value === '' || (Array.isArray(value) && value.length === 0);
}

export function hasMetadataValue(metadata: BookMetadata | undefined, fields: readonly MetadataValueField[]): boolean {
  return fields.some(field => !isMetadataValueEmpty(metadataFieldValue(metadata, field)));
}

export function hasComicMetadata(metadata: BookMetadata | undefined): boolean {
  return hasMetadataValue(metadata, COMIC_METADATA_FIELDS);
}

export function createMetadataForm(metadata?: BookMetadata): MetadataForm {
  return new FormRecord(Object.fromEntries(
    Object.entries(toMetadataFormValue(metadata)).map(([name, value]) => [name, new FormControl(value)]),
  ));
}

export function toMetadataFormValue(metadata: BookMetadata | undefined) {
  return Object.fromEntries([
    ...METADATA_VALUE_FIELDS.map(field => [field.name, toControlValue(metadata, field)] as const),
    ...METADATA_FIELDS.map(field => [field.lockName, isMetadataFieldLocked(metadata, field)] as const),
  ]);
}

export function setMetadataFormFields(form: MetadataForm, metadata: BookMetadata | undefined, fields: readonly MetadataValueField[]): void {
  form.patchValue(Object.fromEntries(fields.map(field => [field.name, toControlValue(metadata, field)])));
}

export function copyableMetadataFields(form: MetadataForm, metadata: BookMetadata): readonly MetadataValueField[] {
  return METADATA_VALUE_FIELDS.filter(field =>
    !form.controls[field.lockName].value && !isMetadataValueEmpty(metadataFieldValue(metadata, field)));
}

export function missingMetadataFields(form: MetadataForm, metadata: BookMetadata): readonly MetadataValueField[] {
  return copyableMetadataFields(form, metadata).filter(field => isMetadataValueEmpty(form.controls[field.name].value));
}

export function isMetadataFieldDifferent(form: MetadataForm, metadata: BookMetadata, field: MetadataValueField): boolean {
  return toComparable(form.controls[field.name].value, field) !== toComparable(metadataFieldValue(metadata, field), field);
}

export function setAllMetadataLocks(form: MetadataForm, locked: boolean): void {
  form.patchValue(Object.fromEntries(METADATA_FIELDS.map(field => [field.lockName, locked])));
}

export function resetMetadataLocks(form: MetadataForm, metadata: BookMetadata): void {
  form.patchValue(Object.fromEntries(METADATA_FIELDS.map(field => [field.lockName, isMetadataFieldLocked(metadata, field)])));
}

export function toBookMetadata(form: MetadataForm): Partial<BookMetadata> {
  const formValue = form.getRawValue();
  const entries = (model: MetadataField['model']) => Object.fromEntries([
    ...METADATA_VALUE_FIELDS.filter(field => field.model === model).map(({name}) => [name, formValue[name] === '' ? null : formValue[name]] as const),
    ...METADATA_FIELDS.filter(field => field.model === model).map(field => [field.lockName, formValue[field.lockName] === true] as const),
  ]);
  return {...entries('book'), comicMetadata: entries('comic')};
}

export function toMetadataClearFlags(current: BookMetadata, original: BookMetadata): MetadataClearFlags {
  return Object.fromEntries(METADATA_VALUE_FIELDS.filter(field => field.model === 'book').map(field => [
    field.name,
    isMetadataValueEmpty(metadataFieldValue(current, field)) && !isMetadataValueEmpty(metadataFieldValue(original, field)),
  ]));
}

function toComparable(value: MetadataFieldValue, field: MetadataValueField): string {
  if (isMetadataValueEmpty(value)) return '';
  if (!Array.isArray(value)) return String(value);
  return JSON.stringify(field.kind === 'set' ? [...value].sort() : value);
}

function toControlValue(metadata: BookMetadata | undefined, field: MetadataValueField): MetadataFieldValue {
  const value = metadataFieldValue(metadata, field) ?? null;
  if (!isListField(field)) return value;
  const values = Array.isArray(value) ? [...value] : [];
  return field.kind === 'set' ? values.sort() : values;
}

function isListField(field: MetadataValueField): boolean {
  return field.kind === 'list' || field.kind === 'set';
}
