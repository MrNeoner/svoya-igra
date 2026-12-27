import React from 'react';
import { MathText } from './MathText';

interface FormattedPromptProps {
  text: string;
  className?: string;
}

type LineKind = 'quote' | 'item' | 'given' | 'main';

function classifyLine(line: string): LineKind {
  const t = line.trim();
  if (/^(1\)|2\)|3\)|4\)|•|-\s)/.test(t)) return 'item';
  if (/^(Дано:|Пульс\b)/i.test(t)) return 'given';
  if (/^«.+»[.?!…]*$/.test(t)) return 'quote';
  return 'main';
}

export const FormattedPrompt: React.FC<FormattedPromptProps> = ({ text, className }) => {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (lines.length <= 1) {
    return (
      <p className={className}>
        <MathText text={text} />
      </p>
    );
  }

  // Group consecutive list/item lines together for clean spacing
  const blocks: Array<{ kind: LineKind; items: string[] }> = [];
  for (const line of lines) {
    const kind = classifyLine(line);
    const prev = blocks[blocks.length - 1];
    if (kind === 'item' && prev && prev.kind === 'item') {
      prev.items.push(line);
    } else {
      blocks.push({ kind, items: [line] });
    }
  }

  return (
    <div className={`${className ?? ''} prompt-formatted`.trim()}>
      {blocks.map((block, bIdx) => {
        if (block.kind === 'item') {
          return (
            <div key={bIdx} className="prompt-items">
              {block.items.map((item, iIdx) => {
                const match = item.match(/^([1-4]\)|•|-)\s*(.*)$/);
                const marker = match?.[1] ?? '•';
                const body = match?.[2] ?? item;
                return (
                  <div key={iIdx} className="prompt-item-row">
                    <span className="prompt-item-marker tabular">{marker}</span>
                    <span className="prompt-item-text">
                      <MathText text={body} />
                    </span>
                  </div>
                );
              })}
            </div>
          );
        }

        if (block.kind === 'quote') {
          return (
            <div key={bIdx} className="prompt-quote">
              <MathText text={block.items[0]} />
            </div>
          );
        }

        if (block.kind === 'given') {
          return (
            <div key={bIdx} className="prompt-given tabular">
              <MathText text={block.items[0]} />
            </div>
          );
        }

        return (
          <p
            key={bIdx}
            className={`prompt-line ${bIdx > 0 && bIdx === blocks.length - 1 && blocks.length >= 3 ? 'is-tail' : ''}`}
          >
            <MathText text={block.items[0]} />
          </p>
        );
      })}
    </div>
  );
};
