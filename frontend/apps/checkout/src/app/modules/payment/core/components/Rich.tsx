import React, { FC } from 'react';

interface Props {
  html: string;
  className?: string;
  tag?: 'span' | 'p' | 'div';
}

/**
 * Renders a dictionary string that may contain trusted markup (`<b>`). All
 * runtime payment values interpolated into the string are HTML-escaped by the
 * caller (see `escapeHtml` in the payment page), so this is XSS-safe: only the
 * static `<b>` tags from our own i18n dictionaries survive as markup.
 */
const Rich: FC<Props> = ({ html, className, tag = 'span' }) => {
  const Tag = tag;
  return <Tag className={className} dangerouslySetInnerHTML={{ __html: html }} />;
};

export default Rich;
