import { useRef, useState } from 'react';
import type { PwaState } from '../../app/usePwa';
import { ShieldCheckIcon } from '../../components/Icons';
import { exportBackup, importBackup } from '../../data/backup';
import type { LearningRepository } from '../../data/learningRepository';
import type { ExamBook } from '../../data/lexicon/types';
import type { StudyPreferences } from '../../data/studyPreferences';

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
  view = 'all',
}: {
  repository: LearningRepository;
  pwa: PwaState;
  books: readonly ExamBook[];
  preferences: StudyPreferences;
  preferencesError: boolean;
  onPreferences: (value: StudyPreferences) => void;
  view?: 'all' | 'backup';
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

  const backupSection = (
    <fieldset disabled={busy} className="settings-group">
      <legend>学习备份</legend>
      <p className="settings-hint">
        <ShieldCheckIcon size={15} />
        <span>导入会安全合并学习记录并校验完整性，当前进行中的会话保留在本机。</span>
      </p>
      <label className="file-drop-label">
        <span>选择备份文件（.json）</span>
        <input
          ref={fileInput}
          type="file"
          accept=".json,application/json"
          onChange={(event) => {
            setMessage(undefined);
            setFile(event.currentTarget.files?.[0]);
          }}
        />
        {file && <span className="file-chosen-name">已选：{file.name}</span>}
      </label>
      <div className="actions">
        <button
          type="button"
          className="ui-btn ui-btn-primary"
          onClick={() => void backupAction('export')}
        >
          {busy ? '处理中…' : '导出备份'}
        </button>
        <button
          type="button"
          className="ui-btn ui-btn-ghost"
          disabled={!file || busy}
          onClick={() => void backupAction('import')}
        >
          合并备份
        </button>
      </div>
      {message && (
        <p
          className={message.error ? 'inline-alert' : 'inline-toast'}
          role={message.error ? 'alert' : 'status'}
        >
          {message.text}
        </p>
      )}
    </fieldset>
  );

  if (view === 'backup') {
    return (
      <div className="settings-page">
        <h1>数据备份与恢复</h1>
        {backupSection}
        <section aria-labelledby="backup-guide-title" className="settings-group">
          <h2 id="backup-guide-title">离线迁移说明</h2>
          <p className="settings-hint">
            支持 v1 与 v2 格式备份文件。合并时按唯一回忆事件 ID 去重，不会覆盖已有学习记录。
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="settings-page">
      <h1>设置</h1>
      <fieldset className="settings-group">
        <legend>背诵</legend>
        <label className="settings-field">
          <span>词书</span>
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

        <div className="settings-field">
          <span>背诵方式</span>
          <div className="segmented-control" role="group" aria-label="背诵方式">
            <button
              type="button"
              className="segmented-option"
              aria-pressed={preferences.mode === 'quick'}
              onClick={() => onPreferences({ ...preferences, mode: 'quick' })}
            >
              极速背诵（速记）
            </button>
            <button
              type="button"
              className="segmented-option"
              aria-pressed={preferences.mode === 'deep'}
              onClick={() => onPreferences({ ...preferences, mode: 'deep' })}
            >
              正常背诵（精学）
            </button>
          </div>
          <label className="sr-only">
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
              <option value="quick">极速背诵（速记）</option>
              <option value="deep">正常背诵（精学）</option>
            </select>
          </label>
        </div>

        <label className="settings-field">
          <span>学习路径</span>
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
        <p className="settings-hint">下次打开背诵时立即生效。</p>
      </fieldset>

      <fieldset className="settings-group">
        <legend>外观与动效</legend>
        <div className="settings-field">
          <span>显示模式</span>
          <div className="segmented-control" role="group" aria-label="显示模式">
            {(
              [
                ['art', '艺术'],
                ['focus', '专注'],
                ['night', '夜间'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="segmented-option"
                aria-pressed={preferences.theme === value}
                onClick={() => onPreferences({ ...preferences, theme: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="settings-field">
          <span>环境动效</span>
          <div className="segmented-control" role="group" aria-label="环境动效">
            {(
              [
                ['standard', '开启'],
                ['static', '静态'],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className="segmented-option"
                aria-pressed={preferences.motion === value}
                onClick={() => onPreferences({ ...preferences, motion: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </fieldset>

      {preferencesError && (
        <p className="inline-alert" role="alert">
          设备暂时无法保存设置，本次打开期间仍会使用这些选择。
        </p>
      )}

      {backupSection}

      <section aria-labelledby="pwa-title" className="settings-group">
        <h2 id="pwa-title">安装与离线</h2>
        <p role="status">{cacheMessage[pwa.cache]}</p>
        {pwa.install === 'installed' && <p>星期八号已安装。</p>}
        {pwa.install === 'unavailable' && <p>可在支持的浏览器菜单中选择安装或添加到主屏幕。</p>}
        <div className="actions">
          {(pwa.install === 'available' || pwa.install === 'prompting') && (
            <button
              type="button"
              className="ui-btn ui-btn-primary"
              disabled={pwa.install === 'prompting'}
              onClick={() => void pwa.requestInstall()}
            >
              安装星期八号
            </button>
          )}
          {pwa.canCheck && (
            <button
              type="button"
              className="ui-btn ui-btn-ghost"
              disabled={pwa.checking}
              onClick={() => void pwa.checkForUpdate()}
            >
              {pwa.checking ? '正在检查更新…' : '检查更新'}
            </button>
          )}
        </div>
        {pwa.notice && <p role="status">{pwa.notice}</p>}
      </section>
    </div>
  );
}
