import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageSquareReply } from 'lucide-react';
import SectionHeading from './SectionHeading.jsx';
import { formatCommentDate } from '../utils/formatters.js';

const MAX_COMMENT_LENGTH = 250;

const DEFAULT_SEED_COMMENTS = [
  {
    id: 'seed-1',
    author: 'UJANG YUSMEIDI S.P., M.Agr.',
    initials: 'UY',
    avatarColor: 'bg-sky-100 text-sky-700',
    createdAt: '2026-12-12T11:15:00.000Z',
    content:
      'Berita yang sangat informatif dan berimbang. Semoga pihak terkait segera memberikan tindak lanjut yang konkret demi kepentingan masyarakat luas.',
    replies: [
      {
        id: 'seed-1-r1',
        author: 'DINA RIKHA RIYANAWATI, S.Pd',
        initials: 'DR',
        avatarColor: 'bg-emerald-100 text-emerald-700',
        createdAt: '2026-12-12T11:42:00.000Z',
        content:
          'Setuju sekali pak, semoga liputan lanjutannya juga terus diperbarui di Berita Kini agar kita mudah memantau perkembangannya.',
      },
    ],
  },
  {
    id: 'seed-2',
    author: 'RAMA PRATAMA',
    initials: 'RP',
    avatarColor: 'bg-amber-100 text-amber-700',
    createdAt: '2026-12-13T08:30:00.000Z',
    content:
      'Terima kasih rangkumannya, sangat membantu untuk memahami konteks berita terbaru dari berbagai media nasional secara cepat.',
    replies: [],
  },
];

function getInitials(name) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function loadCommentsForArticle(articleId) {
  try {
    const raw = localStorage.getItem(`berita_kini_comments_${articleId}`);
    if (!raw) return DEFAULT_SEED_COMMENTS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_SEED_COMMENTS;
  } catch {
    return DEFAULT_SEED_COMMENTS;
  }
}

