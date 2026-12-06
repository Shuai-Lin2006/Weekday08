import { useCallback, useEffect, useState } from 'react';
import type { MeSection } from '../../app/routes';
import type { PwaState } from '../../app/usePwa';
import {
  BarChartIcon,
  BookOpenIcon,
  ChevronRightIcon,
  HelpCircleIcon,
  InfoIcon,
  SearchIcon,
  ShieldCheckIcon,
  SlidersIcon,
  ZapIcon,
} from '../../components/Icons';
import { summarizeReviews } from '../../core/memory/progress';
import { readBookCoverage } from '../../data/bookCoverage';
import type { LearningRepository } from '../../data/learningRepository';
import type { ExamBook } from '../../data/lexicon/types';
import type { StudyPreferences } from '../../data/studyPreferences';
import { useLocalQuery } from '../../data/useLocalQuery';
import { SettingsPage } from '../settings/SettingsPage';
import { StatsPage } from '../stats/StatsPage';
import type { StudyCatalog } from '../study/studyFlow';

const sections: readonly (readonly [MeSection, string])[] = [
  ['overview', '总览'],
  ['settings', '设置'],
  ['stats', '统计'],
  ['backup', '备份恢复'],
  ['guide', '使用说明'],
  ['about', '关于作者'],
];

