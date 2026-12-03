import { useRef, useState } from 'react';
import type { PwaState } from '../../app/usePwa';
import { exportBackup, importBackup } from '../../data/backup';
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
}: {
  repository: LearningRepository;
  pwa: PwaState;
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
