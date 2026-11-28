import assert from 'node:assert/strict';
import { afterEach, describe, it, mock } from 'node:test';
import { CardModel, StudySetModel } from '../../models/index.js';
import { createStudySet } from './home.service.js';

const TEST_USER_ID = '11111111-1111-4111-8111-111111111111';
const TEST_SET_ID = '22222222-2222-4222-8222-222222222222';

describe('createStudySet', () => {
  afterEach(() => {
    mock.restoreAll();
  });

  it('creates a study set and cards, skipping blank rows', async () => {
    const createSetMock = mock.method(StudySetModel, 'create', async (input) => ({
      id: TEST_SET_ID,
      ...input,
    }));
    const createCardsMock = mock.method(CardModel, 'createMany', async (setId, cards) =>
      cards.map((c, idx) => ({ id: `card-${idx}`, set_id: setId, ...c }))
    );

    const result = await createStudySet(TEST_USER_ID, {
      title: '  IELTS Unit 1  ',
      description: '  Core vocab  ',
      visibility: 'public',
      cards: [
        { term: '  Resilient ', definition: ' Kiên cường ' },
        { term: '   ', definition: '' },
        { term: 'Ubiquitous', definition: 'Có mặt khắp nơi' },
      ],
    });

    assert.equal(createSetMock.mock.callCount(), 1);
    assert.equal(createCardsMock.mock.callCount(), 1);
    assert.equal(result.id, TEST_SET_ID);
    assert.equal(result.title, 'IELTS Unit 1');
    assert.equal(result.cardCount, 2);
    assert.deepEqual(
      createCardsMock.mock.calls[0].arguments[1].map((c) => ({
        term: c.term,
        definition: c.definition,
        position: c.position,
      })),
      [
        { term: 'Resilient', definition: 'Kiên cường', position: 0 },
        { term: 'Ubiquitous', definition: 'Có mặt khắp nơi', position: 1 },
      ]
    );
  });

  it('rejects half-filled card rows with 400 without writing to DB', async () => {
    const createSetMock = mock.method(StudySetModel, 'create', async () => {
      throw new Error('should not be called');
    });

    await assert.rejects(
      () =>
        createStudySet(TEST_USER_ID, {
          title: 'Unit 2',
          cards: [{ term: 'Only term', definition: '   ' }],
        }),
      (err) => err.statusCode === 400
    );

    assert.equal(createSetMock.mock.callCount(), 0);
  });

  it('rejects payloads exceeding 500 cards with 400', async () => {
    const createSetMock = mock.method(StudySetModel, 'create', async () => {
      throw new Error('should not be called');
    });

    const tooManyCards = Array.from({ length: 501 }, (_, i) => ({
      term: `term-${i}`,
      definition: `def-${i}`,
    }));

    await assert.rejects(
      () =>
        createStudySet(TEST_USER_ID, {
          title: 'Too Large Set',
          cards: tooManyCards,
        }),
      (err) => err.statusCode === 400
    );

    assert.equal(createSetMock.mock.callCount(), 0);
  });

  it('rejects card fields exceeding 2000 characters with 400', async () => {
    const createSetMock = mock.method(StudySetModel, 'create', async () => {
      throw new Error('should not be called');
    });

    await assert.rejects(
      () =>
        createStudySet(TEST_USER_ID, {
          title: 'Long Field Set',
          cards: [{ term: 'a'.repeat(2001), definition: 'valid' }],
        }),
      (err) => err.statusCode === 400
    );

    assert.equal(createSetMock.mock.callCount(), 0);
  });

  it('rolls back study set when CardModel.createMany fails', async () => {
    mock.method(StudySetModel, 'create', async (input) => ({
      id: TEST_SET_ID,
      ...input,
    }));
    mock.method(CardModel, 'createMany', async () => {
      throw new Error('DB insert failed');
    });
    const deleteSetMock = mock.method(StudySetModel, 'deleteById', async () => true);

    await assert.rejects(
      () =>
        createStudySet(TEST_USER_ID, {
          title: 'Rollback Set',
          cards: [{ term: 'Apple', definition: 'Quả táo' }],
        }),
      /DB insert failed/
    );

    assert.equal(deleteSetMock.mock.callCount(), 1);
    assert.equal(deleteSetMock.mock.calls[0].arguments[0], TEST_SET_ID);
  });

  it('logs rollback error instead of swallowing it silently', async () => {
    mock.method(StudySetModel, 'create', async (input) => ({
      id: TEST_SET_ID,
      ...input,
    }));
    mock.method(CardModel, 'createMany', async () => {
      throw new Error('Card insert timeout');
    });
    mock.method(StudySetModel, 'deleteById', async () => {
      throw new Error('Rollback network error');
    });
    const errorLogMock = mock.method(console, 'error', () => {});

    await assert.rejects(
      () =>
        createStudySet(TEST_USER_ID, {
          title: 'Rollback Fail Set',
          cards: [{ term: 'Apple', definition: 'Quả táo' }],
        }),
      /Card insert timeout/
    );

    assert.equal(errorLogMock.mock.callCount(), 1);
    assert.match(String(errorLogMock.mock.calls[0].arguments[0]), /rollback failed/);
  });
});
