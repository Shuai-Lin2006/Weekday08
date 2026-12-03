import Dexie, { type EntityTable } from 'dexie';

export type Rating = 'recalled' | 'forgot';

export interface StudyRecord {
  wordId: string;
  rating: Rating;
  ratedAt: number;
}

export const studyDbName = 'vocablab-study';

export class StudyDb extends Dexie {
  studyRecords!: EntityTable<StudyRecord, 'wordId'>;

  constructor(name = studyDbName) {
    super(name);
    this.version(1).stores({ studyRecords: 'wordId' });
  }

  async saveRating(wordId: string, rating: Rating): Promise<StudyRecord> {
    const record = { wordId, rating, ratedAt: Date.now() };
    await this.studyRecords.put(record);
    return record;
  }
}
