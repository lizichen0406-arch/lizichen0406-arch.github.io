/* 我的照片：打开页面时自动把仓库 photos/manifest.json 里的照片载入圣诞树 */
(function () {
  var MANIFEST = '/photos/manifest.json';

  function toFile(blob, name) {
    var type = blob.type || 'image/jpeg';
    return new File([blob], name, { type: type });
  }

  function withExt(title, blob) {
    var t = type => (String(type || '').split('/')[1] || 'jpg').replace('jpeg', 'jpg');
    var ext = t(blob.type);
    return /\.(jpg|jpeg|png|webp)$/i.test(title) ? title : title + '.' + ext;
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

    var dt = new DataTransfer();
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

    input.files = dt.files;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function start() {
    /* 等页面自身初始化完成后再“替用户选好照片” */
    setTimeout(function () { load(); }, 1200);
  }

  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);
})();
