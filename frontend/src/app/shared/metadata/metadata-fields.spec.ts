import {describe, expect, it} from 'vitest';

import en from '../../../i18n/en.json';
import {
  isWrittenToFile, METADATA_FIELD_BY_NAME, METADATA_FIELD_GROUPS, METADATA_FIELDS, METADATA_PROVIDER_FIELDS, metadataFieldSections, providerFieldRecord,
} from './metadata-fields';

function english(key: string): unknown {
  return key.split('.').reduce<unknown>((node, part) => (node as Record<string, unknown> | undefined)?.[part], en);
}

describe('metadata fields', () => {
  it('names every lock after its field', () => {
    expect(METADATA_FIELDS.filter(field => field.lockName !== `${field.name}Locked`)).toEqual([]);
  });

  it('has an English label for every group and field', () => {
    const keys = [...METADATA_FIELD_GROUPS.map(group => group.labelKey), ...METADATA_FIELDS.map(field => field.labelKey)];

    expect(keys.filter(key => typeof english(key) !== 'string')).toEqual([]);
  });
});

describe(isWrittenToFile, () => {
  it('respects inherited file formats and field overrides', () => {
    expect(isWrittenToFile(METADATA_FIELD_BY_NAME.publisher, 'AUDIOBOOK')).toBe(true);
    expect(isWrittenToFile(METADATA_FIELD_BY_NAME.isbn13, 'AUDIOBOOK')).toBe(false);
    expect(isWrittenToFile(METADATA_FIELD_BY_NAME.webLink, 'CBX')).toBe(false);
    expect(isWrittenToFile(METADATA_FIELD_BY_NAME.publisher, undefined)).toBe(false);
  });
});

describe(metadataFieldSections, () => {
  it('omits hidden and empty sections and lock-only fields', () => {
    const all = metadataFieldSections({comic: true, audiobook: true, providerFields: undefined});
    const minimal = metadataFieldSections({comic: false, audiobook: false, providerFields: providerFieldRecord(METADATA_PROVIDER_FIELDS, () => false)});

    expect(all.map(section => section.key))
      .toEqual(['core', 'series', 'publishing', 'categorization', 'audiobook', 'comicDetails', 'comicCreators', 'comicUniverse', 'providers']);
    expect(minimal.map(section => section.key)).toEqual(['core', 'series', 'publishing', 'categorization']);
    expect(minimal[0].fields.map(field => field.name)).toEqual(['title', 'subtitle', 'authors', 'description']);
  });
});
