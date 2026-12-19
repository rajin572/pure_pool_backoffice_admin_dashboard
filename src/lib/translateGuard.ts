/**
 * Browser page translation (Chrome "Translate to Spanish", Google Translate) swaps React's text nodes
 * for its own <font> nodes. React later removes or inserts next to a node that is no longer there and
 * the whole page crashes with "Failed to execute 'removeChild' on 'Node'" (facebook/react#11538).
 * These guards skip that one impossible DOM step instead of throwing, so translated pages keep working.
 */
if (typeof Node === "function" && Node.prototype) {
  const originalRemoveChild = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return originalRemoveChild.call(this, child) as T;
  };

  const originalInsertBefore = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, newNode: T, referenceNode: Node | null): T {
    if (referenceNode && referenceNode.parentNode !== this) return newNode;
    return originalInsertBefore.call(this, newNode, referenceNode) as T;
  };
}

export {};
