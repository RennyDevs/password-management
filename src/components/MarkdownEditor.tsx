import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MarkdownEditorProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
  minHeight?: string;
}

export default function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder,
  rows = 10,
  disabled = false,
  minHeight = '300px',
}: MarkdownEditorProps) {
  const { t } = useTranslation();
  const resolvedPlaceholder = placeholder ?? t('markdownEditor.defaultPlaceholder');
  const [activeTab, setActiveTab] = useState<'edit' | 'preview' | 'split'>('split');

  const isEdit = activeTab === 'edit' || activeTab === 'split';
  const isPreview = activeTab === 'preview' || activeTab === 'split';

  return (
    <div className="border border-slate-600/50 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center gap-1 px-2 py-1.5 bg-slate-800/50 border-b border-slate-600/50">
        <button
          type="button"
          onClick={() => setActiveTab('edit')}
          className={`px-2.5 py-1 text-xs rounded transition-all ${
            activeTab === 'edit'
              ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 shadow-sm'
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'
          }`}
        >
          {t('markdownEditor.edit')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('preview')}
          className={`px-2.5 py-1 text-xs rounded transition-all ${
            activeTab === 'preview'
              ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 shadow-sm'
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'
          }`}
        >
          {t('markdownEditor.preview')}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('split')}
          className={`px-2.5 py-1 text-xs rounded transition-all ${
            activeTab === 'split'
              ? 'bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 shadow-sm'
              : 'text-slate-500 hover:text-slate-300 hover:bg-slate-700/50'
          }`}
        >
          {t('markdownEditor.split')}
        </button>
        <div className="flex-1" />
        <span className="text-xs text-slate-500">{t('markdownEditor.markdown')}</span>
      </div>

      {/* Editor area */}
      <div className="flex" style={{ minHeight }}>
        {/* Edit panel */}
        {isEdit && (
          <div className={`${activeTab === 'split' ? 'w-1/2 border-r border-slate-600/50' : 'w-full'}`}>
            <textarea
              id={id}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={resolvedPlaceholder}
              rows={rows}
              disabled={disabled}
              className="w-full h-full min-h-[inherit] px-3 py-2 bg-slate-800/50 text-slate-100 font-mono text-sm resize-none outline-none border-0 focus:ring-0 placeholder-slate-500"
              style={{ minHeight }}
            />
          </div>
        )}

        {/* Preview panel */}
        {isPreview && (
          <div
            role="region"
            aria-label={t('markdownEditor.preview')}
            className={`${activeTab === 'split' ? 'w-1/2' : 'w-full'} px-3 py-2 overflow-auto prose prose-sm max-w-none prose-invert prose-headings:text-slate-100 prose-a:text-cyan-400 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:bg-slate-700 prose-code:text-slate-200 prose-code:text-xs prose-strong:text-slate-200 prose-pre:bg-slate-700`}
            style={{ minHeight }}
          >
            {value ? (
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {value}
              </ReactMarkdown>
            ) : (
              <p className="text-slate-500 italic">{t('markdownEditor.nothingToPreview')}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
