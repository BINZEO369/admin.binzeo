(function () {
  'use strict';
  var BASE = '/jabiyen-admin/';
  var routes = {
    '/': 'dashboard.html', '/dashboard': 'dashboard.html', '/admin/dashboard': 'dashboard.html',
    '/sections': 'advanced.html', '/database': 'advanced.html', '/admin/database': 'advanced.html',
    '/about': 'about_us.html', '/blog': 'database_blog.html', '/cookie-policy': 'cookie_policy.html',
    '/faq': 'database_faq.html', '/privacy-policy': 'privacy_policy.html', '/refund-policy': 'refund_policy.html',
    '/return-policy': 'return_policy.html', '/shipping-policy': 'shipping_policy.html', '/store-locator': 'store_locator.html',
    '/story': 'database_story.html', '/terms-and-conditions': 'terms_conditions.html',
    '/announcement-bar': 'announcement_bar.html', '/hero-secondary': 'hero_secondary.html',
    '/home-showcase': 'home_showcase_header.html', '/home-showcase-items': 'home_showcase_items.html',
    '/footer/content': 'footer_content.html', '/footer/menus': 'footer_menus.html',
    '/footer/quick-links': 'footer_quick_links.html', '/footer/social-links': 'footer_social_links.html',
    '/footer/payment-methods': 'footer_payment_methods.html', '/footer/shipping-partners': 'footer_shipping_partners.html',
    '/footer/certifications': 'footer_certifications.html', '/footer/app-links': 'footer_app_links.html',
    '/footer/countries': 'footer_country_selector.html', '/footer/trust-badges': 'footer_trust_badges.html',
    '/footer/settings': 'footer_settings.html', '/shipping-fees': 'shipping_fees.html',
    '/currency-rates': 'currency_rates.html', '/herobanner': 'herobanner.html', '/herovideo': 'herovideo.html',
    '/category-menu-item': 'category-menu-item.html', '/signin': 'signin.html', '/login': 'signin.html',
    '/signup': 'signin.html', '/account': 'account.html', '/product': 'product.html',
    '/product-variant': 'product-variant.html', '/orders': 'orders.html', '/products': 'dashboard.html',
    '/wishlist': 'dashboard.html', '/checkout': 'dashboard.html', '/journal': 'dashboard.html', '/search': 'dashboard.html'
  };
  var tablePages = {
    categories: 'category-menu-item.html', subcategories: 'category-menu-item.html', menu_items: 'category-menu-item.html',
    products: 'product.html', product_videos: 'product.html', product_banners: 'product.html', hero: 'herobanner.html',
    hero_videos: 'herovideo.html', product_colors: 'product-variant.html', color_sizes: 'product-variant.html',
    product_variants: 'product-variant.html'
  };

  function destination(pathname, search, hash) {
    if (pathname === '/jabiyen-admin' || pathname.indexOf(BASE) === 0) return null;
    var tableMatch = pathname.match(/^\/(?:admin\/)?database\/([a-z0-9_]+)$/i);
    if (tableMatch) {
      var table = tableMatch[1];
      var query = new URLSearchParams(search || '');
      var file = tablePages[table] || 'database_all_tables.html';
      if (!tablePages[table] && !query.has('table')) query.set('table', table);
      var q = query.toString();
      return BASE + file + (q ? '?' + q : '') + (hash || '');
    }
    if (routes[pathname]) return BASE + routes[pathname] + (search || '') + (hash || '');
    if (/^\/[a-z0-9_./-]+\.html$/i.test(pathname) && pathname.indexOf('/../') === -1) {
      return BASE + pathname.slice(1) + (search || '') + (hash || '');
    }
    return null;
  }

  function mapApiUrl(input) {
    var url;
    try { url = new URL(input, window.location.href); } catch (_) { return input; }
    if (url.origin !== window.location.origin) return input;
    if (/^\/api\/admin(?:\/|$)/.test(url.pathname)) {
      url.pathname = url.pathname.replace(/^\/api\/admin/, '/api/jabiyen-admin/admin');
      return url.toString();
    }
    return input;
  }

  var nativeFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var raw = input instanceof Request ? input.url : String(input);
    var url;
    try { url = new URL(raw, window.location.href); } catch (_) { return nativeFetch(input, init); }
    if (url.origin === window.location.origin && url.pathname === '/api/auth/logout') {
      return Promise.resolve(new Response(JSON.stringify({ success: true, data: { logged_out: true } }), {
        status: 200, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }
      }));
    }
    var mapped = mapApiUrl(raw);
    if (mapped === raw) return nativeFetch(input, init);
    return input instanceof Request ? nativeFetch(new Request(mapped, input), init) : nativeFetch(mapped, init);
  };

  function rewriteAnchor(anchor) {
    if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
    var url;
    try { url = new URL(anchor.href, window.location.href); } catch (_) { return; }
    if (url.origin !== window.location.origin) return;
    var mapped = destination(url.pathname, url.search, url.hash);
    if (mapped) anchor.href = mapped;
  }
  function rewriteAll(root) {
    var links = (root || document).querySelectorAll('a[href]');
    for (var i = 0; i < links.length; i += 1) rewriteAnchor(links[i]);
  }
  document.addEventListener('click', function (event) {
    var link = event.target && event.target.closest ? event.target.closest('a[href]') : null;
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    var before = link.href;
    rewriteAnchor(link);
    if (link.href !== before) { event.preventDefault(); window.location.assign(link.href); }
  }, true);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { rewriteAll(document); });
  else rewriteAll(document);
  new MutationObserver(function (records) {
    records.forEach(function (record) { record.addedNodes.forEach(function (node) {
      if (node.nodeType !== 1) return;
      if (node.matches && node.matches('a[href]')) rewriteAnchor(node);
      rewriteAll(node);
    }); });
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
