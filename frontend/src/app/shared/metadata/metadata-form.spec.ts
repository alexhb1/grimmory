import {describe, expect, it} from 'vitest';

import type {BookMetadata} from '../../features/book/model/book.model';
import {METADATA_VALUE_FIELDS} from './metadata-fields';
import {
  copyableMetadataFields, createMetadataForm, isMetadataFieldDifferent, missingMetadataFields, resetMetadataLocks,
  setAllMetadataLocks, setMetadataFormFields, toBookMetadata, toMetadataClearFlags,
} from './metadata-form';

describe(toBookMetadata, () => {
  it('round-trips nested comic metadata and normalizes field values', () => {
    const categories = ['Space', 'Drama'];
    const metadata = toBookMetadata(createMetadataForm({
      bookId: 1, title: '', titleLocked: true, authors: ['Zoe', 'Adam'], categories, seriesNumber: 0, abridged: false,
      comicMetadata: {issueNumber: '7', issueNumberLocked: true, storyArc: '', volumeNumber: 0, manga: false},
    }));

    expect(metadata).toMatchObject({
      title: null, titleLocked: true, authors: ['Zoe', 'Adam'], categories: ['Drama', 'Space'], seriesNumber: 0, abridged: false,
      comicMetadata: {issueNumber: '7', issueNumberLocked: true, storyArc: null, volumeNumber: 0, manga: false, mangaLocked: false},
    });
    expect(metadata).not.toHaveProperty('issueNumber');
    expect(categories).toEqual(['Space', 'Drama']);
  });
});

describe(missingMetadataFields, () => {
  it('copies only unlocked values and fills only missing fields', () => {
    const form = createMetadataForm({bookId: 1, title: 'Original', publisherLocked: true, seriesNumber: 0, abridged: false});
    form.patchValue({title: 'Edited', subtitle: ''});
    const fetched: BookMetadata = {
      bookId: 1, title: 'Fetched', subtitle: 'Fetched subtitle', authors: ['Zoe'], publisher: 'Fetched publisher', seriesNumber: 3,
      seriesTotal: 0, abridged: true, description: '', moods: [], pageCount: null, comicMetadata: {manga: false},
    };

    expect(copyableMetadataFields(form, fetched).map(field => field.name))
      .toEqual(['title', 'subtitle', 'authors', 'seriesNumber', 'seriesTotal', 'abridged', 'manga']);

    setMetadataFormFields(form, fetched, missingMetadataFields(form, fetched));

    expect(form.value).toMatchObject({
      title: 'Edited', subtitle: 'Fetched subtitle', authors: ['Zoe'], publisher: null,
      seriesNumber: 0, seriesTotal: 0, abridged: false, manga: false,
    });
  });
});

describe(isMetadataFieldDifferent, () => {
  it('compares authors in order and sets regardless of order', () => {
    const form = createMetadataForm({bookId: 1, authors: ['Zoe', 'Adam'], seriesNumber: 0});
    form.patchValue({subtitle: '', description: null, categories: ['Space', 'Drama'], moods: [], tags: null});
    const metadata: BookMetadata = {
      bookId: 1, authors: ['Adam', 'Zoe'], description: '', categories: ['Drama', 'Space'], tags: [], seriesNumber: null, abridged: false,
    };

    expect(METADATA_VALUE_FIELDS.filter(field => isMetadataFieldDifferent(form, metadata, field)).map(field => field.name))
      .toEqual(['authors', 'seriesNumber', 'abridged']);
  });
});

describe(toMetadataClearFlags, () => {
  it('flags only previously populated book fields that were cleared', () => {
    const flags = toMetadataClearFlags(
      {bookId: 1, title: '', subtitle: '', authors: [], seriesNumber: null, seriesTotal: 0, abridged: null, comicMetadata: {}},
      {bookId: 1, title: 'Original', authors: ['Zoe'], seriesNumber: 0, seriesTotal: 5, abridged: false, comicMetadata: {issueNumber: '7'}},
    );

    expect(flags).toMatchObject({title: true, subtitle: false, authors: true, seriesNumber: true, seriesTotal: false, abridged: true, moods: false});
    expect(flags).not.toHaveProperty('issueNumber');
  });
});

describe(resetMetadataLocks, () => {
  it('restores original locks without discarding edited values', () => {
    const metadata: BookMetadata = {bookId: 1, title: 'Original', titleLocked: true, coverLocked: true, comicMetadata: {issueNumberLocked: true}};
    const form = createMetadataForm(metadata);
    form.patchValue({title: 'Edited'});

    setAllMetadataLocks(form, true);
    expect(form.value).toMatchObject({
      titleLocked: true, subtitleLocked: true, coverLocked: true, audiobookCoverLocked: true, reviewsLocked: true, issueNumberLocked: true, mangaLocked: true,
    });

    resetMetadataLocks(form, metadata);
    expect(form.value).toMatchObject({
      title: 'Edited', titleLocked: true, subtitleLocked: false, coverLocked: true, audiobookCoverLocked: false, reviewsLocked: false,
      issueNumberLocked: true, mangaLocked: false,
    });
  });
});
