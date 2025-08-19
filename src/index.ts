export const sanitizeTextContent = (textContent: string): string => {
  if (!textContent) return '';

  const lines = textContent.replace(/\r\n/g, '\n').split('\n');

  const obviousMarkers = [
    '-----Original Message-----',
    '________________________________'
  ];

  for (const marker of obviousMarkers) {
    const idx = lines.findIndex(line => line.trim() === marker);
    if (idx !== -1) {
      const reply = lines.slice(0, idx)
        .filter(line => !line.trim().startsWith('>'))
        .join('\n').trim();
      return reply;
    }
  }
  let cutIndex: number | null = null;
  const timePattern = /\d{1,2}:\d{2}(\s*[AP]M)?/;

  for (let i = 0; i < lines.length - 1; i++) {
    const line = lines[i].trim();
    const nextLine = lines[i + 1] || '';
    const nextNextLine = lines[i + 2] || '';

    if (
      line.endsWith(':') &&
      (
        nextLine.trim().startsWith('>') ||
        nextNextLine.trim().startsWith('>')
      )
    ) {
      cutIndex = (i > 0 && lines[i - 1].trim() !== '' && timePattern.test(lines[i - 1].trim())) ? i - 1 : i;
      break;
    }
  }

  const userLines = cutIndex !== null ? lines.slice(0, cutIndex) : lines;

  const reply = userLines.filter(line => !line.trim().startsWith('>')).join('\n').trim();

  return reply;
};

export const sanitizeHtmlContent = (htmlContent: string): string => {
  if (!htmlContent) return '';

  let sanitizedHtml = htmlContent
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '');

  const separators = [
    /<div[^>]+class=["'][^"']*gmail_signature_prefix[^"']*["'][^>]*>/i,
    /<div[^>]+class=["'][^"']*gmail_signature[^"']*["'][^>]*>/i,
    /<div[^>]+class=["'][^"']*gmail_quote[^"']*["'][^>]*>/i,
    /<div[^>]+class=["'][^"']*outlook_quote[^"']*["'][^>]*>/i,
    /<div[^>]+class=["'][^"']*outlook_signature[^"']*["'][^>]*>/i,
    /<div[^>]+class=["'][^"']*divRplyFwdMsg[^"']*["'][^>]*>/i,
    /<div[^>]+class=["'][^"']*messageReplySection[^"']*["'][^>]*>/i,
    /<blockquote/i,
    /<div[^>]+id=["']?divRplyFwdMsg["']?[^>]*>/i,
    /<div[^>]+(id|class)=["'][^"']*yahoo_quoted[^"']*["'][^>]*>/i
  ];

  let earliestIndex: number | null = null;
  for (const sep of separators) {
    const match = sep.exec(sanitizedHtml);
    if (match && (earliestIndex === null || match.index < earliestIndex)) {
      earliestIndex = match.index;
    }
  }

  const mailtoIndex = sanitizedHtml.search(/<a\s+[^>]*href=["']mailto:/i);
  if (mailtoIndex !== -1 && (earliestIndex === null || mailtoIndex < earliestIndex)) {
    earliestIndex = mailtoIndex;
  }

  if (earliestIndex !== null) {
    sanitizedHtml = sanitizedHtml.slice(0, earliestIndex);
  }

  return htmlToPlainText(sanitizedHtml);
};

const htmlToPlainText = (html: string): string => {
  if (!html) return '';
  let sanitized = html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/[^>]+>\s*<[^/][^>]*>/g, ' ')
    .replace(/<\/?[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{2,}/g, '\n\n')
    .replace(/[ ]{2,}/g, ' ')
    .trim();
  return sanitized;
};