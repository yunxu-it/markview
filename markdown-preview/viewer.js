(async () => {
  const i18n = globalThis.MarkViewI18n, t = i18n.t;
  const local = location.protocol === 'file:';
  const restoringFolderDocument = Boolean(history.state?.markviewDocument?.folderId);
  const original = local ? (document.querySelector('body > pre')?.textContent ?? document.body.textContent) : '';
  let initialHtml = true;
  if (local && globalThis.chrome?.storage?.local) {
    try { initialHtml = (await chrome.storage.local.get('extendedHtml')).extendedHtml !== false; }
    catch { /* 与阅读设置一致，读取失败时使用默认值。 */ }
  }
  let initialResult;
  if (local && !restoringFolderDocument) {
    try { initialResult = renderMarkdown(original, location.href, initialHtml); }
    catch {
      const status = document.createElement('p');
      status.setAttribute('role', 'alert');
      i18n.set(status, 'renderOriginalFailed');
      document.body.prepend(status);
      return;
    }
  }
  document.body.replaceChildren();
  delete document.documentElement.dataset.markviewRestoring;
  document.body.innerHTML = `
    <a class="skip-link" href="#main" data-i18n="skipContent">跳到正文</a>
    <button id="restore" data-i18n-aria-label="expandOutline" data-i18n-title="expandOutline" aria-label="展开目录" aria-controls="sidebar" aria-expanded="false" title="展开目录">›</button>
    <aside id="sidebar" data-i18n-aria-label="sidebarLabel" aria-label="文件与标题目录">
      <div class="sidebar-heading">
        <div class="viewer-brand"><span aria-hidden="true">M</span><strong>墨览</strong>MarkView</div>
        <button id="toggle" data-i18n-aria-label="collapseOutline" data-i18n-title="collapseOutline" aria-controls="sidebar" aria-expanded="true"><svg class="sidebar-icon" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg></button>
      </div>
      <div class="sidebar-actions">
        <div class="sidebar-views" role="group" data-i18n-aria-label="navViews" aria-label="目录视图">
          <button id="view-chapters" type="button" aria-pressed="true" aria-controls="chapters-section"><svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg><span class="control-label" data-i18n="chapters">章节</span></button>
          <button id="view-files" type="button" aria-pressed="false" aria-controls="files-section"><svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 4v14M4 7h5M4 17h5"/><rect x="9" y="4" width="11" height="6" rx="1.5"/><rect x="9" y="14" width="11" height="6" rx="1.5"/></svg><span class="control-label" data-i18n="files">文件</span></button>
        </div>
        <details id="open-menu"><summary data-i18n-title="openTooltip" title="打开文件或文件夹"><svg class="sidebar-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 8V5.5A1.5 1.5 0 0 1 4.5 4H9l2 3h8.5A1.5 1.5 0 0 1 21 8.5V10M3 8h6l2 3h11l-3 9H3z"/></svg><span class="control-label" data-i18n="open">打开</span><svg class="open-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="open-options">
          <button id="open-file" type="button" data-i18n="openFile">打开文件</button>
          <button id="open-folder" type="button" data-i18n="openFolder">打开文件夹</button>
          <button id="forget-folder" type="button" data-i18n="forgetFolder" hidden>忘记文件夹</button>
        </div></details>
      </div>
      <input id="file-input" type="file" accept=".md,.markdown,.mdown" hidden>
      <div id="files-section" hidden>
        <button id="resume-folder" type="button" data-i18n="resumeFolder" hidden>继续读取文件夹</button>
        <button id="folder-fallback" type="button" data-i18n="folderFallback" hidden>兼容方式选择文件夹</button>
        <input id="folder-input" type="file" webkitdirectory hidden>
        <p id="files-hint" data-i18n="folderHint">通过“打开”选择文件夹，即可浏览 Markdown 文件树。</p>
        <p id="folder-name"></p>
        <nav id="files" data-i18n-aria-label="filesLabel" aria-label="Markdown 文件"></nav>
      </div>
      <div id="chapters-section">
        <input id="toc-search" type="search" data-i18n-placeholder="searchPlaceholder" data-i18n-aria-label="searchLabel" placeholder="搜索目录" aria-label="搜索目录标题" aria-controls="toc" autocomplete="off">
        <p id="toc-search-status" role="status"></p>
        <nav id="toc" data-i18n-aria-label="tocLabel" aria-label="文档章节"></nav>
      </div>
      <div id="folder-location"></div>
    </aside>
    <div id="sidebar-resizer" role="separator" tabindex="0" data-i18n-aria-label="resizerLabel" data-i18n-title="resizerTitle" aria-label="调整目录宽度" aria-orientation="vertical" aria-controls="sidebar" title="拖动调整目录宽度，双击恢复默认；方向键微调，Enter 恢复默认"></div>
    <main id="main" tabindex="-1">
      <header class="reader-bar">
        <span id="document-path" dir="auto"></span>
      </header>
      <div id="status" role="status"></div>
      <div id="image-status" role="status"></div>
      <details id="format-check" lang="zh-CN" hidden>
        <summary id="format-summary"></summary>
        <p>以下为疑似格式问题，仅供参考，不会修改原文。行号对应 Markdown 源文件。</p>
        <ol id="format-issues"></ol>
      </details>
      <article class="markdown-body" id="article"></article></main>`;
  const $ = id => document.getElementById(id);
  const message = (id, key, values) => i18n.set($(id), key, values);
  i18n.translate();
  let updateActiveHeading = () => {}, revealActiveHeading = () => {}, headingFrame = 0;
  const copyTimers = new Set();
  const scheduleHeadingUpdate = () => {
    if (headingFrame) return;
    headingFrame = requestAnimationFrame(() => {
      headingFrame = 0;
      updateActiveHeading();
    });
  };
  window.addEventListener('scroll', scheduleHeadingUpdate, { passive: true });
  window.addEventListener('resize', scheduleHeadingUpdate);
  // 图片加载、侧栏调宽和状态提示都可能改变标题位置。
  const contentObserver = new ResizeObserver(scheduleHeadingUpdate);
  contentObserver.observe($('main'));
  let generation = 0;
  const resizer = $('sidebar-resizer');
  const widthKey = 'sidebarWidth';
  const storage = globalThis.chrome?.storage?.local;
  let documentVersion = 0, navigationVersion = 0;
  const preferences = globalThis.MarkViewSettings;
  let readingSettings = { ...preferences.defaults, extendedHtml: initialHtml };
  let refreshArticle;
  const changedReadingKeys = new Set();
  const applyReadingSettings = settings => {
    const previous = readingSettings.extendedHtml;
    readingSettings = preferences.apply(settings);
    if (previous !== readingSettings.extendedHtml) refreshArticle?.();
    scheduleHeadingUpdate();
  };
  applyReadingSettings(readingSettings);
  if (storage) chrome.storage.onChanged.addListener((changes, areaName) => {
    if (areaName !== 'local') return;
    const updated = {};
    for (const key of preferences.keys) {
      if (!Object.hasOwn(changes, key)) continue;
      changedReadingKeys.add(key);
      updated[key] = changes[key].newValue;
    }
    if (!Object.keys(updated).length) return;
    const next = preferences.normalize({ ...readingSettings, ...updated });
    if (preferences.keys.every(key => next[key] === readingSettings[key])) return;
    // 图标弹出页的调整也属于用户操作，不能再被待完成的阅读位置恢复覆盖。
    navigationVersion++;
    applyReadingSettings(next);
  });
  // 先订阅再读取，逐项保留读取期间收到的新设置，避免旧快照覆盖实时调整。
  const readingSettingsReady = (async () => {
    if (!storage) return;
    try {
      const saved = await storage.get(preferences.keys), initial = { ...readingSettings };
      for (const key of preferences.keys) if (!changedReadingKeys.has(key)) initial[key] = saved[key];
      applyReadingSettings(initial);
    } catch { /* 读取失败时保留默认值或已收到的实时设置。 */ }
  })();
  let positionKey = null, positionReady = false, positionDirty = false, positionTimer = 0;
  history.scrollRestoration = 'manual';
  const savePosition = () => {
    clearTimeout(positionTimer);
    if (!storage || !positionKey || !positionReady || !positionDirty) return;
    positionDirty = false;
    const key = positionKey, top = Math.max(0, Math.round(window.scrollY));
    chrome.runtime.sendMessage({ type: 'reading-position:set', key, top }).then(result => {
      if (!result?.ok && key === positionKey) positionDirty = true;
    }).catch(() => { if (key === positionKey) positionDirty = true; });
  };
  const queuePositionSave = () => {
    if (!positionReady) return;
    positionDirty = true;
    clearTimeout(positionTimer);
    positionTimer = setTimeout(savePosition, 250);
  };
  const markNavigation = () => { navigationVersion++; };
  const fileFragment = '#markview-file=';
  const articleHash = () => {
    const hash = location.hash;
    if (!hash.startsWith(fileFragment)) return hash.slice(1);
    return hash.match(/&heading=([^&]*)$/)?.[1] ?? '';
  };
  // 地址栏保留 Chrome 实际打开的文件，片段显示文件树中的相对路径和可选锚点。
  const replaceReaderLocation = (state, anchor = '') => {
    const path = state?.markviewDocument?.path;
    const fragment = path
      ? fileFragment + path.split('/').map(encodeURIComponent).join('/') + (anchor ? '&heading=' + anchor : '')
      : anchor ? '#' + anchor : '';
    history.replaceState(state, '', location.href.split('#')[0] + fragment);
  };
  // 仅在正文区域查找标题 id 或显式 data-anchor，支持编码、大小写及 GitHub user-content- 前缀回退。
  const findArticleTarget = raw => {
    if (!raw) return null;
    const article = $('article');
    const lookupExact = id => {
      if (!id) return null;
      const escaped = CSS.escape(id);
      return article.querySelector(`[id="${escaped}"], [data-anchor="${escaped}"]`);
    };
    const lookupFolded = id => {
      if (!id) return null;
      const lower = id.toLowerCase();
      for (const node of article.querySelectorAll('[id], [data-anchor]')) {
        const anchor = node.dataset.anchor, nodeId = node.id;
        if ((anchor && anchor.toLowerCase() === lower) || (nodeId && nodeId.toLowerCase() === lower)) return node;
      }
      return null;
    };
    let decoded = raw;
    try { decoded = decodeURIComponent(raw); } catch {}
    const candidates = [decoded];
    if (decoded !== raw) candidates.push(raw);
    for (const candidate of [...candidates]) {
      if (/^user-content-/i.test(candidate)) candidates.push(candidate.slice(13));
      else candidates.push('user-content-' + candidate);
    }
    for (const candidate of candidates) {
      const exact = lookupExact(candidate);
      if (exact) return exact;
    }
    for (const candidate of candidates) {
      const folded = lookupFolded(candidate);
      if (folded) return folded;
    }
    return null;
  };
  const scrollToArticleTarget = (target, { smooth = true, updateHash = true } = {}) => {
    if (!target) return false;
    markNavigation();
    target.scrollIntoView(smooth ? { behavior: 'smooth' } : undefined);
    if (updateHash) {
      const targetId = target.dataset.anchor || target.id;
      if (targetId) replaceReaderLocation(history.state, encodeURIComponent(targetId));
    }
    scheduleHeadingUpdate();
    return true;
  };
  $('article').addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target?.closest?.('a[href^="#"]');
    if (!link || !$('article').contains(link)) return;
    // 始终拦截正文页内链接，目标缺失时也不放行给浏览器滚向扩展界面控件。
    event.preventDefault();
    scrollToArticleTarget(findArticleTarget(link.getAttribute('href').slice(1)));
  });
  window.addEventListener('scroll', queuePositionSave, { passive: true });
  window.addEventListener('wheel', markNavigation, { passive: true });
  window.addEventListener('touchstart', markNavigation, { passive: true });
  document.addEventListener('pointerdown', markNavigation, { passive: true });
  document.addEventListener('keydown', markNavigation);
  window.addEventListener('hashchange', () => {
    markNavigation();
    const target = findArticleTarget(articleHash());
    if (target) {
      target.scrollIntoView();
      scheduleHeadingUpdate();
    }
  });
  window.addEventListener('pagehide', savePosition);
  document.addEventListener('visibilitychange', () => { if (document.hidden) savePosition(); });
  // 后台保存哈希标识、滚动数值和访问时间；异步读取期间若用户已操作，则不再跳动页面。
  const restorePosition = async (identity, version, navigation) => {
    if (!storage || !identity) return;
    try {
      const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(identity));
      const key = 'readingPosition:' + Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
      const [saved] = await Promise.all([chrome.runtime.sendMessage({ type: 'reading-position:get', key }), widthReady, sidebarReady, readingSettingsReady]);
      if (!saved?.ok) return;
      await new Promise(resolve => requestAnimationFrame(resolve));
      if (version !== documentVersion) return;
      positionKey = key;
      positionReady = true;
      const top = saved.top;
      if (navigation === navigationVersion) {
        const anchor = articleHash();
        if (anchor) {
          findArticleTarget(anchor)?.scrollIntoView();
        } else if (Number.isFinite(top) && top >= 0) window.scrollTo(0, top);
      }
      if (navigation !== navigationVersion) queuePositionSave();
      scheduleHeadingUpdate();
    } catch { /* 存储或哈希不可用时仍可正常阅读。 */ }
  };
  let preferredWidth = null, widthChanged = false, drag = null;
  // 窗口缩小时临时限制显示宽度，不覆盖用户原来的设置。
  const widthBounds = () => {
    const max = Math.max(1, Math.min(600, innerWidth - (innerWidth <= 760 ? 48 : 320)));
    return { min: Math.min(200, max), max };
  };
  const applyWidth = () => {
    const { min, max } = widthBounds();
    const width = Math.round(Math.max(min, Math.min(max, preferredWidth ?? (innerWidth <= 760 ? 240 : 264))));
    document.documentElement.style.setProperty('--sidebar', width + 'px');
    resizer.setAttribute('aria-valuemin', String(min));
    resizer.setAttribute('aria-valuemax', String(max));
    resizer.setAttribute('aria-valuenow', String(width));
    return width;
  };
  const saveWidth = () => {
    if (!storage) return;
    const update = preferredWidth === null ? storage.remove(widthKey) : storage.set({ [widthKey]: preferredWidth });
    update.catch(() => {});
  };
  const resetWidth = () => {
    widthChanged = true;
    preferredWidth = null;
    applyWidth();
    saveWidth();
  };
  applyWidth();
  const widthReady = storage ? storage.get(widthKey).then(settings => {
    if (widthChanged || !Number.isFinite(settings[widthKey]) || settings[widthKey] < 200 || settings[widthKey] > 600) return;
    preferredWidth = settings[widthKey];
    applyWidth();
  }).catch(() => {}) : Promise.resolve();
  resizer.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || drag) return;
    event.preventDefault();
    widthChanged = true;
    drag = { id: event.pointerId, x: event.clientX, width: applyWidth(), preferred: preferredWidth };
    resizer.setPointerCapture(event.pointerId);
    resizer.focus();
    document.body.classList.add('sidebar-resizing');
  });
  resizer.addEventListener('pointermove', event => {
    if (!drag || event.pointerId !== drag.id) return;
    preferredWidth = drag.width + event.clientX - drag.x;
    preferredWidth = applyWidth();
  });
  const finishResize = event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (event.type === 'pointercancel') preferredWidth = drag.preferred;
    drag = null;
    document.body.classList.remove('sidebar-resizing');
    if (resizer.hasPointerCapture(event.pointerId)) resizer.releasePointerCapture(event.pointerId);
    applyWidth();
    saveWidth();
  };
  resizer.addEventListener('pointerup', finishResize);
  resizer.addEventListener('pointercancel', finishResize);
  resizer.addEventListener('lostpointercapture', finishResize);
  resizer.addEventListener('dblclick', resetWidth);
  resizer.addEventListener('keydown', event => {
    if (drag) return;
    if (event.key === 'Enter') { event.preventDefault(); resetWidth(); return; }
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    widthChanged = true;
    const { min, max } = widthBounds(), step = event.shiftKey ? 40 : 10;
    preferredWidth = event.key === 'Home' ? min : event.key === 'End' ? max : applyWidth() + (event.key === 'ArrowLeft' ? -step : step);
    preferredWidth = applyWidth();
    saveWidth();
  });
  window.addEventListener('resize', applyWidth);
  const sidebarKey = 'sidebarHidden';
  let sidebarChanged = false;
  const saveSidebar = async hidden => {
    if (!storage) return;
    try { await storage.set({ [sidebarKey]: hidden }); }
    catch { /* 存储不可用时仍可正常展开和收起侧栏。 */ }
  };
  const setSidebar = (hidden, remember = true) => {
    document.body.classList.toggle('sidebar-hidden', hidden);
    $('toggle').setAttribute('aria-expanded', String(!hidden));
    $('restore').setAttribute('aria-expanded', String(!hidden));
    if (remember) {
      sidebarChanged = true;
      saveSidebar(hidden);
      (hidden ? $('restore') : $('toggle')).focus();
    }
    if (!hidden) revealActiveHeading();
  };
  // 恢复偏好不抢焦点；读取期间若已切换侧栏，则保留用户刚选择的状态。
  const sidebarReady = (async () => {
    if (innerWidth <= 760) setSidebar(true, false);
    if (!storage) return;
    try {
      const settings = await storage.get(sidebarKey);
      if (!sidebarChanged && typeof settings[sidebarKey] === 'boolean') setSidebar(settings[sidebarKey], false);
    } catch { /* 读取失败时沿用当前窗口宽度对应的默认状态。 */ }
  })();
  $('toggle').addEventListener('click', () => setSidebar(!document.body.classList.contains('sidebar-hidden')));
  $('restore').addEventListener('click', () => setSidebar(false));
  const closeOpenMenu = () => { $('open-menu').open = false; };
  document.addEventListener('pointerdown', event => { if (!$('open-menu').contains(event.target)) closeOpenMenu(); });
  $('open-menu').addEventListener('keydown', event => {
    if (event.key === 'Escape') { event.preventDefault(); closeOpenMenu(); $('open-menu').querySelector('summary').focus(); }
  });
  $('open-file').addEventListener('click', async () => {
    closeOpenMenu();
    if (local || typeof window.showOpenFilePicker !== 'function') { $('file-input').click(); return; }
    try {
      const [handle] = await window.showOpenFilePicker({ types: [{ description: 'Markdown', accept: { 'text/markdown': ['.md', '.markdown', '.mdown'] } }] });
      readFile({ name: handle.name, handle });
    } catch (error) {
      if (error.name !== 'AbortError') message('status', 'filePickerFailed');
    }
  });
  $('file-input').addEventListener('change', event => {
    const file = event.target.files[0];
    event.target.value = '';
    readFile(file);
  });
  let activeFile = null, currentDocument = null, directoryHandle = null, rememberedFolder = null, folderGeneration = 0;
  let documentName = '';
  let fileEntries = [], fileButtons = new Map(), sidebarView = 'chapters';
  let folderWriteQueue = Promise.resolve();
  // 目录标识用于核对标签页历史记录，避免同名文件夹被误恢复。
  const folderStore = (operation, folder) => new Promise((resolve, reject) => {
    const open = indexedDB.open('markview-folders', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('handles');
    open.onerror = () => reject(open.error);
    open.onblocked = () => reject(new Error('目录存储被占用'));
    open.onsuccess = () => {
      const database = open.result;
      try {
        const transaction = database.transaction('handles', 'readwrite'), store = transaction.objectStore('handles');
        let result;
        transaction.oncomplete = () => { database.close(); resolve(result); };
        transaction.onabort = () => { database.close(); reject(transaction.error); };
        transaction.onerror = () => { database.close(); reject(transaction.error); };
        if (operation === 'restore') {
          const request = store.get('last-folder');
          request.onsuccess = () => {
            const saved = request.result;
            if (saved?.kind === 'directory') {
              result = { handle: saved, id: crypto.randomUUID() };
              store.put(result, 'last-folder');
            } else result = saved;
          };
        } else if (folder) store.put(folder, 'last-folder');
        else store.delete('last-folder');
      } catch (error) { database.close(); reject(error); }
    };
  });
  const saveFolder = folder => {
    const update = folderWriteQueue.then(() => folderStore('save', folder));
    folderWriteQueue = update.catch(() => {});
    return update;
  };
  const viewScroll = { chapters: 0, files: 0 };
  const isMarkdown = file => /\.(md|markdown|mdown)$/i.test(file.name);
  const isImage = file => /\.(png|apng|jpe?g|jfif|gif|webp|avif|svg|bmp|ico)$/i.test(file.name);
  const markActiveFile = button => {
    activeFile?.removeAttribute('aria-current');
    activeFile = button?.isConnected ? button : null;
    activeFile?.setAttribute('aria-current', 'page');
    let parent = activeFile?.closest('details');
    while (parent) { parent.open = true; parent = parent.parentElement.closest('details'); }
  };
  const setView = view => {
    viewScroll[sidebarView] = $('sidebar').scrollTop;
    sidebarView = view;
    $('chapters-section').hidden = view !== 'chapters';
    $('files-section').hidden = view !== 'files';
    $('view-chapters').setAttribute('aria-pressed', String(view === 'chapters'));
    $('view-files').setAttribute('aria-pressed', String(view === 'files'));
    $('sidebar').scrollTop = viewScroll[view];
    if (view === 'chapters') revealActiveHeading();
  };
  $('view-chapters').addEventListener('click', () => setView('chapters'));
  $('view-files').addEventListener('click', () => setView('files'));
  const folderNode = name => ({ name, folders: new Map(), files: [] });
  const compare = (left, right) => left.name.localeCompare(right.name, 'zh-CN', { numeric: true });
  // 文件句柄用于精确定位；普通选择或拖入的文件只有在名称、内容唯一匹配时才关联。
  const findCurrentEntry = async (entries, handle, current) => {
    if (!current) return null;
    if (handle && current.handle) {
      const relative = await handle.resolve(current.handle);
      return relative ? entries.find(entry => entry.path === handle.name + '/' + relative.join('/')) : null;
    }
    let candidates = entries.filter(entry => entry.name === current.name);
    if (current.url) {
      try {
        const path = decodeURIComponent(new URL(current.url).pathname);
        candidates = candidates.filter(entry => path.endsWith('/' + entry.path));
      } catch { return null; }
    }
    if (candidates.length !== 1) return null;
    const entry = candidates[0], file = entry.handle ? await entry.handle.getFile() : entry.file;
    return await file.text() === current.source ? entry : null;
  };
  const renderFolder = async (root, handle, request, images, folderId = null) => {
    const entries = [], buttons = new Map();
    const appendFiles = (folder, parent) => {
      const list = document.createElement('ul');
      for (const child of [...folder.folders.values()].sort(compare)) {
        const item = document.createElement('li'), details = document.createElement('details'), summary = document.createElement('summary');
        summary.textContent = child.name;
        details.append(summary);
        appendFiles(child, details);
        item.append(details);
        list.append(item);
      }
      for (const entry of folder.files.sort(compare)) {
        entry.images = images;
        entry.folderId = folderId;
        const item = document.createElement('li'), button = document.createElement('button');
        button.type = 'button';
        button.textContent = entry.name;
        button.title = entry.path;
        button.setAttribute('aria-label', entry.path);
        button.addEventListener('click', () => readFile(entry, button));
        item.append(button);
        list.append(item);
        entries.push(entry);
        buttons.set(entry.path, button);
      }
      parent.append(list);
    };
    const fragment = document.createDocumentFragment();
    appendFiles(root, fragment);
    if (request !== folderGeneration) return;
    if (!entries.length) {
      message('files-hint', 'folderEmptyTypes');
      return false;
    }
    directoryHandle = handle;
    if (imageEntry) loadArticleImages(null);
    fileEntries = entries;
    fileButtons = buttons;
    markActiveFile(null);
    $('files').replaceChildren(fragment);
    message('folder-name', entries.length === 1 ? 'folderCountOne' : 'folderCountMany', { name: root.name, count: entries.length });
    message('files-hint', 'folderSwitch');
    message('folder-location', 'folderLocation', { name: root.name });
    const current = currentDocument;
    try {
      const entry = await findCurrentEntry(entries, handle, current);
      if (request === folderGeneration && current === currentDocument && entry) {
        markActiveFile(buttons.get(entry.path));
        if (!current.url) loadArticleImages(entry);
      }
    } catch { /* 当前文档未能关联时仍可从文件树选择，不影响正文。 */ }
    return true;
  };
  const loadDirectory = async ({ handle, id }, request, restoreGeneration = null) => {
    const images = new Map();
    message('files-hint', 'folderLoading');
    const scan = async (directory, path) => {
      const node = folderNode(directory.name);
      for await (const entry of directory.values()) {
        if (request !== folderGeneration) return node;
        if (entry.kind === 'directory') {
          const child = await scan(entry, path + '/' + entry.name);
          if (child.files.length || child.folders.size) node.folders.set(child.name, child);
        } else if (isMarkdown(entry)) node.files.push({ name: entry.name, path: path + '/' + entry.name, handle: entry });
        else if (isImage(entry)) images.set(path + '/' + entry.name, entry);
      }
      return node;
    };
    const loaded = await renderFolder(await scan(handle, handle.name), handle, request, images, id);
    const saved = history.state?.markviewDocument;
    if (request === folderGeneration && generation === restoreGeneration && saved?.folderId === id) {
      const button = loaded && fileButtons.get(saved.path);
      if (button) {
        const entry = fileEntries.find(file => file.path === saved.path);
        await readFile(entry, button, true);
      } else {
        replaceReaderLocation(null);
        message('status', 'folderDocumentMissing');
      }
    }
    return loaded;
  };
  const restoreFolder = async () => {
    const request = folderGeneration, restoreGeneration = generation;
    try {
      const folder = await folderStore('restore');
      if (request !== folderGeneration || folder?.handle?.kind !== 'directory') return;
      const { handle, id } = folder;
      rememberedFolder = folder;
      $('forget-folder').hidden = false;
      if (history.state?.markviewDocument?.folderId === id && generation === restoreGeneration) setView('files');
      const permission = await handle.queryPermission({ mode: 'read' });
      if (request !== folderGeneration) return;
      if (permission === 'granted') await loadDirectory(folder, request, restoreGeneration);
      else {
        message('folder-name', null);
        $('folder-name').textContent = handle.name;
        message('folder-location', 'folderLocation', { name: handle.name });
        message('files-hint', 'folderRemembered');
        $('resume-folder').hidden = false;
      }
    } catch {
      if (request === folderGeneration && rememberedFolder) {
        message('files-hint', 'folderUnavailable');
        $('resume-folder').hidden = false;
      }
    }
  };
  $('resume-folder').addEventListener('click', async () => {
    if (!rememberedFolder) return;
    const request = ++folderGeneration;
    try {
      // 权限申请直接来自点击；自动恢复只查询权限，不弹授权框。
      const permission = await rememberedFolder.handle.requestPermission({ mode: 'read' });
      if (request !== folderGeneration) return;
      if (permission !== 'granted') { message('files-hint', 'folderPermission'); return; }
      const restoreGeneration = ++generation;
      if (await loadDirectory(rememberedFolder, request, restoreGeneration) && request === folderGeneration) $('resume-folder').hidden = true;
    } catch { if (request === folderGeneration) message('files-hint', 'folderReadFailed'); }
  });
  $('forget-folder').addEventListener('click', async () => {
    closeOpenMenu();
    const request = ++folderGeneration;
    generation++;
    rememberedFolder = directoryHandle = null;
    if (history.state?.markviewDocument) replaceReaderLocation(null);
    loadArticleImages(null);
    fileEntries = [];
    fileButtons.clear();
    markActiveFile(null);
    $('files').replaceChildren();
    message('folder-location', null);
    message('folder-name', null);
    $('resume-folder').hidden = $('forget-folder').hidden = true;
    message('files-hint', 'folderHint');
    if (!currentDocument && waitingForFolderDocument) {
      waitingForFolderDocument = false;
      message('status', null);
      showInitial();
    }
    try { await saveFolder(null); }
    catch { if (request === folderGeneration) { message('files-hint', 'folderForgetFailed'); $('forget-folder').hidden = false; } }
  });
  // 仅枚举已授权目录，正文按需读取；不请求写权限，不自动使用“上传”方式回退。
  $('open-folder').addEventListener('click', async () => {
    closeOpenMenu();
    setView('files');
    if (typeof window.showDirectoryPicker !== 'function') {
      message('files-hint', 'folderUnsupported');
      $('folder-fallback').hidden = false;
      return;
    }
    const request = ++folderGeneration;
    try {
      const options = { mode: 'read', id: 'markview-folder' };
      if (directoryHandle || currentDocument?.handle || rememberedFolder) options.startIn = currentDocument?.handle ?? directoryHandle ?? rememberedFolder.handle;
      const handle = await window.showDirectoryPicker(options);
      if (request !== folderGeneration) return;
      const sameFolder = rememberedFolder && await handle.isSameEntry(rememberedFolder.handle);
      if (request !== folderGeneration) return;
      const folder = sameFolder ? rememberedFolder : { handle, id: crypto.randomUUID() };
      generation++;
      const loaded = await loadDirectory(folder, request);
      if (!loaded || request !== folderGeneration) return;
      rememberedFolder = folder;
      if (history.state?.markviewDocument && history.state.markviewDocument.folderId !== folder.id) {
        replaceReaderLocation(null);
        if (!currentDocument && waitingForFolderDocument) {
          waitingForFolderDocument = false;
          message('status', null);
          showInitial();
        }
      }
      $('resume-folder').hidden = true;
      $('forget-folder').hidden = false;
      try { await saveFolder(folder); }
      catch { if (request === folderGeneration) message('files-hint', 'folderSaveFailed'); }
    } catch (error) {
      if (request !== folderGeneration) return;
      if (error.name === 'AbortError') return;
      message('files-hint', error.name === 'SecurityError' ? 'folderSecurity' : 'folderLoadFailed');
      $('folder-fallback').hidden = false;
    }
  });
  $('folder-fallback').addEventListener('click', () => {
    if (!('webkitdirectory' in $('folder-input'))) { message('files-hint', 'folderFallbackUnsupported'); return; }
    message('files-hint', 'folderFallbackNotice');
    $('folder-input').click();
  });
  $('folder-input').addEventListener('change', event => {
    const files = Array.from(event.target.files);
    const markdown = files.filter(isMarkdown);
    const images = new Map(files.filter(isImage).map(file => [file.webkitRelativePath, file]));
    event.target.value = '';
    if (!markdown.length) { message('files-hint', 'folderEmpty'); return; }
    const request = ++folderGeneration, root = folderNode(markdown[0].webkitRelativePath.split('/')[0]);
    generation++;
    for (const file of markdown) {
      const parts = file.webkitRelativePath.split('/').slice(1);
      let folder = root;
      for (const name of parts.slice(0, -1)) {
        if (!folder.folders.has(name)) folder.folders.set(name, folderNode(name));
        folder = folder.folders.get(name);
      }
      folder.files.push({ name: file.name, path: file.webkitRelativePath, file });
    }
    renderFolder(root, null, request, images);
  });
  let filterToc = () => {};
  $('toc-search').addEventListener('input', () => filterToc());
  $('toc-search').addEventListener('keydown', event => {
    if (event.isComposing) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      $('toc-search').value = '';
      filterToc();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      $('toc').querySelector('a.toc-match')?.click();
    }
  });
  // 按单元格视觉宽度区分短字段列与长内容列：短列保单行，长列优先换行；仅单一持续长说明列在宽容器下保底最小宽度。
  const cellWidth = text => {
    let width = 0;
    for (const char of text.trim().replace(/\s+/g, ' ')) {
      width += /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE10-\uFE6F\uFF00-\uFF60\uFFE0-\uFFE6]/.test(char) ? 2 : 1;
    }
    return width;
  };
  const enhanceTables = root => {
    root.querySelectorAll('table').forEach(table => {
      const rows = [...table.rows];
      if (!rows.length || table.querySelector('[colspan], [rowspan]')) return;
      const columnCount = Math.max(...rows.map(row => row.cells.length));
      const dataRows = rows.length > 1 ? rows.slice(1) : rows;
      const longColumns = [], steadyWideColumns = [];
      for (let column = 0; column < columnCount; column++) {
        let maxWidth = 0;
        for (const row of rows) {
          const cell = row.cells[column];
          if (cell) maxWidth = Math.max(maxWidth, cellWidth(cell.textContent));
        }
        if (maxWidth <= 12) {
          for (const row of rows) row.cells[column]?.classList.add('col-compact');
        } else if (maxWidth > 24) {
          longColumns.push(column);
          const widths = dataRows.map(row => row.cells[column] ? cellWidth(row.cells[column].textContent) : 0).sort((a, b) => a - b);
          if (widths[widths.length >> 1] > 24) steadyWideColumns.push(column);
        }
      }
      for (const column of longColumns) {
        for (const row of rows) row.cells[column]?.classList.add('col-wide');
      }
      if (steadyWideColumns.length === 1 && longColumns.length === 1 && columnCount > 1) {
        const column = steadyWideColumns[0];
        for (const row of rows) row.cells[column]?.classList.add('col-wide-floor');
      }
    });
  };
  let imageEntry = null, imageRevision = 0;
  const imageURLs = new Set();
  // 只查已选目录的图片索引，禁止越过根目录或用编码分隔符改变路径层级。
  const findImage = (entry, value) => {
    const parts = entry.path.split('/').slice(0, -1);
    for (const segment of value.split(/[?#]/, 1)[0].replaceAll('\\', '/').split('/')) {
      const name = decodeURIComponent(segment);
      if (!name || name === '.') continue;
      if (/[/\\]/.test(name)) return null;
      if (name === '..') {
        if (parts.length <= 1) return null;
        parts.pop();
      } else parts.push(name);
    }
    return entry.images.get(parts.join('/'));
  };
  function loadArticleImages(entry) {
    imageEntry = entry;
    const revision = ++imageRevision, pending = new Map();
    for (const url of imageURLs) URL.revokeObjectURL(url);
    imageURLs.clear();
    message('image-status', null);
    const failed = () => {
      if (revision === imageRevision) message('image-status', entry ? 'imageMissing' : 'imageFolder');
    };
    const resolve = async candidate => {
      const match = candidate.trim().match(/^markview-local:([^ ]+)(.*)$/);
      if (!match) return candidate;
      if (!entry) { failed(); return ''; }
      try {
        const source = findImage(entry, decodeURIComponent(match[1]));
        if (!source) { failed(); return ''; }
        if (!pending.has(source)) {
          pending.set(source, (async () => {
            const file = source.getFile ? await source.getFile() : source;
            if (revision !== imageRevision) return '';
            const url = URL.createObjectURL(file);
            imageURLs.add(url);
            return url;
          })());
        }
        return (await pending.get(source)) + match[2];
      } catch (error) {
        if (!(error instanceof URIError || error instanceof DOMException)) throw error;
        failed();
        return '';
      }
    };
    for (const node of $('article').querySelectorAll('[data-local-src], [data-local-srcset]')) {
      for (const attr of ['src', 'srcset']) {
        const value = node.getAttribute('data-local-' + attr);
        if (!value) continue;
        node.removeAttribute(attr);
        Promise.all(value.split(', ').map(resolve)).then(values => {
          if (revision !== imageRevision) return;
          const urls = values.filter(Boolean).join(', ');
          if (urls) {
            node.onerror = failed;
            node.setAttribute(attr, urls);
          }
        });
      }
    }
  }
  function show(source, name, baseURL, prepared, identity = null, entry = null) {
    const result = prepared ?? renderMarkdown(source, baseURL, readingSettings.extendedHtml);
    refreshArticle = () => {
      const top = window.scrollY;
      renderArticle(renderMarkdown(source, baseURL, readingSettings.extendedHtml));
      window.scrollTo(0, top);
      scheduleHeadingUpdate();
    };
    savePosition();
    const version = ++documentVersion, navigation = navigationVersion;
    positionKey = null;
    positionReady = false;
    positionDirty = false;
    imageEntry = entry;
    renderArticle(result);
    documentName = name;
    $('document-path').textContent = name.replaceAll('/', '  /  ');
    $('document-path').title = name;
    document.title = name + ' · ' + t('brand');
    window.scrollTo(0, 0);
    findArticleTarget(articleHash())?.scrollIntoView();
    scheduleHeadingUpdate();
    restorePosition(identity, version, navigation);
  }
  function renderArticle(result) {
    copyTimers.forEach(timer => clearTimeout(timer));
    copyTimers.clear();
    const template = document.createElement('template');
    template.innerHTML = result.html;
    for (const node of template.content.querySelectorAll('img, source')) {
      for (const attr of ['src', 'srcset']) {
        const value = node.getAttribute(attr);
        if (!value || !/(^|, )markview-local:/.test(value)) continue;
        node.setAttribute('data-local-' + attr, value);
        node.removeAttribute(attr);
      }
    }
    $('article').replaceChildren(template.content);
    loadArticleImages(imageEntry);
    enhanceTables($('article'));
    globalThis.MarkViewFormatDiagnostics.render($('format-check'), result.diagnostics);
    $('article').querySelectorAll('pre > code').forEach(code => {
      const pre = code.parentElement, block = document.createElement('div'), button = document.createElement('button');
      block.className = 'code-block';
      button.className = 'copy-code';
      button.type = 'button';
      i18n.set(button, 'copy');
      i18n.set(button, 'copyLabel', {}, 'aria-label');
      button.setAttribute('aria-live', 'polite');
      pre.before(block);
      block.append(pre, button);
      let resetTimer;
      button.addEventListener('click', async () => {
        clearTimeout(resetTimer);
        copyTimers.delete(resetTimer);
        button.disabled = true;
        i18n.set(button, 'copyPending');
        i18n.set(button, 'copyPending', {}, 'aria-label');
        button.dataset.feedback = 'pending';
        try {
          // 只复制代码文本，避免把高亮标签和按钮文案带入剪贴板。
          await navigator.clipboard.writeText(code.textContent);
          i18n.set(button, 'copyDone');
          i18n.set(button, 'copyDoneLabel', {}, 'aria-label');
        } catch {
          i18n.set(button, 'copyFailed');
          i18n.set(button, 'copyFailedLabel', {}, 'aria-label');
        } finally {
          button.disabled = false;
          if (!button.isConnected) return;
          button.dataset.feedback = 'done';
          resetTimer = setTimeout(() => {
            i18n.set(button, 'copy');
            i18n.set(button, 'copyLabel', {}, 'aria-label');
            delete button.dataset.feedback;
            copyTimers.delete(resetTimer);
          }, 2000);
          copyTimers.add(resetTimer);
        }
      });
    });
    message('toc', null);
    $('toc-search').value = '';
    $('toc-search').disabled = !result.headings.length;
    message('toc-search-status', null);
    const tree = { children: [], level: 0 }, stack = [tree];
    for (const heading of result.headings) {
      while (stack.length > 1 && stack.at(-1).level >= heading.level) stack.pop();
      const node = { ...heading, children: [] };
      stack.at(-1).children.push(node); stack.push(node);
    }
    const append = (nodes, parent) => {
      const list = document.createElement('ul'); parent.append(list);
      for (const node of nodes) {
        const item = document.createElement('li'), link = document.createElement('a');
        link.textContent = node.text; link.href = '#' + encodeURIComponent(node.id); link.dataset.heading = node.id;
        link.addEventListener('click', event => {
          if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          const target = document.getElementById(node.id);
          scrollToArticleTarget(target && $('article').contains(target) ? target : null);
          if (innerWidth < 760) setSidebar(true);
        });
        if (node.children.length) {
          const details = document.createElement('details'), summary = document.createElement('summary');
          details.open = true; summary.append(link); details.append(summary); append(node.children, details); item.append(details);
        } else item.append(link);
        list.append(item);
      }
    };
    append(tree.children, $('toc'));
    if (!result.headings.length) message('toc', 'noHeadings');
    const records = [...$('toc').querySelectorAll('li')].map(item => ({
      item, link: item.querySelector('a'), details: item.firstElementChild.tagName === 'DETAILS' ? item.firstElementChild : null
    }));
    let foldedBeforeSearch = null;
    filterToc = () => {
      const query = $('toc-search').value.normalize('NFKC').trim().toLowerCase();
      if (query && !foldedBeforeSearch) foldedBeforeSearch = new Map(records.filter(record => record.details).map(record => [record.details, record.details.open]));
      let matches = 0;
      // 从子节点向父节点过滤，保留匹配标题的完整父级路径。
      for (let index = records.length - 1; index >= 0; index--) {
        const { item, link, details } = records[index];
        const matched = !!query && link.textContent.normalize('NFKC').toLowerCase().includes(query);
        const childVisible = details && [...details.querySelector('ul').children].some(child => !child.hidden);
        item.hidden = !!query && !matched && !childVisible;
        link.classList.toggle('toc-match', matched);
        if (matched) matches++;
        if (query && details) details.open = !!childVisible;
      }
      if (!query && foldedBeforeSearch) {
        foldedBeforeSearch.forEach((open, details) => { details.open = open; });
        foldedBeforeSearch = null;
      }
      message('toc-search-status', query ? (matches ? (matches === 1 ? 'tocMatchOne' : 'tocMatchMany') : 'tocNoMatch') : null, { count: matches });
    };
    const links = new Map([...$('toc').querySelectorAll('a')].map(link => [link.dataset.heading, link]));
    const headings = result.headings.map(heading => document.getElementById(heading.id)).filter(Boolean);
    let activeLink = null;
    revealActiveHeading = () => {
      if (!activeLink || document.body.classList.contains('sidebar-hidden') || $('toc-search').value.trim()) return;
      if (!activeLink.getClientRects().length) return;
      const sidebar = $('sidebar'), bounds = sidebar.getBoundingClientRect(), linkBounds = activeLink.getBoundingClientRect();
      const top = bounds.top + 16, bottom = bounds.top + sidebar.clientHeight - 16;
      // 只滚动侧栏，让当前章节进入可见范围，避免 scrollIntoView 连带滚动正文。
      if (linkBounds.top < top || linkBounds.height > bottom - top) sidebar.scrollTop += linkBounds.top - top;
      else if (linkBounds.bottom > bottom) sidebar.scrollTop += linkBounds.bottom - bottom;
    };
    updateActiveHeading = () => {
      if (!headings.length) return;
      // 二分查找最后一个经过阅读线的标题，长章节内和反向滚动时也保持稳定。
      let low = 0, high = headings.length - 1, index = 0;
      while (low <= high) {
        const middle = (low + high) >> 1;
        if (headings[middle].getBoundingClientRect().top <= 32) { index = middle; low = middle + 1; }
        else high = middle - 1;
      }
      const scrolling = document.scrollingElement;
      if (scrolling && scrolling.scrollHeight > scrolling.clientHeight && scrolling.scrollTop + scrolling.clientHeight >= scrolling.scrollHeight - 2) index = headings.length - 1;
      const link = links.get(headings[index].id);
      if (!link || link === activeLink) return;
      activeLink?.removeAttribute('aria-current');
      link.setAttribute('aria-current', 'location');
      activeLink = link;
      // 仅在章节切换时展开父目录，用户在当前章节内仍可手动折叠。
      let parent = $('toc-search').value.trim() ? null : link.parentElement.closest('details');
      while (parent) {
        parent.open = true;
        parent = parent.parentElement.closest('details');
      }
      revealActiveHeading();
    };
  }
  async function readFile(input, button = null, restoring = false) {
    if (!input) return;
    const request = ++generation;
    if (!isMarkdown(input)) { message('status', 'invalidMarkdown'); return; }
    try {
      const file = input.handle ? await input.handle.getFile() : input.file ?? input;
      const text = await file.text();
      await readingSettingsReady;
      if (request !== generation) return;
      let result;
      try { result = renderMarkdown(text, chrome.runtime.getURL(''), readingSettings.extendedHtml); }
      catch { message('status', 'renderCurrentFailed'); return; }
      const path = input.path ?? file.name;
      const state = button ? { markviewDocument: { folderId: input.folderId, path } } : null;
      replaceReaderLocation(state, restoring ? articleHash() : '');
      show(text, path, chrome.runtime.getURL(''), result, (button ? 'folder-content:' : 'file-content:') + path + '\u0000' + text, button ? input : null);
      currentDocument = { name: file.name, source: text, handle: input.handle ?? null };
      waitingForFolderDocument = false;
      markActiveFile(button);
      message('status', null);
      if (button && !restoring && innerWidth < 760) setSidebar(true);
      if (!button && fileEntries.length) {
        const current = currentDocument, folderRequest = folderGeneration;
        try {
          const entry = await findCurrentEntry(fileEntries, directoryHandle, current);
          if (request === generation && folderRequest === folderGeneration && current === currentDocument && entry) {
            markActiveFile(fileButtons.get(entry.path));
            loadArticleImages(entry);
          }
        } catch { /* 关联失败时保留已打开的文档。 */ }
      }
    } catch { if (request === generation) message('status', 'fileReadFailed'); }
  }
  document.addEventListener('dragover', event => { event.preventDefault(); });
  document.addEventListener('drop', event => { event.preventDefault(); readFile(event.dataTransfer.files[0]); });
  const showWelcome = () => show(t('welcomeContent'), t('welcomeName'), location.href);
  let waitingForFolderDocument = restoringFolderDocument;
  const showInitial = () => {
    if (!local) { showWelcome(); return; }
    let name = location.pathname.split('/').pop();
    try { name = decodeURIComponent(name); } catch {}
    try {
      show(original, name, location.href, initialResult, 'file-url:' + location.href.split('#')[0]);
      currentDocument = { name, source: original, handle: null, url: location.href };
    } catch {
      const raw = document.createElement('pre');
      raw.textContent = original;
      $('article').replaceChildren(raw);
      message('status', 'renderOriginalFailed');
    }
  };
  if (waitingForFolderDocument) message('status', 'folderDocumentLoading');
  else {
    if (location.hash.startsWith(fileFragment)) replaceReaderLocation(null);
    showInitial();
  }
  window.addEventListener('markview:languagechange', () => {
    // 用户正文与目录节点保持原样，只刷新界面；欢迎页属于扩展内置内容。
    if (waitingForFolderDocument) return;
    if (!local && !currentDocument) showWelcome();
    else document.title = documentName + ' · ' + t('brand');
    scheduleHeadingUpdate();
  });
  restoreFolder().then(() => {
    if (!waitingForFolderDocument || currentDocument) return;
    const pending = history.state?.markviewDocument;
    if (pending && pending.folderId === rememberedFolder?.id && !$('resume-folder').hidden) {
      message('status', 'folderRemembered');
      return;
    }
    waitingForFolderDocument = false;
    if (pending) replaceReaderLocation(null);
    if ($('status').dataset.i18n === 'folderDocumentLoading') message('status', null);
    showInitial();
  });
  const registerPdfMessages = async () => {
    let ownerTabId = null, printPending = false;
    if (!local) {
      try { ownerTabId = (await chrome.tabs.getCurrent())?.id; }
      catch { return; }
      if (!Number.isInteger(ownerTabId)) return;
    }
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (sender.id !== chrome.runtime.id || !['markview:pdf:status', 'markview:pdf:export'].includes(message?.type)) return false;
      if (!local && message.tabId !== ownerTabId) return false;
      if (message.type === 'markview:pdf:status') {
        sendResponse({ canExport: !!currentDocument && !printPending, documentVersion });
        return false;
      }
      if (!currentDocument || printPending || message.documentVersion !== documentVersion) {
        sendResponse({ ok: false });
        return false;
      }
      printPending = true;
      const version = documentVersion;
      closeOpenMenu();
      // 先让弹出页收到确认并关闭，再打开正文页的打印预览，避免打印弹出页本身。
      sendResponse({ ok: true });
      setTimeout(() => {
        try {
          if (version !== documentVersion || !currentDocument) {
            message('status', 'documentChangedPrint');
            return;
          }
          window.print();
        } catch { message('status', 'printFailed'); }
        finally { printPending = false; }
      }, 100);
      return false;
    });
  };
  registerPdfMessages();
})();
