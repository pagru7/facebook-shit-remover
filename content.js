(() => {
  const FILTER_MARK = 'data-fb-join-filtered';

  const joinTexts = [
    'dołącz',
    'join',
    'rejoindre',
    'beitreten',
    'unisciti',
    'unirse',
    'obserwuj',
  ];

  const postActionLabelHints = ['post', 'posta'];

  function normalizeText(value) {
    return (value || '').replace(/\s+/g, ' ').trim().toLowerCase();
  }

  function isJoinText(value) {
    const normalized = normalizeText(value);
    return joinTexts.includes(normalized);
  }

  function containsPostActionMenu(element) {
    const menuCandidates = element.querySelectorAll(
      '[aria-haspopup="menu"][aria-label]',
    );
    for (const menu of menuCandidates) {
      const label = normalizeText(menu.getAttribute('aria-label'));
      if (postActionLabelHints.some((hint) => label.includes(hint))) {
        return true;
      }
    }
    return false;
  }

  function scoreContainer(element) {
    let score = 0;

    if (element.matches('[role="article"]')) score += 4;
    if (element.matches('div[data-pagelet*="FeedUnit"]')) score += 3;

    if (element.querySelector('[data-ad-rendering-role="story_message"]'))
      score += 2;
    if (element.querySelector('[data-ad-rendering-role="profile_name"]'))
      score += 2;
    if (containsPostActionMenu(element)) score += 2;
    if (element.querySelector('a[aria-label]')) {
      const hasHideLink = Array.from(
        element.querySelectorAll('a[aria-label]'),
      ).some((link) => {
        const label = normalizeText(link.getAttribute('aria-label'));
        return label.includes('hide post') || label.includes('ukryj post');
      });
      if (hasHideLink) score += 1;
    }

    return score;
  }

  function findPostContainer(startElement) {
    const directArticle = startElement.closest('[role="article"]');
    if (directArticle) return directArticle;

    let current = startElement;
    let bestMatch = null;
    let bestScore = 0;
    let depth = 0;

    while (current && current !== document.body && depth < 18) {
      if (current instanceof HTMLElement) {
        const score = scoreContainer(current);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = current;
        }
      }

      current = current.parentElement;
      depth += 1;
    }

    return bestScore >= 4 ? bestMatch : null;
  }

  function hidePost(postElement) {
    if (!(postElement instanceof HTMLElement)) return;
    if (postElement.hasAttribute(FILTER_MARK)) return;

    postElement.setAttribute(FILTER_MARK, 'true');
    postElement.style.display = 'none';
  }

  function getCandidateElements(root) {
    const candidates = new Set();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

    let node = walker.nextNode();
    while (node) {
      if (isJoinText(node.nodeValue) && node.parentElement) {
        candidates.add(node.parentElement);
      }
      node = walker.nextNode();
    }

    return candidates;
  }

  function processRoot(root) {
    if (!root || !(root instanceof Node)) return;

    const candidates = getCandidateElements(root);
    for (const candidate of candidates) {
      const postContainer = findPostContainer(candidate);
      if (postContainer) {
        hidePost(postContainer);
      }
    }
  }

  let scanScheduled = false;

  function scheduleFullScan() {
    if (scanScheduled) return;
    scanScheduled = true;

    requestAnimationFrame(() => {
      scanScheduled = false;
      processRoot(document.body);
    });
  }

  processRoot(document.body);

  const observer = new MutationObserver((mutations) => {
    let shouldRescan = false;

    for (const mutation of mutations) {
      if (mutation.type !== 'childList' || mutation.addedNodes.length === 0)
        continue;
      shouldRescan = true;
      break;
    }

    if (shouldRescan) {
      scheduleFullScan();
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true,
  });
})();
