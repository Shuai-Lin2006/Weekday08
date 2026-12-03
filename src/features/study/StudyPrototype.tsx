import { useEffect, useRef, useState } from 'react';
import { samples } from '../../data/sampleWords';
import type { Rating, StudyDb, StudyRecord } from '../../data/studyDb';

const ratings: Record<Rating, string> = { recalled: '想起来了', forgot: '没想起来' };

export function StudyPrototype({ db }: { db: StudyDb }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [records, setRecords] = useState<StudyRecord[]>([]);
  const [loadStatus, setLoadStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);
  const saveInFlight = useRef(false);
  const sample = samples[index]!;
  const record = records.find(({ wordId }) => wordId === sample.id);

  useEffect(() => {
    let current = true;
    void db.studyRecords.toArray().then(
      (saved) => {
        if (current) {
          setRecords(saved);
          setLoadStatus('ready');
        }
      },
      () => {
        if (current) setLoadStatus('error');
      },
    );

    return () => {
      current = false;
    };
  }, [db, loadAttempt]);

  async function save(rating: Rating) {
    if (saveInFlight.current) return;
    saveInFlight.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const saved = await db.saveRating(sample.id, rating);
      setRecords((previous) => [
        ...previous.filter(({ wordId }) => wordId !== saved.wordId),
        saved,
      ]);
    } catch {
      setSaveError('保存失败，请重试。');
    } finally {
      saveInFlight.current = false;
      setSaving(false);
    }
  }

  function move(offset: number) {
    setIndex((current) => current + offset);
    setRevealed(false);
    setSaveError('');
  }

  return (
    <section className="study" aria-label="样本词学习">
      <div className="study-meta">
        <span>
          样本词 {index + 1} / {samples.length}
        </span>
        <span>已自评 {records.length} 个</span>
      </div>
      <h2 lang="en">{sample.word}</h2>
      <p id="meaning" className="meaning" aria-live="polite">
        {revealed ? sample.meaning : '先回想词义'}
      </p>
      <button
        className="primary"
        type="button"
        aria-controls="meaning"
        aria-expanded={revealed}
        disabled={saving}
        onClick={() => setRevealed((visible) => !visible)}
      >
        {revealed ? '隐藏释义' : '揭晓释义'}
      </button>
      {revealed && loadStatus === 'ready' && (
        <div className="button-row" role="group" aria-label="自评">
          <button type="button" disabled={saving} onClick={() => void save('forgot')}>
            没想起来
          </button>
          <button type="button" disabled={saving} onClick={() => void save('recalled')}>
            想起来了
          </button>
        </div>
      )}
      {loadStatus === 'error' ? (
        <div className="record-status">
          <p role="alert">无法读取本地记录。</p>
          <button
            type="button"
            onClick={() => {
              setLoadStatus('loading');
              setLoadAttempt((attempt) => attempt + 1);
            }}
          >
            重试读取
          </button>
        </div>
      ) : (
        <p className="record-status" role="status">
          {loadStatus === 'loading' && '正在读取本地记录…'}
          {loadStatus === 'ready' &&
            (saving ? '正在保存…' : record ? `已保存：${ratings[record.rating]}` : '暂无自评记录')}
        </p>
      )}
      {saveError && <p role="alert">{saveError}</p>}
      <nav className="button-row navigation" aria-label="切换样本词">
        <button type="button" disabled={saving || index === 0} onClick={() => move(-1)}>
          上一个
        </button>
        <button
          type="button"
          disabled={saving || index === samples.length - 1}
          onClick={() => move(1)}
        >
          下一个
        </button>
      </nav>
    </section>
  );
}
