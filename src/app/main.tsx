import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { lexicon } from '@edition';
import { LearningDb } from '../data/learningDb';
import { LearningRepository } from '../data/learningRepository';
import { createCatalog } from '../data/lexicon/catalog';
import { MinimalApp } from './MinimalApp';
import '../styles/minimal.css';

const root = createRoot(document.getElementById('root')!);
const repository = new LearningRepository(
  new LearningDb(undefined, (event) => {
    if (event === 'blocked') {
      window.alert('本地数据库正在等待旧页面关闭，请关闭其他星期八页面。');
    } else {
      root.render(
        <main className="minimal-shell">
          <p role="alert">本地数据已升级，请重新打开此页面。</p>
        </main>,
      );
    }
  }),
);

root.render(
  <StrictMode>
    <MinimalApp repository={repository} catalog={createCatalog(lexicon)} />
  </StrictMode>,
);
