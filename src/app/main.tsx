import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { LearningDb } from '../data/learningDb';
import { LearningRepository } from '../data/learningRepository';
import { CoreDebug } from '../features/study/CoreDebug';
import { PwaStatus } from './PwaStatus';
import '../styles/base.css';

const root = createRoot(document.getElementById('root')!);
const repository = new LearningRepository(
  new LearningDb(undefined, (event) => {
    if (event === 'blocked') {
      window.alert('本地数据库正在等待旧页面关闭，请关闭其他星期八号页面。');
    } else {
      root.render(
        <main className="page">
          <p role="alert">本地数据已升级，请重新打开此页面。</p>
        </main>,
      );
    }
  }),
);

root.render(
  <StrictMode>
    <main className="page">
      <h1>星期八号 · 核心调试</h1>
      <CoreDebug repository={repository} />
      {import.meta.env.PROD && <PwaStatus />}
    </main>
  </StrictMode>,
);
