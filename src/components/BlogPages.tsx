import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, Search } from 'lucide-react';
import {
  BLOG_ARTICLES,
  BLOG_CATEGORIES,
  getBlogArticleBySlug,
  getBlogCategoryBySlug,
} from '../data/blogData';
import { getServiceBySlug } from '../data/servicesData';

interface BlogPagesProps {
  articleSlug?: string | null;
  categorySlug?: string | null;
  onNavigatePath: (path: string) => void;
}

export function BlogPages({
  articleSlug,
  categorySlug,
  onNavigatePath,
}: BlogPagesProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const activeArticle = articleSlug ? getBlogArticleBySlug(articleSlug) : undefined;
  const activeCategory = categorySlug ? getBlogCategoryBySlug(categorySlug) : undefined;

  const filteredArticles = useMemo(() => {
    return BLOG_ARTICLES.filter((art) => {
      if (categorySlug && art.categorySlug !== categorySlug) return false;
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        return (
          art.title.toLowerCase().includes(q) ||
          art.excerpt.toLowerCase().includes(q) ||
          art.categoryName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [categorySlug, searchTerm]);

  // Article Reader View
  if (activeArticle) {
    const relatedSvc = getServiceBySlug(activeArticle.relatedServiceSlug);
    const relatedArticles = BLOG_ARTICLES.filter(
      (a) => a.slug !== activeArticle.slug && a.categorySlug === activeArticle.categorySlug
    ).slice(0, 3);

    return (
      <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
        <article className="max-w-4xl mx-auto">
          <button
            type="button"
            onClick={() => onNavigatePath('/blog')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Relocation Guides
          </button>

          <header className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-3">
              <button
                type="button"
                onClick={() => onNavigatePath(`/blog/category/${activeArticle.categorySlug}`)}
                className="font-semibold text-[#B45309] hover:underline cursor-pointer"
              >
                {activeArticle.categoryName}
              </button>
              <span aria-hidden="true">·</span>
              <span>{activeArticle.publishedDate}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{activeArticle.readTime}</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {activeArticle.title}
            </h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {activeArticle.excerpt}
            </p>
          </header>

          <div className="mt-6 bg-white border border-slate-200 rounded-xl p-6 sm:p-10 space-y-8">
            {activeArticle.sections.map((sec) => (
              <section key={sec.heading} className="space-y-3">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  {sec.heading}
                </h2>
                {sec.paragraphs.map((p, i) => (
                  <p key={i} className="text-sm sm:text-base text-slate-700 leading-relaxed">
                    {p}
                  </p>
                ))}
                {sec.bullets && (
                  <ul className="pt-2 space-y-2 text-sm text-slate-700">
                    {sec.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <span className="font-mono text-[#B45309] font-semibold">—</span>
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {sec.table && (
                  <div className="mt-4 overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-200 font-semibold text-slate-700">
                          {sec.table.headers.map((h) => (
                            <th key={h} className="py-3 px-4">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {sec.table.rows.map((row, idx) => (
                          <tr key={idx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-3 px-4 ${
                                  cIdx === 0 ? 'font-medium text-slate-900' : 'font-mono tabular-nums text-slate-700'
                                }`}
                              >
                                {cell}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}

            {/* Action Callout */}
            <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  {relatedSvc ? `Ready for ${relatedSvc.title}?` : 'Planning a move across Kenya?'}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Calculate an itemized KES quotation in under 60 seconds.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5 shrink-0">
                {relatedSvc && (
                  <button
                    type="button"
                    onClick={() => onNavigatePath(`/services/${relatedSvc.slug}`)}
                    className="px-4 py-2.5 text-xs font-medium text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    Explore Division
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigatePath('/quote')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
                >
                  Instant Quote
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {relatedArticles.length > 0 && (
            <div className="mt-10">
              <h3 className="font-display text-lg font-bold text-slate-900 mb-4">
                More in {activeArticle.categoryName}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {relatedArticles.map((ra) => (
                  <button
                    key={ra.slug}
                    type="button"
                    onClick={() => onNavigatePath(`/blog/${ra.slug}`)}
                    className="bg-white border border-slate-200 rounded-xl p-5 text-left hover:border-slate-300 transition-colors cursor-pointer"
                  >
                    <div className="text-xs text-slate-500 font-mono tabular-nums mb-1.5">
                      {ra.readTime}
                    </div>
                    <div className="text-sm font-semibold text-slate-900 leading-snug">
                      {ra.title}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </article>
      </div>
    );
  }

  // Blog Index & Category Hub View
  return (
    <div className="bg-slate-50 min-h-[calc(100vh-4rem)] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#B45309] mb-2">
              {activeCategory ? `Category · ${activeCategory.name}` : 'Relocation Knowledge Hub'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
              {activeCategory ? activeCategory.name : 'Kenyan Moving & Logistics Guides'}
            </h1>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              {activeCategory
                ? activeCategory.description
                : 'Twenty practical playbooks covering Kenyan moving costs, Nairobi estate checklists, Nairobi–Mombasa transit, and zero-downtime corporate migrations.'}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search guides..."
              className="w-full h-11 pl-9 pr-3 bg-white border border-slate-300 rounded-lg text-sm focus:outline-none focus:border-[#102A5C]"
            />
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-slate-200 rounded-xl">
          <button
            type="button"
            onClick={() => onNavigatePath('/blog')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              !categorySlug
                ? 'bg-[#102A5C] text-white'
                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
            }`}
          >
            All Guides ({BLOG_ARTICLES.length})
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => onNavigatePath(`/blog/category/${cat.slug}`)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                categorySlug === cat.slug
                  ? 'bg-[#102A5C] text-white'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <BookOpen className="w-7 h-7 text-slate-400 mx-auto" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              {categorySlug === 'company-news'
                ? 'Latest Hub Expansion & Digital Booking Launch'
                : 'No guides match that filter'}
            </h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto">
              {categorySlug === 'company-news'
                ? 'Fach Movers & Logistics now offers real-time KES quote calculation, online slot locking, and a live customer packing dashboard across Nairobi, Mombasa, and Kitengela.'
                : 'Try clearing your search term or browsing all relocation categories.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                onNavigatePath('/blog');
              }}
              className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#102A5C] rounded-lg hover:bg-[#0B1E44] cursor-pointer"
            >
              Browse All 20 Guides
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredArticles.map((article) => (
              <article
                key={article.slug}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 mb-2.5">
                    <span className="font-medium text-[#B45309]">{article.categoryName}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{article.readTime}</span>
                  </div>
                  <h2 className="font-display text-lg font-bold text-slate-900 leading-snug">
                    {article.title}
                  </h2>
                  <p className="mt-2.5 text-xs text-slate-600 leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400">{article.publishedDate}</span>
                  <button
                    type="button"
                    onClick={() => onNavigatePath(`/blog/${article.slug}`)}
                    className="inline-flex items-center gap-1 font-semibold text-slate-900 hover:text-[#102A5C] cursor-pointer"
                  >
                    Read Guide
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
