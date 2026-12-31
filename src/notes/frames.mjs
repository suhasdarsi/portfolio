// Frames round the parts of a note that can be wider than the text, so they scroll inside themselves and the page never
// moves sideways. Each is a stop for the keyboard, so it can be scrolled without a mouse.
// blood/markdown.blood does the same.
export function framesPlugin() {
  return {
    name: 'frames',
    element: {
      filter: ['table', 'pre'],
      visit(node, context) {
        if (node.tagName === 'table') {
          context.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['table-wrap'], tabIndex: 0, role: 'region', ariaLabel: 'Table' }, children: [] });
          return;
        }
        context.setProperty(node, 'tabIndex', 0);
        // The Copy button (CopyCode.astro) goes in this frame, over the block but outside what scrolls.
        context.wrapNode(node, { type: 'element', tagName: 'div', properties: { className: ['code'] }, children: [] });
      },
    },
  };
}
