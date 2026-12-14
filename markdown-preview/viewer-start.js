// 刷新文件树文档时，先遮住 Chrome 生成的原始文本，等阅读器接手。
if (history.state?.markviewDocument?.folderId) {
  const mark = () => {
    const root = document.documentElement;
    if (!root) return false;
    root.dataset.markviewRestoring = '';
    setTimeout(() => delete root.dataset.markviewRestoring, 4000);
    return true;
  };
  if (!mark()) {
    const observer = new MutationObserver(() => { if (mark()) observer.disconnect(); });
    observer.observe(document, { childList: true });
  }
}