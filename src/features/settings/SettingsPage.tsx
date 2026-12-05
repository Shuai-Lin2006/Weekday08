import { useRef, useState } from 'react';
import type { PwaState } from '../../app/usePwa';
import { exportBackup, importBackup } from '../../data/backup';
import type { ExamBook } from '../../data/lexicon/types';
import type { StudyPreferences } from '../../data/studyPreferences';
import type { LearningRepository } from '../../data/learningRepository';

function downloadBackup(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `eighth-day-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1_000);
}

const cacheMessage = {
  pending: '正在准备离线资源。',
  ready: '已缓存学习资源，可以离线使用。',
  update: '有新版本。完成学习后关闭本应用的所有页面，再重新打开。',
  unavailable: '当前环境无法启用离线功能。',
  error: '暂时无法准备离线资源。',
};

export function SettingsPage({
  repository,
  pwa,
  books,
  preferences,
  preferencesError,
  onPreferences,
}: {
  repository: LearningRepository;
  pwa: PwaState;
  books: readonly ExamBook[];
  preferences: StudyPreferences;
  preferencesError: boolean;
  onPreferences: (value: StudyPreferences) => void;
}) {
  const [file, setFile] = useState<File>();
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const [busy, setBusy] = useState(false);
  const operationActive = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);

  async function backupAction(action: 'export' | 'import') {
    if (operationActive.current) return;
    operationActive.current = true;
    setBusy(true);
    setMessage(undefined);
    try {
      if (action === 'export') {
        downloadBackup(await exportBackup(repository.db));
        setMessage({ text: '已生成备份文件。' });
      } else if (file) {
        if (file.size > 64 * 1024 * 1024) {
          setMessage({ text: '备份文件超过 64 MiB。', error: true });
          return;
        }
        const { addedReviews } = await importBackup(repository.db, await file.text());
        if (fileInput.current) fileInput.current.value = '';
        setFile(undefined);
        setMessage({ text: `合并完成，新增 ${addedReviews} 条回忆记录。` });
      }
    } catch {
      setMessage({
        text:
          action === 'import'
            ? '无法合并备份。请确认文件格式、兼容版本与可能的记录冲突。'
            : '无法导出备份，请重试。',
        error: true,
      });
    } finally {
      operationActive.current = false;
      setBusy(false);
    }
  }

  return (
    <>
      <h1>设置</h1>
      <fieldset>
        <legend>背诵</legend>
        <label>
          词书
          <select
            value={preferences.bookId}
            onChange={(event) =>
              onPreferences({ ...preferences, bookId: event.currentTarget.value })
            }
          >
            {books.map(({ bookId, title, entries }) => (
              <option key={bookId} value={bookId}>
                {title} · {entries.length} 词
              </option>
            ))}
          </select>
        </label>
        <label>
          学习方式
          <select
            value={preferences.mode}
            onChange={(event) =>
              onPreferences({
                ...preferences,
                mode: event.currentTarget.value as StudyPreferences['mode'],
              })
            }
          >
            <option value="quick">速记</option>
            <option value="deep">精学</option>
          </select>
        </label>
        <label>
          学习路径
          <select
            value={preferences.path}
            onChange={(event) =>
              onPreferences({
                ...preferences,
                path: event.currentTarget.value as StudyPreferences['path'],
              })
            }
          >
            <option value="full">完整学习</option>
            <option value="core_first">核心优先</option>
            <option value="foundation_boost">基础补强</option>
          </select>
        </label>
        <p>下次打开背诵时使用这些设置。</p>
      </fieldset>
      <fieldset>
        <legend>外观</legend>
        <label>
          显示模式
          <select
            value={preferences.theme}
            onChange={(event) =>
              onPreferences({
                ...preferences,
                theme: event.currentTarget.value as StudyPreferences['theme'],
              })
            }
          >
            <option value="art">艺术</option>
            <option value="focus">专注</option>
            <option value="night">夜间</option>
          </select>
        </label>
        <label>
          环境动效
          <select
            value={preferences.motion}
            onChange={(event) =>
              onPreferences({
                ...preferences,
                motion: event.currentTarget.value as StudyPreferences['motion'],
              })
            }
          >
            <option value="standard">开启</option>
            <option value="static">静态</option>
          </select>
        </label>
      </fieldset>
      {preferencesError && <p role="alert">设备暂时无法保存设置，本次打开期间仍会使用这些选择。</p>}
      <fieldset disabled={busy}>
        <legend>学习备份</legend>
        <p>导入会合并学习记录，当前会话保留在本机。</p>
        <label>
          备份文件
          <input
            ref={fileInput}
            type="file"
            accept=".json,application/json"
            onChange={(event) => {
              setMessage(undefined);
              setFile(event.currentTarget.files?.[0]);
            }}
          />
        </label>
        <div className="actions">
          <button type="button" onClick={() => void backupAction('export')}>
            导出备份
          </button>
          <button type="button" disabled={!file} onClick={() => void backupAction('import')}>
            合并备份
          </button>
        </div>
        {message && <p role={message.error ? 'alert' : 'status'}>{message.text}</p>}
      </fieldset>
      <section aria-labelledby="pwa-title">
        <h2 id="pwa-title">安装与离线</h2>
        <p role="status">{cacheMessage[pwa.cache]}</p>
        {pwa.install === 'installed' && <p>星期八号已安装。</p>}
        {pwa.install === 'unavailable' && <p>可在支持的浏览器菜单中选择安装或添加到主屏幕。</p>}
        <div className="actions">
          {(pwa.install === 'available' || pwa.install === 'prompting') && (
            <button
              type="button"
              disabled={pwa.install === 'prompting'}
              onClick={() => void pwa.requestInstall()}
            >
              安装星期八号
            </button>
          )}
          {pwa.canCheck && (
            <button type="button" disabled={pwa.checking} onClick={() => void pwa.checkForUpdate()}>
              {pwa.checking ? '正在检查更新…' : '检查更新'}
            </button>
          )}
        </div>
        {pwa.notice && <p role="status">{pwa.notice}</p>}
      </section>
    </>
  );
}
