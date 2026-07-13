// Reads markdown posts directly out of the /blogs folder on GitHub.
// To publish: add a new .md file to /blogs (with the frontmatter block
// below) and push. Nothing else needs to change.
//
// Frontmatter format expected at the top of each .md file:
// ---
// title: Why your brain lies to you about memory
// date: 2026-07-01
// tag: memory
// minutes: 4
// excerpt: One sentence teaser shown on the cards.
// ---
// Then the post body, in normal markdown.

(function () {
  var cfg = window.BLOG_CONFIG || {};
  var API_BASE = 'https://api.github.com/repos/' + cfg.owner + '/' + cfg.repo +
    '/contents/' + cfg.postsPath + '?ref=' + cfg.branch;

  function parseFrontmatter(raw) {
    var match = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
    if (!match) return { meta: {}, body: raw };

    var meta = {};
    match[1].split('\n').forEach(function (line) {
      var idx = line.indexOf(':');
      if (idx === -1) return;
      var key = line.slice(0, idx).trim();
      var val = line.slice(idx + 1).trim().replace(/^["']|["']$/g, '');
      meta[key] = val;
    });

    return { meta: meta, body: match[2].trim() };
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    var d = new Date(dateStr + 'T00:00:00');
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  }

  function slugFromName(name) {
    return name.replace(/\.md$/i, '');
  }

  // Fetches the directory listing, then each file's raw content + frontmatter.
  function fetchAllPosts() {
    return fetch(API_BASE)
      .then(function (res) {
        if (!res.ok) throw new Error('Could not list posts (status ' + res.status + ')');
        return res.json();
      })
      .then(function (files) {
        var mdFiles = files.filter(function (f) {
          return f.type === 'file' && /\.md$/i.test(f.name);
        });
        return Promise.all(mdFiles.map(function (f) {
          return fetch(f.download_url)
            .then(function (r) { return r.text(); })
            .then(function (raw) {
              var parsed = parseFrontmatter(raw);
              return {
                slug: slugFromName(f.name),
                meta: parsed.meta,
                body: parsed.body
              };
            });
        }));
      })
      .then(function (posts) {
        posts.sort(function (a, b) {
          return new Date(b.meta.date || 0) - new Date(a.meta.date || 0);
        });
        return posts;
      });
  }

  function fetchOnePost(slug) {
    var rawUrl = 'https://raw.githubusercontent.com/' + cfg.owner + '/' + cfg.repo +
      '/' + cfg.branch + '/' + cfg.postsPath + '/' + slug + '.md';
    return fetch(rawUrl).then(function (res) {
      if (!res.ok) throw new Error('Post not found');
      return res.text();
    }).then(function (raw) {
      var parsed = parseFrontmatter(raw);
      return { slug: slug, meta: parsed.meta, body: parsed.body };
    });
  }

  function cardHTML(post, basePath) {
    var m = post.meta;
    var minutes = m.minutes ? m.minutes + ' min' : '';
    var tag = m.tag ? '<span class="tag">#' + m.tag + '</span>' : '';
    return (
      '<article class="post-card">' +
        '<p class="post-meta"><span>' + formatDate(m.date) + '</span>' + tag +
          (minutes ? '<span>' + minutes + '</span>' : '') + '</p>' +
        '<h3>' + (m.title || post.slug) + '</h3>' +
        '<p>' + (m.excerpt || '') + '</p>' +
        '<a class="post-read" href="' + basePath + 'post.html?slug=' + post.slug + '">Read the note →</a>' +
      '</article>'
    );
  }

  function renderGrid(el, posts, basePath, limit) {
    if (!posts.length) {
      el.innerHTML = '<p class="post-error">No posts yet — add a .md file to /' + cfg.postsPath + '.</p>';
      return;
    }
    var shown = limit ? posts.slice(0, limit) : posts;
    el.innerHTML = shown.map(function (p) { return cardHTML(p, basePath); }).join('');
  }

  function renderPost(el, post) {
    var m = post.meta;
    var minutes = m.minutes ? m.minutes + ' min' : '';
    var tag = m.tag ? '<span class="tag">#' + m.tag + '</span>' : '';
    var bodyHTML = window.marked ? window.marked.parse(post.body) : post.body;

    el.innerHTML =
      '<p class="post-meta"><span>' + formatDate(m.date) + '</span>' + tag +
        (minutes ? '<span>' + minutes + '</span>' : '') + '</p>' +
      '<h1>' + (m.title || post.slug) + '</h1>' +
      '<div class="post-body">' + bodyHTML + '</div>';

    if (m.title) document.getElementById('post-title-tag').textContent = m.title + ' — The Neurotic Nerve';
    if (m.excerpt) document.getElementById('post-desc-tag').setAttribute('content', m.excerpt);
  }

  function initGrids() {
    var grids = document.querySelectorAll('[data-post-grid]');
    if (!grids.length) return;

    fetchAllPosts().then(function (posts) {
      grids.forEach(function (el) {
        // Home page shows a small preview; blog index shows everything.
        var isHome = el.id === 'recent-posts-grid';
        var basePath = isHome ? 'blog/' : '';
        renderGrid(el, posts, basePath, isHome ? 2 : null);
      });
    }).catch(function (err) {
      grids.forEach(function (el) {
        el.innerHTML = '<p class="post-error">Couldn\'t load posts: ' + err.message + '</p>';
      });
    });
  }

  // Renders one small rectangle per published post, cycling through 3 colors.
  function renderBlocks(el, count) {
    if (!count) {
      el.innerHTML = '<p class="post-error">No posts yet — add a .md file to /' + cfg.postsPath + '.</p>';
      return;
    }
    var colorClasses = ['c1', 'c2', 'c3'];
    var html = '';
    for (var i = 0; i < count; i++) {
      html += '<span class="blog-block ' + colorClasses[i % colorClasses.length] +
        '" title="Post ' + (i + 1) + ' of ' + count + '"></span>';
    }
    el.innerHTML = html;
  }

  function initBlogCount() {
    var el = document.getElementById('blog-count-blocks');
    if (!el) return;

    var label = document.getElementById('blog-count-label');

    fetchAllPosts().then(function (posts) {
      renderBlocks(el, posts.length);
      if (label) label.textContent = posts.length + (posts.length === 1 ? ' post published so far' : ' posts published so far');
    }).catch(function (err) {
      el.innerHTML = '<p class="post-error">Couldn\'t load post count: ' + err.message + '</p>';
      if (label) label.textContent = 'count unavailable';
    });
  }

  function initSinglePost() {
    var el = document.getElementById('post-article');
    if (!el) return;

    var slug = new URLSearchParams(window.location.search).get('slug');
    if (!slug) {
      el.innerHTML = '<p class="post-error">No post specified.</p>';
      return;
    }

    fetchOnePost(slug).then(function (post) {
      renderPost(el, post);
    }).catch(function (err) {
      el.innerHTML = '<p class="post-error">Couldn\'t load this post: ' + err.message + '</p>';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGrids();
    initSinglePost();
    initBlogCount();
  });
})();