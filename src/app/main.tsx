import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { StudyDb } from '../data/studyDb';
import { StudyPrototype } from '../features/study/StudyPrototype';
import { PwaStatus } from './PwaStatus';
import '../styles/base.css';

const db = new StudyDb();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="page">
      <header className="heading">
        <span lang="en">VocabLab</span>
        <h1>词汇学习原型</h1>
      </header>
      <StudyPrototype db={db} />
      {import.meta.env.PROD && <PwaStatus />}
    </main>
  </StrictMode>,
);
