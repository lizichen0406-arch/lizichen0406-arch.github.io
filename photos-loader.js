/* 我的照片：打开页面时自动把仓库 photos/manifest.json 里的照片载入圣诞树 */
(function () {
  var MANIFEST = '/photos/manifest.json';

  function toFile(blob, name) {
    var type = blob.type || 'image/jpeg';
    return new File([blob], name, { type: type });
  }

  function withExt(title, blob) {
    /* 页面用文件名当照片标题，所以文件名直接用标题，不带扩展名 */
    return String(title).trim() || '我的照片';
  }

  async function load() {
    var list = [];
    try {
      var res = await fetch(MANIFEST, { cache: 'no-store' });
      if (!res.ok) return;
      var data = await res.json();
      list = (data && data.photos ? data.photos : []).map(function (item) {
        return typeof item === 'string' ? { src: item } : item;
      }).filter(function (item) { return item && item.src; });
    } catch (e) { return; }
    if (!list.length) return;

    var input = document.querySelector('input#photos');
    if (!input) return;

    var dt;
    try { dt = new DataTransfer(); } catch (e) { return; } /* 老版本手机浏览器不支持时安静跳过 */
    for (var i = 0; i < list.length; i++) {
      var item = list[i];
      try {
        var r = await fetch(item.src, { cache: 'force-cache' });
        if (!r.ok) continue;
        var blob = await r.blob();
        if (!/^image\//.test(blob.type || '')) continue;
        var title = item.title || decodeURIComponent(item.src.split('/').pop() || ('photo-' + (i + 1)));
        dt.items.add(toFile(blob, withExt(title, blob)));
      } catch (e) { /* 单张失败不影响其它 */ }
    }
    if (!dt.files.length) return;

    try {
      input.files = dt.files;
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } catch (e) { /* 不支持时保持默认示例照片 */ }
  }

  function start() {
    /* 等页面自身初始化完成后再“替用户选好照片” */
    setTimeout(function () { load(); }, 1200);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
