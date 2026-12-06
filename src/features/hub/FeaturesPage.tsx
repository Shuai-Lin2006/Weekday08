import { ArrowRightIcon, SearchIcon } from '../../components/Icons';
import type { ExamBook } from '../../data/lexicon/types';
import concretePhoto from '../../assets/weekday08/flow-prism-800.webp';
import lightPhoto from '../../assets/weekday08/story-technology-960.webp';

export function FeaturesPage({ activeBook }: { activeBook?: ExamBook }) {
  return (
    <section className="hub-page" aria-labelledby="features-title">
      <header className="hub-header">
        <h1 id="features-title">功能</h1>
        {activeBook && (
          <p className="hub-subtitle">
            {activeBook.title} · {activeBook.entries.length.toLocaleString()} 词
          </p>
        )}
      </header>
      <div className="feature-editorial">
        <a className="feature-reel" href="#/flow">
          <img src={concretePhoto} alt="" />
          <span className="feature-link-caption">
            <span>
              <strong>刷单词</strong>
              <small>接着浏览、听读与收藏</small>
            </span>
            <ArrowRightIcon size={24} />
          </span>
        </a>
        <div className="feature-side">
          <a className="feature-reader" href="#/story">
            <img src={lightPhoto} alt="" />
            <span className="feature-link-caption">
              <span>
                <strong>词汇成篇</strong>
                <small>主题短文、自选词与语境练习</small>
              </span>
              <ArrowRightIcon size={24} />
            </span>
          </a>
          <a className="feature-index" href="#/lexicon">
            <SearchIcon size={22} />
            <span>
              <strong>词库搜索与浏览</strong>
              <small>查拼写、音标与释义</small>
            </span>
            <ArrowRightIcon size={19} />
          </a>
        </div>
      </div>
    </section>
  );
}
