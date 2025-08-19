# email-unforward

Tiny TypeScript helpers to remove forwarded/quoted parts from emails.

## Install

    npm install email-unforward
    # or: yarn add email-unforward
    # or: pnpm add email-unforward

## Usage

### Import

    // ESM / TypeScript
    import { sanitizeTextContent, sanitizeHtmlContent } from "email-unforward";

    // CommonJS
    const { sanitizeTextContent, sanitizeHtmlContent } = require("email-unforward");

### Plain-text example

    const text = `Hello Alex!
    I don't want to talk to AI
    -----Original Message-----
    > Quoted text
    Another line`;

    console.log(sanitizeTextContent(text));
    // "Hello Alex!\nI don't want to talk to AI"

### HTML example

    const html = `<div>Reply</div><div class="gmail_quote">Quoted block</div>`;
    console.log(sanitizeHtmlContent(html));
    // "Reply"

## API (brief)

### sanitizeTextContent(text: string): string
Extracts the latest user-written part from a plain-text email thread.
- Normalizes CRLF → LF
- Cuts at common forward/reply markers (e.g., “-----Original Message-----”, long underscore separator)
- Removes lines beginning with “>” (quoted blocks)
- Trims surrounding whitespace

### sanitizeHtmlContent(html: string): string
Extracts the latest user-written part from an HTML email and returns plain text.
- Removes <script> and <style> blocks
- Cuts at Gmail/Outlook/Yahoo quote/signature containers (e.g., gmail_quote, yahoo_quoted, Outlook classes), <blockquote>, <hr>, or first mailto: link
- Converts remaining HTML to text and normalizes whitespace

## Notes
- Dependency-free and fast. Handles typical Gmail/Outlook/Yahoo outputs and localized reply headers.
- If you hit a format that slips through, please open an issue with a redacted sample and a failing test.

## License
MIT © 2025
