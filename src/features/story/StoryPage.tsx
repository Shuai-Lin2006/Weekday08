import { useState } from 'react';
import { stories } from '@stories';
import type { ClozeExercise, Story } from '../../content/stories/types';
import type { StudyCatalog } from '../study/studyFlow';
import { checkCloze, storiesForCatalog } from './storyFlow';

export function ClozePractice({
  exercise,
  onReturn,
}: {
  exercise: ClozeExercise;
  onReturn: () => void;
}) {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<ReturnType<typeof checkCloze> | 'ready' | 'revealed'>(
    'ready',
  );
  const complete = status === 'correct' || status === 'revealed';
  return (
    <section aria-labelledby="cloze-title">
      <h3 id="cloze-title">语境填空</h3>
      <p lang="en">
        {exercise.before}
        <span aria-label="空格">_____</span>
        {exercise.after}
      </p>
      <p>请用短文中的一个高亮词填空。{exercise.hint}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (!complete) setStatus(checkCloze(input, exercise.answer));
        }}
      >
        <label>
          填入单词
          <input
            lang="en"
            value={input}
            disabled={complete}
            maxLength={64}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            onChange={(event) => {
              setInput(event.currentTarget.value);
              setStatus('ready');
            }}
          />
        </label>
        <div className="actions">
          <button type="submit" disabled={complete}>
            核对
          </button>
          {!complete && (
            <button type="button" onClick={() => setStatus('revealed')}>
              查看答案
            </button>
          )}
          {complete && (
            <button
              type="button"
              onClick={() => {
                setInput('');
                setStatus('ready');
              }}
            >
              再练一次
            </button>
          )}
          <button type="button" onClick={onReturn}>
            返回短文
          </button>
        </div>
      </form>
      <p role="status">
        {status === 'empty' && '请填入一个单词。'}
        {status === 'incorrect' && '还差一点，结合上下文再试一次。'}
        {status === 'correct' && '答对了。'}
        {status === 'revealed' && (
          <>
            答案是 <span lang="en">{exercise.answer}</span>。
          </>
        )}
      </p>
    </section>
  );
}

export function StoryReader({
  story,
  catalog,
}: {
  story: Story;
  catalog: Pick<StudyCatalog, 'getSense'>;
}) {
  const [showTranslation, setShowTranslation] = useState(false);
  const [gloss, setGloss] = useState<string>();
  const [practising, setPractising] = useState(false);

  return (
    <article aria-labelledby="story-title">
      <h2 id="story-title" className="story-title">
        {story.title}
      </h2>
      {practising ? (
        <ClozePractice exercise={story.cloze} onReturn={() => setPractising(false)} />
      ) : (
        <>
          <div className="actions">
            <button
              type="button"
              aria-pressed={showTranslation}
              onClick={() => setShowTranslation((visible) => !visible)}
            >
              {showTranslation ? '隐藏译文' : '显示译文'}
            </button>
            <button
              type="button"
              onClick={() => {
                setGloss(undefined);
                setPractising(true);
              }}
            >
              开始填空
            </button>
          </div>
          <div className="story-text">
            {story.paragraphs.map((paragraph, index) => (
              <div key={index}>
                <p lang="en">
                  {paragraph.en.map((segment, position) => {
                    if (typeof segment === 'string') return segment;
                    const sense = catalog.getSense(segment.senseId)?.sense;
                    if (!sense) return segment.text;
                    const id = `story-gloss-${index}-${position}`;
                    const open = gloss === id;
                    return (
                      <span key={id}>
                        <button
                          type="button"
                          className="story-term"
                          aria-expanded={open}
                          aria-controls={open ? id : undefined}
                          onClick={() => setGloss(open ? undefined : id)}
                        >
                          {segment.text}
                        </button>
                        {open && (
                          <span className="story-gloss" lang="zh-CN" id={id} role="status">
                            {sense.coreMeaningZh}
                          </span>
                        )}
                      </span>
                    );
                  })}
                </p>
                {showTranslation && (
                  <p className="story-translation" lang="zh-CN">
                    {paragraph.zh}
                  </p>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </article>
  );
}

export function StoryPage({ catalog }: { catalog: StudyCatalog }) {
  const available = storiesForCatalog(stories, catalog);
  const [storyId, setStoryId] = useState(available[0]?.id);
  const current = available.find(({ id }) => id === storyId) ?? available[0];
  return (
    <>
      <h1>成篇</h1>
      {available.length > 1 && (
        <label>
          选择短文
          <select value={current?.id} onChange={(event) => setStoryId(event.currentTarget.value)}>
            {available.map(({ id, title }) => (
              <option key={id} value={id}>
                {title}
              </option>
            ))}
          </select>
        </label>
      )}
      {current ? (
        <StoryReader key={current.id} story={current} catalog={catalog} />
      ) : (
        <p role="status">当前版本暂无可读短文。</p>
      )}
    </>
  );
}
