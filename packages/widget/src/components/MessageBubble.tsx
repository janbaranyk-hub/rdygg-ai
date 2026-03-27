import type { Message } from "../types";

interface Props {
  message: Message;
}

function renderTable(block: string): string {
  const rows = block.trim().split("\n").filter((r) => r.trim());
  if (rows.length < 2) return block;

  const parseRow = (row: string) =>
    row.split("|").map((c) => c.trim()).filter((_, i, a) => i > 0 && i < a.length);

  // Skip separator row (contains ---)
  const headerCells = parseRow(rows[0]);
  const dataRows = rows.slice(2); // skip header + separator

  let html = '<table class="rdy-table"><thead><tr>';
  for (const cell of headerCells) {
    html += `<th>${cell}</th>`;
  }
  html += "</tr></thead><tbody>";
  for (const row of dataRows) {
    const cells = parseRow(row);
    html += "<tr>";
    for (const cell of cells) {
      html += `<td>${cell}</td>`;
    }
    html += "</tr>";
  }
  html += "</tbody></table>";
  return html;
}

function renderMarkdown(text: string): string {
  // Extract tables first before other processing
  let result = text.replace(
    /(?:^|\n)(\|.+\|)\n(\|[\s:|-]+\|)\n((?:\|.+\|\n?)+)/g,
    (_, header, sep, body) => "\n" + renderTable(`${header}\n${sep}\n${body}`) + "\n",
  );

  result = result
    // Code blocks: ```...```
    .replace(
      /```(\w*)\n([\s\S]*?)```/g,
      '<pre class="bg-rdy-darker rounded p-2 my-1 overflow-x-auto text-xs"><code>$2</code></pre>',
    )
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-rdy-darker rounded px-1 text-xs">$1</code>')
    // Headers
    .replace(/^### (.+)$/gm, '<h4 class="rdy-h4">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 class="rdy-h3">$1</h3>')
    .replace(/^# (.+)$/gm, '<h2 class="rdy-h2">$1</h2>')
    // Horizontal rules
    .replace(/^---+$/gm, '<hr class="rdy-hr"/>')
    // Bold
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Links
    .replace(
      /\[([^\]]+)\]\(([^)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener" class="text-rdy-primary underline">$1</a>',
    )
    // Numbered lists
    .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
    // Bullet lists
    .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
    // Wrap consecutive <li> in <ul>/<ol>
    .replace(
      /((?:<li class="ml-4 list-disc">.*<\/li>\n?)+)/g,
      '<ul class="rdy-list">$1</ul>',
    )
    .replace(
      /((?:<li class="ml-4 list-decimal">.*<\/li>\n?)+)/g,
      '<ol class="rdy-list">$1</ol>',
    )
    // Paragraphs (double newline)
    .replace(/\n\n/g, '<br/><br/>')
    // Single newlines
    .replace(/\n/g, "<br/>");

  return result;
}

export function MessageBubble({ message }: Props) {
  const isUser = message.role === "user";
  const isStreamingEmpty = !isUser && message.isStreaming && !message.content;
  const showToolStatus = !isUser && message.isStreaming && message.toolStatus;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
          isUser
            ? "max-w-[85%] bg-rdy-user-bubble text-white rounded-br-md"
            : "max-w-[95%] bg-rdy-assistant-bubble text-rdy-text rounded-bl-md overflow-hidden"
        }`}
      >
        {isUser ? (
          <span>{message.content}</span>
        ) : (
          <>
            {isStreamingEmpty && (
              <div className={`flex flex-col items-start gap-1.5 py-0.5 ${showToolStatus ? "" : ""}`}>
                <div className="flex items-center gap-1.5">
                  <span className="rdy-typing-dot h-2 w-2 rounded-full bg-rdy-text-muted" />
                  <span className="rdy-typing-dot h-2 w-2 rounded-full bg-rdy-text-muted" />
                  <span className="rdy-typing-dot h-2 w-2 rounded-full bg-rdy-text-muted" />
                </div>
                {showToolStatus && (
                  <span className="text-xs text-rdy-text-muted">{message.toolStatus}</span>
                )}
              </div>
            )}
            {message.content && (
              <>
                <div
                  className="rdy-markdown [&_pre]:my-2 overflow-x-auto"
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(message.content),
                  }}
                />
                {showToolStatus && (
                  <div className="mt-2 pt-2 border-t border-rdy-border flex flex-col items-start gap-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="rdy-typing-dot h-2 w-2 rounded-full bg-rdy-text-muted" />
                      <span className="rdy-typing-dot h-2 w-2 rounded-full bg-rdy-text-muted" />
                      <span className="rdy-typing-dot h-2 w-2 rounded-full bg-rdy-text-muted" />
                    </div>
                    <span className="text-xs text-rdy-text-muted">{message.toolStatus}</span>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