export function MePage({
  initialSection = 'overview',
  repository,
  catalog,
  pwa,
  books,
  preferences,
  preferencesError,
  onPreferences,
}: {
  initialSection?: MeSection;
  repository: LearningRepository;
  catalog?: StudyCatalog;
  pwa: PwaState;
  books: readonly ExamBook[];
  preferences: StudyPreferences;
  preferencesError: boolean;
  onPreferences: (value: StudyPreferences) => void;
}) {
  const [section, setSection] = useState<MeSection>(initialSection);
  const activeBook = books.find((b) => b.bookId === preferences.bookId) ?? books[0];
  const [bookCovered, setBookCovered] = useState(0);

  const reviewQuery = useCallback(
    async () => summarizeReviews(await repository.db.reviewLogs.toArray()),
    [repository],
  );
  const reviewSummary = useLocalQuery(reviewQuery);

  useEffect(() => {
    if (!activeBook || !catalog) return;
    let cancelled = false;
    void readBookCoverage(repository.db, activeBook, catalog.words)
      .then((res) => {
        if (!cancelled) setBookCovered(res.covered);
      })
      .catch(() => {
        if (!cancelled) setBookCovered(0);
      });
    return () => {
      cancelled = true;
    };
  }, [repository, catalog, activeBook]);

  const totalReviews =
    reviewSummary.status === 'ready'
      ? reviewSummary.value.subjective.again +
        reviewSummary.value.subjective.hard +
        reviewSummary.value.subjective.good
      : 0;

  return (
    <section className="me-page" data-section={section} aria-labelledby="me-title">
      <header className="hub-header">
        <h1 id="me-title">我的</h1>
      </header>

      <div className="me-tabs" role="tablist" aria-label="个人中心栏目">
        {sections.map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            className="me-tab"
            aria-selected={section === key}
            onClick={() => setSection(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="me-panel" role="tabpanel">
        {section === 'overview' && (
          <div className="me-overview">
            <div className="me-summary-banner">
              <div>
                <span className="me-summary-label">当前在学</span>
                <strong className="me-summary-book">
                  {activeBook ? activeBook.title : '未选择词书'}
                </strong>
                <p className="me-summary-meta">
                  {preferences.mode === 'quick' ? '极速背诵' : '正常背诵'}
                </p>
              </div>
              <dl className="me-counters">
                <div>
                  <dt>已接触词</dt>
                  <dd>{bookCovered.toLocaleString()}</dd>
                </div>
                <div>
                  <dt>回忆次数</dt>
                  <dd>{totalReviews.toLocaleString()}</dd>
                </div>
              </dl>
              <a className="ui-btn ui-btn-primary" href="#/books">
                切换词书
              </a>
            </div>

            <div className="me-list-group" aria-label="学习与词库">
              <a className="me-list-row" href="#/books">
                <span className="me-row-icon">
                  <BookOpenIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>词书选择</strong>
                  <span>
                    {activeBook
                      ? `${activeBook.title} · ${activeBook.entries.length.toLocaleString()} 词`
                      : '管理五套考纲词书'}
                  </span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </a>

              <a className="me-list-row" href="#/lexicon">
                <span className="me-row-icon">
                  <SearchIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>词库搜索与浏览</strong>
                  <span>高速检索全量词条、记忆灵感与收藏</span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </a>

              <button type="button" className="me-list-row" onClick={() => setSection('settings')}>
                <span className="me-row-icon">
                  <ZapIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>正常 / 极速背诵与外观设置</strong>
                  <span>
                    当前：
                    {preferences.mode === 'quick' ? '极速背诵' : '正常背诵'}
                  </span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </button>
            </div>

            <div className="me-list-group" aria-label="记录与保障">
              <button type="button" className="me-list-row" onClick={() => setSection('stats')}>
                <span className="me-row-icon">
                  <BarChartIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>学习统计</strong>
                  <span>主观回忆分布、客观校验与跨日保持率</span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </button>

              <button type="button" className="me-list-row" onClick={() => setSection('backup')}>
                <span className="me-row-icon">
                  <ShieldCheckIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>数据备份与恢复</strong>
                  <span>导出或合并 JSON 学习档案，离线安全迁移</span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </button>
            </div>

            <div className="me-list-group" aria-label="关于与说明">
              <button type="button" className="me-list-row" onClick={() => setSection('guide')}>
                <span className="me-row-icon">
                  <HelpCircleIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>使用说明</strong>
                  <span>了解科学背诵、刷词隔离与离线保护原则</span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </button>

              <button type="button" className="me-list-row" onClick={() => setSection('about')}>
                <span className="me-row-icon">
                  <InfoIcon size={18} />
                </span>
                <span className="me-row-body">
                  <strong>关于作者</strong>
                  <span>星期八号 DAY 08 品牌主张与版本信息</span>
                </span>
                <ChevronRightIcon size={16} className="me-row-chevron" />
              </button>
            </div>

            <div className="me-quick-footer">
              <SlidersIcon size={14} />
              <span>所有学习记录仅保存在本机，刷词与成篇不污染背诵队列。</span>
            </div>
          </div>
        )}

        {section === 'stats' && <StatsPage repository={repository} catalog={catalog} />}

        {section === 'settings' && (
          <SettingsPage
            repository={repository}
            pwa={pwa}
            books={books}
            preferences={preferences}
            preferencesError={preferencesError}
            onPreferences={onPreferences}
            view="all"
          />
        )}

        {section === 'backup' && (
          <SettingsPage
            repository={repository}
            pwa={pwa}
            books={books}
            preferences={preferences}
            preferencesError={preferencesError}
            onPreferences={onPreferences}
            view="backup"
          />
        )}

        {section === 'guide' && (
          <article className="editorial-article" aria-labelledby="guide-title">
            <h2 id="guide-title">使用说明</h2>
            <section>
              <h3>1. 首页与一键开始</h3>
              <p>
                首页只保留最核心的「开始箭头」。点击后自动恢复未完成的会话，或按当前词书与背诵模式开启新一轮科学记忆队列，无需繁琐时长配置。
              </p>
            </section>
            <section>
              <h3>2. 正常背诵与极速背诵</h3>
              <p>
                在「设置」中可随时切换「正常背诵（精学）」与「极速背诵（速记）」。主动回忆阶段严格屏蔽释义与视觉提示，确保真实提取记忆，由
                FSRS-6 精准安排复习间隔。
              </p>
            </section>
            <section>
              <h3>3. 刷单词与词汇成篇</h3>
              <p>
                「刷单词」支持纵向流畅浏览、8
                套视觉版式、收藏与独立进度恢复；「词汇成篇」按已学词自动推荐杂志风短文并支持自选词本地成篇与外部
                AI 提示词。两者均不写入 FSRS 复习队列。
              </p>
            </section>
            <section>
              <h3>4. 离线能力与备份迁移</h3>
              <p>
                星期八号为纯前端离线应用，所有记录默认存储在本机浏览器。建议定期在「备份恢复」导出
                JSON 档案，换机或清缓存后可无损合并恢复。
              </p>
            </section>
          </article>
        )}

        {section === 'about' && (
          <article className="editorial-article" aria-labelledby="about-title">
            <h2 id="about-title">关于作者</h2>
            <p className="about-lead">「背单词，本来就是一种艺术。」</p>
            <p>
              星期八号（DAY 08 ·
              VocabLab）致力于将编辑主义视觉美学、克制高效的交互体验与严谨的认知科学记忆引擎融为一体，让每一次翻阅词汇都既有秩序又有温度。
            </p>
            <dl className="about-meta">
              <dt>记忆引擎</dt>
              <dd>FSRS-6 间隔重复调度 · MGE 多阶段渐进队列</dd>
              <dt>视觉系统</dt>
              <dd>8 套原创词汇视觉构图母版 + 语义摄影海报</dd>
              <dt>离线与隐私</dt>
              <dd>纯前端本地运行，无强制账号，无数据上传</dd>
              <dt>词库基线</dt>
              <dd>r9-frozen-2026-12-05（五套考纲词书 · 20,920 活跃学习词头）</dd>
            </dl>
          </article>
        )}
      </div>
    </section>
  );
}