export default function CommentsSection({ articleId }) {
  const [comments, setComments] = useState(() => loadCommentsForArticle(articleId));
  const [authorName, setAuthorName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [replyingToId, setReplyingToId] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setComments(loadCommentsForArticle(articleId));
    setPage(1);
    setReplyingToId(null);
    setReplyText('');
  }, [articleId]);

  const persistComments = (nextComments) => {
    setComments(nextComments);
    try {
      localStorage.setItem(`berita_kini_comments_${articleId}`, JSON.stringify(nextComments));
    } catch {
      // ignore storage errors
    }
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    const cleaned = commentText.trim();
    if (!cleaned) return;

    const displayName = authorName.trim() || 'Pembaca Berita Kini';
    const newComment = {
      id: `c-${Date.now()}`,
      author: displayName,
      initials: getInitials(displayName),
      avatarColor: 'bg-[#EBF5FF] text-[#0090FF]',
      createdAt: new Date().toISOString(),
      content: cleaned,
      replies: [],
    };

    persistComments([newComment, ...comments]);
    setCommentText('');
    setPage(1);
  };

  const handleAddReply = (parentId) => {
    const cleaned = replyText.trim();
    if (!cleaned) return;

    const displayName = authorName.trim() || 'Pembaca Berita Kini';
    const newReply = {
      id: `r-${Date.now()}`,
      author: displayName,
      initials: getInitials(displayName),
      avatarColor: 'bg-indigo-100 text-indigo-700',
      createdAt: new Date().toISOString(),
      content: cleaned,
    };

    const updated = comments.map((c) =>
      c.id === parentId ? { ...c, replies: [...(c.replies || []), newReply] } : c
    );
    persistComments(updated);
    setReplyText('');
    setReplyingToId(null);
  };

  const totalPages = Math.max(1, Math.ceil(comments.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedComments = comments.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section aria-label="Komentar" className="pt-8 mt-8 border-t border-gray-200">
      <SectionHeading title="Komentar" className="mb-6" />

      {/* Comment Composer matching Figma Screen 3 */}
      <form onSubmit={handleAddComment} className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-full bg-[#EBF5FF] text-[#0090FF] font-bold text-xs flex items-center justify-center shrink-0 border border-[#0090FF]/20">
          {getInitials(authorName || 'Pembaca Berita Kini')}
        </div>

        <div className="flex-1 min-w-0 space-y-2.5">
          <input
            type="text"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            maxLength={50}
            placeholder="Nama Anda (opsional)"
            className="w-full sm:w-64 px-3.5 py-2 text-xs rounded-lg border border-gray-200 text-[#1F2937] placeholder:text-gray-400 focus:outline-none focus:border-[#0090FF] focus:ring-2 focus:ring-[#0090FF]/15 transition"
          />

          <div className="relative">
            <textarea
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value.slice(0, MAX_COMMENT_LENGTH))}
              placeholder="Apa yang ingin anda tanyakan?"
              className="w-full px-4 py-3 text-sm rounded-xl border border-gray-200 text-[#1F2937] placeholder:text-gray-400 focus:outline-none focus:border-[#0090FF] focus:ring-2 focus:ring-[#0090FF]/15 resize-none transition"
            />
            <span className="absolute bottom-2.5 right-3.5 text-[11px] text-[#9CA3AF]">
              {commentText.length}/{MAX_COMMENT_LENGTH}
            </span>
          </div>

          <div>
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="px-5 py-2 rounded-lg bg-[#0090FF] hover:bg-[#0077D6] disabled:bg-gray-300 text-white text-sm font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              Kirim
            </button>
          </div>
        </div>
      </form>

      {/* Comment Threads */}
      <div className="mt-8 divide-y divide-gray-100">
        {paginatedComments.map((comment) => (
          <div key={comment.id} className="py-5 first:pt-2">
            <div className="flex items-start gap-3.5">
              <div
                className={`w-10 h-10 rounded-full font-bold text-xs flex items-center justify-center shrink-0 ${comment.avatarColor}`}
              >
                {comment.initials}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                  <span className="font-semibold text-[#374151]">{comment.author}</span>
                  <span className="text-gray-300">•</span>
                  <time dateTime={comment.createdAt} className="text-[#9CA3AF]">
                    {formatCommentDate(comment.createdAt)}
                  </time>
                </div>

                <p className="mt-2 text-sm text-[#374151] leading-relaxed">{comment.content}</p>

                <button
                  type="button"
                  onClick={() =>
                    setReplyingToId((prev) => (prev === comment.id ? null : comment.id))
                  }
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#0090FF] hover:text-[#0077D6] cursor-pointer"
                >
                  <MessageSquareReply className="w-3.5 h-3.5" />
                  <span>Balas</span>
                </button>

                {/* Inline Reply Composer */}
                {replyingToId === comment.id && (
                  <div className="mt-3 flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value.slice(0, MAX_COMMENT_LENGTH))}
                      placeholder={`Balas komentar ${comment.author}...`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddReply(comment.id);
                        }
                      }}
                      className="flex-1 px-3 py-2 text-xs rounded-lg border border-gray-200 focus:outline-none focus:border-[#0090FF] focus:ring-2 focus:ring-[#0090FF]/15"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddReply(comment.id)}
                      disabled={!replyText.trim()}
                      className="px-3.5 py-2 rounded-lg bg-[#0090FF] hover:bg-[#0077D6] disabled:bg-gray-300 text-white text-xs font-semibold cursor-pointer"
                    >
                      Kirim
                    </button>
                  </div>
                )}

                {/* Nested Replies */}
                {comment.replies?.length > 0 && (
                  <div className="mt-4 pl-4 border-l-2 border-gray-100 space-y-4">
                    {comment.replies.map((reply) => (
                      <div key={reply.id} className="flex items-start gap-3">
                        <div
                          className={`w-8 h-8 rounded-full font-bold text-[11px] flex items-center justify-center shrink-0 ${reply.avatarColor}`}
                        >
                          {reply.initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                            <span className="font-semibold text-[#374151]">{reply.author}</span>
                            <span className="text-gray-300">•</span>
                            <time dateTime={reply.createdAt} className="text-[#9CA3AF]">
                              {formatCommentDate(reply.createdAt)}
                            </time>
                          </div>
                          <p className="mt-1.5 text-sm text-[#374151] leading-relaxed">
                            {reply.content}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Comment Pagination Bar matching Figma */}
      <div className="mt-4 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3 text-xs text-[#6B7280]">
        <div className="flex items-center gap-2">
          <span>Item per page</span>
          <select
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            aria-label="Jumlah komentar per halaman"
            className="px-2 py-1 rounded-md border border-gray-200 bg-white text-[#1F2937] font-medium focus:outline-none focus:border-[#0090FF]"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
          </select>
          <span>of {comments.length}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={safePage === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            aria-label="Halaman komentar sebelumnya"
            className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`w-7 h-7 rounded-md font-semibold transition-colors cursor-pointer ${
                p === safePage
                  ? 'text-[#0090FF] bg-[#EBF5FF]'
                  : 'text-[#6B7280] hover:bg-gray-100'
              }`}
            >
              {p}
            </button>
          ))}

          <button
            type="button"
            disabled={safePage === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            aria-label="Halaman komentar berikutnya"
            className="p-1.5 rounded-md hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
