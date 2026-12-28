window.__ModuleLoader__.load({
  id: '@local/paper-reader',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useMemo, useRef, useCallback } = React;

    const NS = 'paperReader';
    const TAB_KIND = 'paper-reader';
    const TAB_ID = '@local/paper-reader';
    const LAST_KEY = 'dsh.paper-reader.last';
    const WORKER_READY = 'paper-reader-worker-ready';
    const MAX_BYTES = 60 * 1024 * 1024;
    const EMPTY_MARKS = [];
    const DB_NAME = 'dsh-paper-reader';
    const DB_VERSION = 1;

    /* ------------------------------------------------------------------ i18n */

    const ZH = {
      'tab.title': '论文阅读',
      'guide.title': '论文阅读',
      'guide.description': '上传 PDF，保留原版式；选中文字即可高亮、记笔记或提问',
      'empty.title': '开始阅读一篇论文',
      'empty.hint': '上传 PDF 后，页面会按原始排版、字体与图片完整显示。选中文字即可高亮、添加笔记，或把这段话发到会话里提问。',
      'empty.action': '选择 PDF 文件',
      'empty.drop': '松开即可上传 PDF',
      'unsupported': '目前只支持 PDF 文件',
      'tooLarge': '文件超过 60 MB，暂不支持',
      'library': '文档库',
      'libraryEmpty': '还没有上传的论文',
      'libraryHint': '文件保存在本机浏览器中，不会上传到服务器。',
      'upload': '上传 PDF',
      'notes': '标记与笔记',
      'notesEmpty': '选中正文文字后，可以添加高亮或笔记。',
      'highlight': '高亮',
      'note': '笔记',
      'ask': '在会话中提问',
      'askTitle': '在会话中提问',
      'askHint': '选中的文字会作为引用插入对话框，下面的问题可以随意修改。',
      'insert': '插入到对话',
      'inserted': '已插入对话框，可继续编辑后发送',
      'askQuoteOnly': '已插入原文引用，但问题未能插入，请手动补充',
      'askFailed': '无法插入对话框，请确认输入框处于可编辑状态',
      'copied': '已复制选中文字',
      'noteTitle': '添加笔记',
      'notePlaceholder': '写下这段文字的批注…',
      'save': '保存',
      'cancel': '取消',
      'delete': '删除',
      'close': '关闭',
      'saved': '已保存',
      'deleted': '已删除',
      'highlighted': '已添加高亮',
      'loading': '正在加载 PDF…',
      'rendering': '正在渲染…',
      'loadError': 'PDF 加载失败',
      'pdfLibError': 'PDF 渲染组件加载失败，请重试或重新打开插件。',
      'retry': '重试',
      'zoomIn': '放大',
      'zoomOut': '缩小',
      'fitWidth': '适合宽度',
      'pageOf': '第 {page} / {total} 页',
      'totalPages': '{total} 页',
      'removeDoc': '删除文档',
      'removeConfirm': '删除「{name}」后，这篇论文的高亮和笔记也会一起删除。',
      'docAdded': '已添加论文',
      'storageError': '浏览器存储不可用，本次的高亮和笔记不会被保存',
      'selectionHint': '选中文字后可高亮、记笔记或提问',
      'noteCount': '{count} 条笔记',
      'markCount': '{count} 处标记',
      'pageRange': '第 {page} 页',
      'ask.prompt': '请解释这段选文的含义，并说明它在论文论证中的作用。',
      'marker.note': '批注',
      'marker.highlight': '高亮',
      'more': '更多',
    };

    const EN = {
      'tab.title': 'Paper reader',
      'guide.title': 'Paper reader',
      'guide.description': 'Upload a PDF, keep its original layout, and highlight, annotate, or ask about any passage.',
      'empty.title': 'Start reading a paper',
      'empty.hint': 'Upload a PDF and it renders with its original layout, fonts, and images. Select any text to highlight it, add a note, or ask about it in the conversation.',
      'empty.action': 'Choose a PDF',
      'empty.drop': 'Drop to upload the PDF',
      'unsupported': 'Only PDF files are supported right now',
      'tooLarge': 'Files larger than 60 MB are not supported',
      'library': 'Library',
      'libraryEmpty': 'No papers uploaded yet',
      'libraryHint': 'Files stay in this browser and are never uploaded to a server.',
      'upload': 'Upload PDF',
      'notes': 'Highlights & notes',
      'notesEmpty': 'Select text in the paper to add a highlight or note.',
      'highlight': 'Highlight',
      'note': 'Note',
      'ask': 'Ask in conversation',
      'askTitle': 'Ask in the conversation',
      'askHint': 'The selected passage is inserted as a quote; edit the question if you like.',
      'insert': 'Insert into chat',
      'inserted': 'Inserted into the composer — edit it, then send',
      'askQuoteOnly': 'The quote was inserted, but the question could not be; please add it manually.',
      'askFailed': 'Could not insert into the composer. Make sure the input is editable.',
      'copied': 'Selected text copied',
      'noteTitle': 'Add a note',
      'notePlaceholder': 'Write your note about this passage…',
      'save': 'Save',
      'cancel': 'Cancel',
      'delete': 'Delete',
      'close': 'Close',
      'saved': 'Saved',
      'deleted': 'Deleted',
      'highlighted': 'Highlight added',
      'loading': 'Loading PDF…',
      'rendering': 'Rendering…',
      'loadError': 'Could not load the PDF',
      'pdfLibError': 'The PDF renderer failed to load. Retry, or reopen the plugin.',
      'retry': 'Retry',
      'zoomIn': 'Zoom in',
      'zoomOut': 'Zoom out',
      'fitWidth': 'Fit width',
      'pageOf': 'Page {page} of {total}',
      'totalPages': '{total} pages',
      'removeDoc': 'Remove document',
      'removeConfirm': 'Removing "{name}" also deletes its highlights and notes.',
      'docAdded': 'Paper added',
      'storageError': 'Browser storage is unavailable; highlights and notes will not be saved',
      'selectionHint': 'Select text to highlight, annotate, or ask',
      'noteCount': '{count} notes',
      'markCount': '{count} marks',
      'pageRange': 'Page {page}',
      'ask.prompt': "Please explain this passage and its role in the paper's argument.",
      'marker.note': 'Note',
      'marker.highlight': 'Highlight',
      'more': 'More',
    };

    /* ----------------------------------------------------------------- utils */

    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const uid = () => (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'id-' + Date.now() + '-' + Math.random().toString(36).slice(2));
    const clip = (text, max) => (text.length > max ? text.slice(0, max - 1) + '…' : text);
    const format = (template, params) => template.replace(/\{(\w+)\}/g, (match, key) => (params[key] === undefined ? match : String(params[key])));
    const stripPdf = (name) => name.replace(/\.pdf$/i, '');

    const dateFormat = (() => {
      try { return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric' }); } catch (error) { return undefined; }
    })();
    const shortDate = (ts) => (dateFormat ? dateFormat.format(new Date(ts)) : new Date(ts).toLocaleDateString());

    /* ------------------------------------------------------------- IndexedDB */

    let dbPromise;
    function openDb() {
      if (dbPromise) return dbPromise;
      dbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') { reject(new Error('no-indexeddb')); return; }
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        request.onupgradeneeded = () => {
          const db = request.result;
          if (!db.objectStoreNames.contains('docs')) db.createObjectStore('docs', { keyPath: 'id' });
          if (!db.objectStoreNames.contains('files')) db.createObjectStore('files', { keyPath: 'id' });
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('indexeddb-open-failed'));
      });
      dbPromise.catch(() => { dbPromise = undefined; });
      return dbPromise;
    }

    function requestResult(request) {
      return new Promise((resolve, reject) => {
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('indexeddb-request-failed'));
      });
    }

    async function dbAllMeta() {
      const db = await openDb();
      const items = await requestResult(db.transaction('docs', 'readonly').objectStore('docs').getAll());
      return items.sort((left, right) => right.addedAt - left.addedAt);
    }
    async function dbGetMeta(id) {
      const db = await openDb();
      return requestResult(db.transaction('docs', 'readonly').objectStore('docs').get(id));
    }
    async function dbPutMeta(meta) {
      const db = await openDb();
      const clean = {
        id: meta.id, name: meta.name, size: meta.size, addedAt: meta.addedAt,
        numPages: meta.numPages || 0, page: meta.page || 1,
        zoom: meta.zoom === undefined ? 'fit' : meta.zoom,
        marks: Array.isArray(meta.marks) ? meta.marks : [],
      };
      await requestResult(db.transaction('docs', 'readwrite').objectStore('docs').put(clean));
      return clean;
    }
    async function dbPutFile(id, data) {
      const db = await openDb();
      await requestResult(db.transaction('files', 'readwrite').objectStore('files').put({ id, data }));
    }
    async function dbGetFile(id) {
      const db = await openDb();
      const record = await requestResult(db.transaction('files', 'readonly').objectStore('files').get(id));
      return record && record.data;
    }
    async function dbDelete(id) {
      const db = await openDb();
      const tx = db.transaction(['docs', 'files'], 'readwrite');
      tx.objectStore('docs').delete(id);
      tx.objectStore('files').delete(id);
      await new Promise((resolve, reject) => { tx.oncomplete = resolve; tx.onerror = () => reject(tx.error); });
    }

    /* ------------------------------------------------------------- PDF stack */

    let stackPromise;
    function loadPdfStack() {
      if (stackPromise) return stackPromise;
      stackPromise = Promise.resolve()
        .then(() => {
          if (typeof require.async !== 'function') throw new Error('pdf-stack-unavailable');
          return require.async('./client.pdf.js');
        })
        .then(() => {
          const lib = globalThis.pdfjsLib;
          const extra = globalThis.__paperReaderPdf;
          if (!lib || !extra || !extra.workerSource) throw new Error('pdf-stack-unavailable');
          return { lib, workerSource: extra.workerSource, createAssets: extra.createAssets };
        })
        .catch((error) => { stackPromise = undefined; throw error; });
      return stackPromise;
    }

    async function openPdf(bytes) {
      const stack = await loadPdfStack();
      const url = URL.createObjectURL(new Blob([
        stack.workerSource,
        '\nself.postMessage({type:' + JSON.stringify(WORKER_READY) + '});\n',
      ], { type: 'text/javascript' }));
      const worker = new Worker(url, { type: 'module', name: 'paper-reader-pdf' });
      let loading;
      let bridge;
      let disposed = false;
      const dispose = async () => {
        if (disposed) return;
        disposed = true;
        try { if (loading) await loading.destroy(); } catch (error) { /* teardown is best effort */ }
        try { if (bridge) bridge.destroy(); } catch (error) { /* teardown is best effort */ }
        try { worker.terminate(); } catch (error) { /* teardown is best effort */ }
        try { URL.revokeObjectURL(url); } catch (error) { /* teardown is best effort */ }
      };
      try {
        await new Promise((resolve, reject) => {
          const onReady = (event) => {
            if (!event.data || event.data.type !== WORKER_READY) return;
            worker.removeEventListener('message', onReady);
            worker.removeEventListener('error', onError);
            resolve();
          };
          const onError = (event) => {
            worker.removeEventListener('message', onReady);
            worker.removeEventListener('error', onError);
            reject((event && event.error) || new Error('pdf-worker-failed'));
          };
          worker.addEventListener('message', onReady);
          worker.addEventListener('error', onError);
        });
        bridge = stack.lib.PDFWorker.create({ port: worker });
        loading = stack.lib.getDocument({
          data: bytes,
          worker: bridge,
          BinaryDataFactory: stack.createAssets(),
          cMapPacked: true,
          useWorkerFetch: false,
          enableXfa: false,
          stopAtErrors: true,
        });
        const pdf = await loading.promise;
        return { pdf, dispose };
      } catch (error) {
        await dispose();
        throw error;
      }
    }

    async function readPageSizes(pdf) {
      const sizes = [];
      for (let index = 1; index <= pdf.numPages; index += 1) {
        const page = await pdf.getPage(index);
        const viewport = page.getViewport({ scale: 1 });
        sizes.push({ width: viewport.width, height: viewport.height });
        page.cleanup();
      }
      return sizes;
    }

    /* ---------------------------------------------------------------- icons */

    function glyph(paths) {
      return function Glyph(props) {
        const size = (props && props.size) || 16;
        return h('svg', {
          viewBox: '0 0 24 24', width: size, height: size, fill: 'none',
          stroke: 'currentColor', strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round',
          'aria-hidden': true, className: props && props.className,
        }, paths.map((d, index) => h('path', { key: index, d })));
      };
    }

    const IconLibrary = glyph(['M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z', 'M4 20.5A2.5 2.5 0 0 0 6.5 23H20']);
    const IconUpload = glyph(['M12 16V4', 'M7 9l5-5 5 5', 'M4 15v5h16v-5']);
    const IconHighlight = glyph(['M9 14l-4 4v3h3l4-4', 'M14 4l6 6-7 7-6-6z']);
    const IconNote = glyph(['M5 4h14v11l-5 5H5z', 'M14 20v-5h5', 'M8.5 9h7', 'M8.5 12.5h4.5']);
    const IconChat = glyph(['M4 5h16v11H9l-5 4z', 'M8 9h8', 'M8 12h5']);
    const IconPlus = glyph(['M12 5v14', 'M5 12h14']);
    const IconMinus = glyph(['M5 12h14']);
    const IconFit = glyph(['M4 9V4h5', 'M20 9V4h-5', 'M4 15v5h5', 'M20 15v5h-5']);
    const IconTrash = glyph(['M4 7h16', 'M9.5 7V4h5v3', 'M6.5 7l1 13h9l1-13']);
    const IconClose = glyph(['M6 6l12 12', 'M18 6L6 18']);
    const IconChevron = glyph(['M14 6l-6 6 6 6']);

    function ReaderIcon(props) {
      const size = (props && props.size) || 18;
      return h('svg', { viewBox: '0 0 64 64', width: size, height: size, 'aria-hidden': true, className: props && props.className },
        h('rect', { x: 6, y: 8, width: 52, height: 48, rx: 10, fill: '#1f5fa8' }),
        h('path', { d: 'M18 20h28a3 3 0 0 1 3 3v21a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V23a3 3 0 0 1 3-3Z', fill: '#f7fafc' }),
        h('rect', { x: 20, y: 38, width: 18, height: 4.5, rx: 2.25, fill: '#f4b63f' }),
        h('rect', { x: 20, y: 26, width: 22, height: 2.6, rx: 1.3, fill: '#93a9c2' }),
        h('rect', { x: 20, y: 31, width: 16, height: 2.6, rx: 1.3, fill: '#93a9c2' }));
    }

    /* ------------------------------------------------------------- page view */

    function PageView(props) {
      const { pdf, pageNumber, size, scale, marks, t } = props;
      const hostRef = useRef(null);
      const canvasRef = useRef(null);
      const textRef = useRef(null);
      const [visible, setVisible] = useState(false);
      const [status, setStatus] = useState('idle');
      const [attempt, setAttempt] = useState(0);

      useEffect(() => {
        const host = hostRef.current;
        if (!host || typeof IntersectionObserver === 'undefined') { setVisible(true); return undefined; }
        const root = host.closest('.pr-scroll');
        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) { setVisible(true); observer.disconnect(); break; }
          }
        }, { root, rootMargin: '900px 0px' });
        observer.observe(host);
        return () => observer.disconnect();
      }, []);

      useEffect(() => {
        if (!visible) return undefined;
        let cancelled = false;
        let renderTask;
        let textLayer;
        let page;
        setStatus('loading');
        const run = async () => {
          const stack = await loadPdfStack();
          page = await pdf.getPage(pageNumber);
          if (cancelled) { page.cleanup(); return; }
          const viewport = page.getViewport({ scale });
          const ratioLimit = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(16777216 / Math.max(1, viewport.width * viewport.height)));
          const canvas = canvasRef.current;
          if (!canvas) throw new Error('canvas-missing');
          canvas.width = Math.max(1, Math.floor(viewport.width * ratioLimit));
          canvas.height = Math.max(1, Math.floor(viewport.height * ratioLimit));
          canvas.style.width = viewport.width + 'px';
          canvas.style.height = viewport.height + 'px';
          const context = canvas.getContext('2d');
          if (!context) throw new Error('canvas-context-missing');
          renderTask = page.render({
            canvas,
            viewport,
            transform: ratioLimit === 1 ? undefined : [ratioLimit, 0, 0, ratioLimit, 0, 0],
          });
          const host = textRef.current;
          if (!host) throw new Error('text-layer-missing');
          host.textContent = '';
          host.style.setProperty('--total-scale-factor', String(viewport.scale * viewport.userUnit));
          host.style.setProperty('--scale-round-x', '1px');
          host.style.setProperty('--scale-round-y', '1px');
          textLayer = new stack.lib.TextLayer({
            textContentSource: page.streamTextContent({ includeMarkedContent: true }),
            container: host,
            viewport,
          });
          await Promise.all([renderTask.promise, textLayer.render()]);
          if (!cancelled) setStatus('ready');
        };
        run().catch((error) => {
          if (cancelled) return;
          if (error && (error.name === 'RenderingCancelledException' || error.name === 'AbortException')) return;
          setStatus('error');
        }).finally(() => {
          if (page && !cancelled) { try { page.cleanup(); } catch (error) { /* page cleanup is best effort */ } }
        });
        return () => {
          cancelled = true;
          try { if (renderTask) renderTask.cancel(); } catch (error) { /* cancellation is best effort */ }
          try { if (textLayer) textLayer.cancel(); } catch (error) { /* cancellation is best effort */ }
        };
      }, [visible, scale, pageNumber, pdf, attempt]);

      const width = size.width * scale;
      const height = size.height * scale;

      return h('div', {
        ref: hostRef,
        className: 'pr-page',
        'data-page': pageNumber,
        style: { width: width + 'px', height: height + 'px' },
      },
        h('div', { className: 'pr-surface', style: { width: width + 'px', height: height + 'px' } },
          h('canvas', { ref: canvasRef, className: 'pr-canvas', role: 'img', 'aria-label': format(t('pageRange'), { page: pageNumber }) }),
          h('div', { ref: textRef, className: 'pr-textlayer' }),
          marks && marks.length > 0
            ? h('div', { className: 'pr-marks', 'aria-hidden': true }, marks.map((mark) => mark.rects.map((rect, index) => h('span', {
              key: mark.id + '-' + index,
              className: 'pr-mark' + (mark.note ? ' pr-mark-note' : ''),
              style: { left: rect.x * 100 + '%', top: rect.y * 100 + '%', width: rect.w * 100 + '%', height: rect.h * 100 + '%' },
            }))))
            : null,
          status !== 'ready'
            ? h('div', { className: 'pr-page-status' },
              status === 'error'
                ? h('button', { type: 'button', className: 'pr-page-retry', onClick: () => setAttempt((value) => value + 1) }, t('retry'))
                : h('span', { className: 'pr-page-loading' }, t('rendering')))
            : null,
          status !== 'ready' ? h('div', { className: 'pr-skeleton' }) : null));
    }

    const MemoPageView = React.memo(PageView);

    /* --------------------------------------------------------------- reader */

    function Reader(props) {
      const { t, inputActions } = props;
      const tt = useMemo(() => (typeof t === 'function' ? t : (key) => key), [t]);

      const [ready, setReady] = useState(false);
      const [docs, setDocs] = useState([]);
      const [meta, setMeta] = useState(null);
      const [pdf, setPdf] = useState(null);
      const [sizes, setSizes] = useState(null);
      const [docError, setDocError] = useState(null);
      const [loadToken, setLoadToken] = useState(0);
      const [page, setPage] = useState(1);
      const [zoom, setZoom] = useState('fit');
      const [width, setWidth] = useState(0);
      const [libraryOpen, setLibraryOpen] = useState(false);
      const [notesOpen, setNotesOpen] = useState(false);
      const [menu, setMenu] = useState(null);
      const [noteDraft, setNoteDraft] = useState(null);
      const [askDraft, setAskDraft] = useState(null);
      const [toast, setToast] = useState(null);
      const [dragging, setDragging] = useState(false);
      const [busy, setBusy] = useState(false);

      const scrollRef = useRef(null);
      const fileRef = useRef(null);
      const metaRef = useRef(null);
      const restoreRef = useRef(1);
      const sessionRef = useRef(null);
      const toastTimer = useRef(0);
      const openSeq = useRef(0);

      metaRef.current = meta;

      const notify = useCallback((message) => {
        setToast(message);
        window.clearTimeout(toastTimer.current);
        toastTimer.current = window.setTimeout(() => setToast(null), 2400);
      }, []);

      useEffect(() => () => window.clearTimeout(toastTimer.current), []);

      useEffect(() => {
        const onKeyDown = (event) => {
          if (event.key !== 'Escape') return;
          setMenu(null);
          setNoteDraft(null);
          setAskDraft(null);
          setLibraryOpen(false);
          setNotesOpen(false);
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
      }, []);

      useEffect(() => {
        if (!menu && !noteDraft && !askDraft) return undefined;
        const onPointerDown = (event) => {
          const target = event.target;
          if (target && target.closest && target.closest('.pr-menu,.pr-pop')) return;
          setMenu(null);
          setNoteDraft(null);
          setAskDraft(null);
        };
        document.addEventListener('mousedown', onPointerDown, true);
        return () => document.removeEventListener('mousedown', onPointerDown, true);
      }, [menu, noteDraft, askDraft]);

      /* Load the library and the last opened paper. */
      useEffect(() => {
        let alive = true;
        (async () => {
          let list = [];
          try { list = await dbAllMeta(); } catch (error) { notify(tt('storageError')); }
          if (!alive) return;
          setDocs(list);
          setReady(true);
          let last;
          try { last = window.localStorage.getItem(LAST_KEY); } catch (error) { last = undefined; }
          const target = list.find((item) => item.id === last) || list[0];
          if (target) openMeta(target);
        })();
        return () => { alive = false; };
      }, []);

      async function openMeta(record) {
        if (!record) return;
        const seq = openSeq.current + 1;
        openSeq.current = seq;
        let next = record;
        try {
          const fresh = await dbGetMeta(record.id);
          if (fresh) next = fresh;
        } catch (error) { /* the list snapshot is still usable */ }
        if (openSeq.current !== seq) return;
        const switching = !metaRef.current || metaRef.current.id !== next.id;
        setMeta(next);
        setPage(next.page || 1);
        const storedZoom = next.zoom === undefined ? 'fit' : next.zoom;
        setZoom(storedZoom === 'fit' ? 'fit' : clamp(Number(storedZoom) || 1, 0.25, 4));
        restoreRef.current = next.page || 1;
        setMenu(null);
        setNoteDraft(null);
        setAskDraft(null);
        if (switching) {
          setDocError(null);
          setPdf(null);
          setSizes(null);
        }
        try { window.localStorage.setItem(LAST_KEY, next.id); } catch (error) { /* preference is best effort */ }
      }

      /* Open the document bytes for the current record. */
      useEffect(() => {
        const id = meta && meta.id;
        if (!id) return undefined;
        let cancelled = false;
        let session;
        setDocError(null);
        (async () => {
          try {
            const bytes = await dbGetFile(id);
            if (!bytes) throw new Error('missing-bytes');
            session = await openPdf(new Uint8Array(bytes));
            if (cancelled) { session.dispose(); return; }
            sessionRef.current = session;
            const nextSizes = await readPageSizes(session.pdf);
            if (cancelled) return;
            setSizes(nextSizes);
            setPdf(session.pdf);
            setDocError(null);
            setMeta((prev) => (prev && prev.id === id ? { ...prev, numPages: session.pdf.numPages } : prev));
          } catch (error) {
            if (!cancelled) setDocError(error);
          }
        })();
        return () => {
          cancelled = true;
          if (session) session.dispose();
          if (sessionRef.current === session) sessionRef.current = null;
        };
      }, [meta && meta.id, loadToken]);

      /* Track the scroll viewport width for fit-to-width. */
      useEffect(() => {
        const node = scrollRef.current;
        if (!node || typeof ResizeObserver === 'undefined') return undefined;
        const observer = new ResizeObserver((entries) => {
          for (const entry of entries) setWidth(entry.contentRect.width);
        });
        observer.observe(node);
        setWidth(node.clientWidth);
        return () => observer.disconnect();
      }, [ready, meta && meta.id]);

      const fitScale = sizes && sizes.length && width > 0
        ? clamp((width - 28) / sizes[0].width, 0.2, 4)
        : 1;
      const scale = zoom === 'fit' ? fitScale : zoom;
      const compact = width < 380;

      /* Restore the reading position once page geometry exists. */
      useEffect(() => {
        if (!pdf || !sizes || !sizes.length) return;
        const target = restoreRef.current;
        restoreRef.current = 0;
        if (!target || target < 2) return;
        const node = scrollRef.current;
        if (!node) return;
        const frame = window.requestAnimationFrame(() => {
          const element = node.querySelector('[data-page="' + target + '"]');
          if (element) node.scrollTop = Math.max(0, element.offsetTop - 8);
        });
        return () => window.cancelAnimationFrame(frame);
      }, [pdf, sizes]);

      /* Persist the current page and zoom on a short delay. */
      useEffect(() => {
        if (!meta) return undefined;
        const timer = window.setTimeout(() => {
          const next = { ...metaRef.current, page, zoom };
          dbPutMeta(next).catch(() => {});
        }, 600);
        return () => window.clearTimeout(timer);
      }, [page, zoom, meta && meta.id]);

      /* Persist page counts learned from the opened PDF. */
      useEffect(() => {
        if (!meta || !meta.numPages) return;
        dbPutMeta(meta).catch(() => {});
        setDocs((prev) => prev.map((item) => (item.id === meta.id ? { ...item, numPages: meta.numPages } : item)));
      }, [meta && meta.numPages]);

      /* Keep the page counter in step with scrolling. */
      useEffect(() => {
        const node = scrollRef.current;
        if (!node || !pdf) return undefined;
        let frame = 0;
        const update = () => {
          frame = 0;
          const top = node.scrollTop + 64;
          let current = 1;
          const pages = node.querySelectorAll('.pr-page');
          for (const element of pages) {
            if (element.offsetTop <= top) current = Number(element.dataset.page) || current;
            else break;
          }
          setPage(current);
        };
        const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
        node.addEventListener('scroll', onScroll, { passive: true });
        update();
        return () => { node.removeEventListener('scroll', onScroll); if (frame) window.cancelAnimationFrame(frame); };
      }, [pdf]);

      /* ------------------------------------------------------------- actions */

      function persistMarks(marks) {
        const prev = metaRef.current;
        if (!prev) return;
        const next = { ...prev, marks };
        metaRef.current = next;
        setMeta(next);
        setDocs((items) => items.map((item) => (item.id === next.id ? { ...item, marks } : item)));
        dbPutMeta(next).catch(() => notify(tt('storageError')));
      }

      function addMark(text, groups, note) {
        const base = (metaRef.current && metaRef.current.marks) || [];
        const createdAt = Date.now();
        const created = [];
        (groups || []).forEach((group, index) => {
          created.push({
            id: uid(),
            page: group.page,
            rects: group.rects,
            text,
            note: index === 0 ? (note || '') : '',
            createdAt: createdAt + index,
          });
        });
        if (created.length === 0) return;
        persistMarks(base.concat(created));
        clearSelection();
        notify(tt(note ? 'saved' : 'highlighted'));
      }

      function removeMark(id) {
        const marks = ((metaRef.current && metaRef.current.marks) || []).filter((mark) => mark.id !== id);
        persistMarks(marks);
        notify(tt('deleted'));
      }

      function clearSelection() {
        setMenu(null);
        setNoteDraft(null);
        setAskDraft(null);
        try { const selection = window.getSelection(); if (selection) selection.removeAllRanges(); } catch (error) { /* selection may be unavailable */ }
      }

      function selectionMenu() {
        const selection = window.getSelection();
        const node = scrollRef.current;
        if (!selection || selection.isCollapsed || selection.rangeCount === 0 || !node) { setMenu(null); return; }
        const range = selection.getRangeAt(0);
        if (!node.contains(range.commonAncestorContainer)) { setMenu(null); return; }
        const boxes = [];
        for (const element of node.querySelectorAll('.pr-page')) {
          boxes.push({ page: Number(element.dataset.page) || 1, box: element.getBoundingClientRect() });
        }
        const groups = [];
        let last = null;
        for (const rect of range.getClientRects()) {
          if (rect.width < 1 || rect.height < 1) continue;
          const centerY = (rect.top + rect.bottom) / 2;
          let target = null;
          for (const candidate of boxes) {
            if (centerY >= candidate.box.top - 2 && centerY <= candidate.box.bottom + 2) { target = candidate; break; }
          }
          if (!target || target.box.width < 1 || target.box.height < 1) continue;
          let group = groups.find((item) => item.page === target.page);
          if (!group) { group = { page: target.page, rects: [] }; groups.push(group); }
          group.rects.push({
            x: (rect.left - target.box.left) / target.box.width,
            y: (rect.top - target.box.top) / target.box.height,
            w: rect.width / target.box.width,
            h: rect.height / target.box.height,
          });
          last = rect;
        }
        const text = selection.toString().replace(/\s+/g, ' ').trim();
        if (!text || groups.length === 0 || !last) { setMenu(null); return; }
        const root = node.closest('.pr-root');
        const rootBox = root ? root.getBoundingClientRect() : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
        const x = clamp(last.left + last.width / 2 - rootBox.left, 130, Math.max(130, rootBox.width - 130));
        const y = clamp(last.bottom + 10 - rootBox.top, 8, Math.max(8, rootBox.height - 56));
        setMenu({ text: clip(text, 4000), groups, page: groups[0].page, x, y, rootWidth: rootBox.width, rootHeight: rootBox.height });
        setNoteDraft(null);
        setAskDraft(null);
      }

      function openNoteDraft() {
        if (!menu) return;
        setNoteDraft({ ...menu, note: '' });
        setAskDraft(null);
        setMenu(null);
      }

      function openAskDraft() {
        if (!menu) return;
        setAskDraft({ ...menu, prompt: tt('ask.prompt') });
        setNoteDraft(null);
        setMenu(null);
      }

      function saveNote() {
        if (!noteDraft) return;
        addMark(noteDraft.text, noteDraft.groups, (noteDraft.note || '').trim());
      }

      function insertAsk() {
        if (!askDraft) return;
        const text = askDraft.text.replace(/\s+/g, ' ').trim().slice(0, 4000);
        const prompt = (askDraft.prompt || '').trim();
        if (!text) return;
        if (!inputActions || typeof inputActions.insertQuote !== 'function') {
          try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
              navigator.clipboard.writeText(text).catch(() => notify(tt('askFailed')));
              notify(tt('copied'));
            } else {
              notify(tt('askFailed'));
            }
          } catch (error) { notify(tt('askFailed')); }
          clearSelection();
          return;
        }
        let inserted = false;
        try { inserted = inputActions.insertQuote(text); } catch (error) { inserted = false; }
        if (!inserted) { notify(tt('askFailed')); return; }
        let promptOk = !prompt;
        if (prompt) {
          try {
            let span = inputActions.captureInsertion();
            promptOk = !!(span && inputActions.insertText('\n\n' + prompt, span));
            if (!promptOk) {
              span = inputActions.captureInsertion();
              promptOk = !!(span && inputActions.insertText(prompt, span));
            }
          } catch (error) { promptOk = false; }
        }
        notify(promptOk ? tt('inserted') : tt('askQuoteOnly'));
        clearSelection();
      }

      async function addFile(file) {
        if (!file) return;
        if (!/\.pdf$/i.test(file.name) && file.type !== 'application/pdf') { notify(tt('unsupported')); return; }
        if (file.size > MAX_BYTES) { notify(tt('tooLarge')); return; }
        setBusy(true);
        try {
          const buffer = await file.arrayBuffer();
          const record = {
            id: uid(),
            name: stripPdf(file.name),
            size: file.size,
            addedAt: Date.now(),
            numPages: 0,
            page: 1,
            zoom: 'fit',
            marks: [],
          };
          await dbPutFile(record.id, buffer);
          const saved = await dbPutMeta(record);
          setDocs((prev) => [saved, ...prev]);
          setLibraryOpen(false);
          openMeta(saved);
          notify(tt('docAdded'));
        } catch (error) {
          notify(tt('storageError'));
        } finally {
          setBusy(false);
        }
      }

      async function removeDoc(record) {
        if (!record) return;
        const message = format(tt('removeConfirm'), { name: record.name });
        let ok = true;
        try { ok = window.confirm(message); } catch (error) { ok = true; }
        if (!ok) return;
        try { await dbDelete(record.id); } catch (error) { notify(tt('storageError')); return; }
        setDocs((prev) => prev.filter((item) => item.id !== record.id));
        if (meta && meta.id === record.id) {
          setMeta(null); setPdf(null); setSizes(null); setDocError(null); setMenu(null);
          try { window.localStorage.removeItem(LAST_KEY); } catch (error) { /* preference is best effort */ }
        }
        notify(tt('deleted'));
      }

      function onPick(event) {
        const file = event.target.files && event.target.files[0];
        event.target.value = '';
        if (file) addFile(file);
      }

      function onDrop(event) {
        event.preventDefault();
        setDragging(false);
        const file = event.dataTransfer && event.dataTransfer.files && event.dataTransfer.files[0];
        if (file) addFile(file);
      }

      function zoomBy(factor) {
        const next = clamp(scale * factor, 0.25, 4);
        setZoom(next);
      }

      const marks = (meta && meta.marks) || EMPTY_MARKS;
      const byPage = useMemo(() => {
        const map = {};
        for (const mark of marks) {
          const bucket = map[mark.page] || (map[mark.page] = []);
          bucket.push(mark);
        }
        return map;
      }, [marks]);
      const total = (pdf && pdf.numPages) || (meta && meta.numPages) || 0;
      const notes = marks.slice().sort((left, right) => right.createdAt - left.createdAt);

      /* ---------------------------------------------------------------- view */

      const toolbar = h('div', { className: 'pr-toolbar' },
        h('button', {
          type: 'button', className: 'pr-icon-btn', title: tt('library'), 'aria-label': tt('library'),
          onClick: () => { setLibraryOpen((value) => !value); setNotesOpen(false); },
        }, h(IconLibrary, { size: 18 })),
        h('div', { className: 'pr-title', title: meta ? meta.name : tt('tab.title') }, meta ? meta.name : tt('tab.title')),
        h('div', { className: 'pr-toolbar-spacer' }),
        total > 0 ? h('span', { className: 'pr-pager' }, format(tt('pageOf'), { page: page, total })) : null,
        h('button', { type: 'button', className: 'pr-icon-btn', title: tt('zoomOut'), 'aria-label': tt('zoomOut'), disabled: !pdf, onClick: () => zoomBy(1 / 1.15) }, h(IconMinus, { size: 16 })),
        h('span', { className: 'pr-zoom' }, Math.round(scale * 96 / 72 * 100) + '%'),
        h('button', { type: 'button', className: 'pr-icon-btn', title: tt('zoomIn'), 'aria-label': tt('zoomIn'), disabled: !pdf, onClick: () => zoomBy(1.15) }, h(IconPlus, { size: 16 })),
        h('button', { type: 'button', className: 'pr-icon-btn' + (zoom === 'fit' ? ' is-on' : ''), title: tt('fitWidth'), 'aria-label': tt('fitWidth'), disabled: !pdf, onClick: () => setZoom('fit') }, h(IconFit, { size: 16 })),
        h('button', {
          type: 'button', className: 'pr-icon-btn' + (notesOpen ? ' is-on' : ''), title: tt('notes'), 'aria-label': tt('notes'),
          onClick: () => { setNotesOpen((value) => !value); setLibraryOpen(false); },
        }, h(IconNote, { size: 17 }), marks.length ? h('span', { className: 'pr-badge' }, marks.length) : null));

      let body;
      if (!ready) {
        body = h('div', { className: 'pr-center' }, h('div', { className: 'pr-spinner' }), h('div', { className: 'pr-center-text' }, tt('loading')));
      } else if (!meta) {
        body = h('div', {
          className: 'pr-empty' + (dragging ? ' is-dragging' : ''),
          onDragOver: (event) => { event.preventDefault(); setDragging(true); },
          onDragLeave: () => setDragging(false),
          onDrop,
        },
          h('div', { className: 'pr-empty-icon' }, h(ReaderIcon, { size: 56 })),
          h('h2', { className: 'pr-empty-title' }, dragging ? tt('empty.drop') : tt('empty.title')),
          h('p', { className: 'pr-empty-hint' }, tt('empty.hint')),
          h('button', { type: 'button', className: 'pr-btn pr-btn-primary', disabled: busy, onClick: () => fileRef.current && fileRef.current.click() },
            h(IconUpload, { size: 16 }), h('span', null, busy ? tt('loading') : tt('empty.action'))));
      } else {
        body = h('div', { className: 'pr-stage' },
          h('div', {
            ref: scrollRef,
            className: 'pr-scroll',
            onMouseUp: selectionMenu,
            onKeyUp: selectionMenu,
            onMouseDown: () => { if (menu) setMenu(null); },
            onScroll: () => { if (menu) setMenu(null); },
            onDragOver: (event) => { event.preventDefault(); setDragging(true); },
            onDragLeave: () => setDragging(false),
            onDrop,
          },
            dragging ? h('div', { className: 'pr-drop-hint' }, tt('empty.drop')) : null,
            docError
              ? h('div', { className: 'pr-center' },
                h('p', { className: 'pr-error-title' }, docError.message === 'pdf-stack-unavailable' ? tt('pdfLibError') : tt('loadError')),
                h('button', { type: 'button', className: 'pr-btn', onClick: () => setLoadToken((value) => value + 1) }, tt('retry')))
              : null,
            !docError && (!pdf || !sizes)
              ? h('div', { className: 'pr-center' }, h('div', { className: 'pr-spinner' }), h('div', { className: 'pr-center-text' }, tt('loading')))
              : null,
            !docError && pdf && sizes
              ? sizes.map((size, index) => h(MemoPageView, {
                key: index + 1,
                pdf,
                pageNumber: index + 1,
                size,
                scale,
                marks: byPage[index + 1],
                t: tt,
              }))
              : null));
      }

      const library = libraryOpen
        ? h('div', { className: 'pr-drawer pr-drawer-left', role: 'dialog', 'aria-label': tt('library') },
          h('div', { className: 'pr-drawer-head' },
            h('strong', null, tt('library')),
            h('button', { type: 'button', className: 'pr-icon-btn', title: tt('close'), 'aria-label': tt('close'), onClick: () => setLibraryOpen(false) }, h(IconClose, { size: 16 }))),
          h('div', { className: 'pr-drawer-body' },
            h('button', { type: 'button', className: 'pr-btn pr-btn-primary pr-btn-block', disabled: busy, onClick: () => fileRef.current && fileRef.current.click() },
              h(IconUpload, { size: 16 }), h('span', null, tt('upload'))),
            docs.length === 0
              ? h('p', { className: 'pr-drawer-empty' }, tt('libraryEmpty'))
              : h('div', { className: 'pr-doc-list' }, docs.map((record) => h('div', {
                key: record.id,
                className: 'pr-doc' + (meta && meta.id === record.id ? ' is-active' : ''),
              },
                h('button', {
                  type: 'button', className: 'pr-doc-open',
                  onClick: () => { setLibraryOpen(false); openMeta(record); },
                },
                  h('span', { className: 'pr-doc-name', title: record.name }, record.name),
                  h('span', { className: 'pr-doc-meta' }, (record.numPages ? format(tt('totalPages'), { total: record.numPages }) + ' · ' : '') + shortDate(record.addedAt))),
                h('button', {
                  type: 'button', className: 'pr-icon-btn pr-doc-remove', title: tt('removeDoc'), 'aria-label': tt('removeDoc'),
                  onClick: () => removeDoc(record),
                }, h(IconTrash, { size: 15 }))))),
            h('p', { className: 'pr-drawer-note' }, tt('libraryHint'))))
        : null;

      const notesPanel = notesOpen
        ? h('div', { className: 'pr-drawer pr-drawer-right', role: 'dialog', 'aria-label': tt('notes') },
          h('div', { className: 'pr-drawer-head' },
            h('strong', null, tt('notes')),
            h('button', { type: 'button', className: 'pr-icon-btn', title: tt('close'), 'aria-label': tt('close'), onClick: () => setNotesOpen(false) }, h(IconClose, { size: 16 }))),
          h('div', { className: 'pr-drawer-body' },
            notes.length === 0
              ? h('p', { className: 'pr-drawer-empty' }, tt('notesEmpty'))
              : notes.map((mark) => h('div', { key: mark.id, className: 'pr-note-card' },
                h('button', {
                  type: 'button', className: 'pr-note-jump',
                  onClick: () => {
                    const node = scrollRef.current;
                    const element = node && node.querySelector('[data-page="' + mark.page + '"]');
                    if (element && node) node.scrollTop = Math.max(0, element.offsetTop - 8);
                  },
                },
                  h('span', { className: 'pr-note-page' }, format(tt('pageRange'), { page: mark.page }) + (mark.note ? '' : ' · ' + tt('highlight'))),
                  h('span', { className: 'pr-note-text' }, mark.note || clip(mark.text || '', 110))),
                h('button', { type: 'button', className: 'pr-icon-btn', title: tt('delete'), 'aria-label': tt('delete'), onClick: () => removeMark(mark.id) }, h(IconTrash, { size: 15 })))))
              )
        : null;

      const menuView = menu
        ? h('div', { className: 'pr-menu', style: { left: menu.x + 'px', top: menu.y + 'px' }, role: 'toolbar', 'aria-label': tt('selectionHint'), onMouseDown: (event) => event.preventDefault() },
          h('button', { type: 'button', className: 'pr-menu-item', onClick: () => addMark(menu.text, menu.groups, '') }, h(IconHighlight, { size: 15 }), h('span', null, tt('highlight'))),
          h('button', { type: 'button', className: 'pr-menu-item', onClick: openNoteDraft }, h(IconNote, { size: 15 }), h('span', null, tt('note'))),
          h('button', { type: 'button', className: 'pr-menu-item', onClick: openAskDraft }, h(IconChat, { size: 15 }), h('span', null, tt('ask'))))
        : null;

      const noteView = noteDraft
        ? h('div', { className: 'pr-pop', style: { top: clamp(noteDraft.y, 8, Math.max(8, (noteDraft.rootHeight || window.innerHeight) - 250)) + 'px' } },
          h('div', { className: 'pr-pop-title' }, tt('noteTitle')),
          h('blockquote', { className: 'pr-quote' }, clip(noteDraft.text || '', 180)),
          h('textarea', {
            className: 'pr-textarea', autoFocus: true, 'aria-label': tt('noteTitle'), placeholder: tt('notePlaceholder'), value: noteDraft.note,
            onChange: (event) => setNoteDraft({ ...noteDraft, note: event.target.value }),
          }),
          h('div', { className: 'pr-pop-actions' },
            h('button', { type: 'button', className: 'pr-btn', onClick: () => setNoteDraft(null) }, tt('cancel')),
            h('button', { type: 'button', className: 'pr-btn pr-btn-primary', onClick: saveNote }, tt('save'))))
        : null;

      const askView = askDraft
        ? h('div', { className: 'pr-pop pr-pop-wide', style: { top: clamp(askDraft.y, 8, Math.max(8, (askDraft.rootHeight || window.innerHeight) - 300)) + 'px' } },
          h('div', { className: 'pr-pop-title' }, tt('askTitle')),
          h('p', { className: 'pr-pop-hint' }, tt('askHint')),
          h('blockquote', { className: 'pr-quote' }, clip(askDraft.text || '', 160)),
          h('textarea', {
            className: 'pr-textarea', rows: 3, 'aria-label': tt('askTitle'), value: askDraft.prompt,
            onChange: (event) => setAskDraft({ ...askDraft, prompt: event.target.value }),
          }),
          h('div', { className: 'pr-pop-actions' },
            h('button', { type: 'button', className: 'pr-btn', onClick: () => setAskDraft(null) }, tt('cancel')),
            h('button', { type: 'button', className: 'pr-btn pr-btn-primary', onClick: insertAsk }, tt('insert'))))
        : null;

      return h('div', { className: 'pr-root', 'data-compact': compact ? 'true' : undefined },
        toolbar,
        h('div', { className: 'pr-main' },
          body,
          library,
          notesPanel,
          libraryOpen || notesOpen ? h('div', { className: 'pr-scrim', onClick: () => { setLibraryOpen(false); setNotesOpen(false); } }) : null),
        menuView,
        noteView,
        askView,
        h('input', { ref: fileRef, type: 'file', accept: 'application/pdf,.pdf', className: 'pr-file-input', onChange: onPick }),
        toast ? h('div', { className: 'pr-toast', role: 'status' }, toast) : null);
    }

    /* ---------------------------------------------------------------- styles */

    const CSS = `
.pr-root{position:relative;display:flex;flex-direction:column;flex:1 1 auto;height:100%;min-height:0;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:var(--dsw-font,sans-serif);overflow:hidden}
.pr-toolbar{display:flex;align-items:center;gap:4px;flex:0 0 auto;height:40px;padding:0 6px;border-bottom:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1)}
.pr-title{flex:0 1 auto;min-width:0;max-width:42%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;font-weight:600;margin-inline:4px}
.pr-toolbar-spacer{flex:1 1 auto;min-width:4px}
.pr-pager{font-size:11px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;margin-inline-end:2px}
.pr-zoom{font-size:11px;color:var(--dsw-alias-label-secondary);min-width:34px;text-align:center;font-variant-numeric:tabular-nums}
.pr-icon-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-secondary);cursor:pointer;flex:0 0 auto}
.pr-icon-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.pr-icon-btn:disabled{opacity:.4;cursor:default}
.pr-icon-btn.is-on{background:var(--dsw-alias-interactive-bg-hover-accent);color:var(--dsw-alias-label-primary)}
.pr-badge{position:absolute;top:2px;right:2px;min-width:13px;height:13px;padding:0 3px;border-radius:7px;background:var(--dsw-alias-label-primary);color:var(--dsw-alias-bg-base);font-size:9px;line-height:13px;text-align:center;font-weight:600}
.pr-main{position:relative;flex:1 1 auto;min-height:0;display:flex}
.pr-stage{position:relative;display:flex;flex-direction:column;flex:1 1 auto;min-width:0;min-height:0}
.pr-scroll{position:relative;flex:1 1 auto;min-width:0;min-height:0;overflow:auto;background:var(--dsw-alias-bg-document-preview);padding:12px 0 32px;scroll-behavior:auto}
.pr-page{position:relative;margin:0 auto 12px;box-sizing:border-box}
.pr-surface{position:relative;overflow:hidden;background:#fff;box-shadow:var(--dsw-elevation-prominent);border-radius:2px}
.pr-canvas{display:block;max-width:none}
.pr-textlayer{position:absolute;inset:0;overflow:clip;text-align:initial;line-height:1;letter-spacing:normal;word-spacing:normal;text-size-adjust:none;forced-color-adjust:none;transform-origin:0 0;caret-color:CanvasText;z-index:2;--text-scale-factor:calc(var(--total-scale-factor) * var(--min-font-size));--min-font-size-inv:calc(1 / var(--min-font-size))}
.pr-textlayer :is(span,br){position:absolute;color:transparent;white-space:pre;cursor:text;transform-origin:0 0;user-select:text}
.pr-textlayer>:not(.markedContent),.pr-textlayer .markedContent span:not(.markedContent){z-index:1;--font-height:0;--scale-x:1;--rotate:0deg;font-size:calc(var(--text-scale-factor) * var(--font-height));transform:rotate(var(--rotate)) scaleX(var(--scale-x)) scale(var(--min-font-size-inv))}
.pr-textlayer .markedContent{display:contents}
.pr-textlayer[data-main-rotation="90"]{transform:rotate(90deg) translateY(-100%)}
.pr-textlayer[data-main-rotation="180"]{transform:rotate(180deg) translate(-100%,-100%)}
.pr-textlayer[data-main-rotation="270"]{transform:rotate(270deg) translateX(-100%)}
.pr-textlayer ::selection{background:var(--dsw-alias-bg-document-selection,rgba(64,132,224,.32));color:transparent}
.pr-textlayer br::selection{background:transparent}
.pr-textlayer .endOfContent{display:block;position:absolute;inset:100% 0 0;z-index:0;cursor:default;user-select:none}
.pr-textlayer.selecting .endOfContent{top:0}
.pr-marks{position:absolute;inset:0;z-index:1;pointer-events:none}
.pr-mark{position:absolute;border-radius:2px;background:rgba(244,182,63,.38);mix-blend-mode:multiply}
.pr-mark-note{background:rgba(64,132,224,.26);box-shadow:inset 0 -2px 0 rgba(31,95,168,.5)}
.pr-page-status{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:3;background:transparent;pointer-events:none}
.pr-page-loading{font-size:11px;color:var(--dsw-alias-label-tertiary);background:var(--dsw-alias-bg-layer-2);padding:4px 10px;border-radius:999px;opacity:.9}
.pr-page-retry{pointer-events:auto;font-size:12px;padding:5px 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary);cursor:pointer}
.pr-skeleton{position:absolute;inset:0;z-index:0;background:var(--dsw-alias-bg-skeleton);animation:pr-pulse 1.6s ease-in-out infinite}
@keyframes pr-pulse{0%,100%{opacity:.55}50%{opacity:.85}}
.pr-center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:24px;text-align:center}
.pr-center-text{font-size:12px;color:var(--dsw-alias-label-secondary)}
.pr-spinner{width:22px;height:22px;border-radius:50%;border:2px solid var(--dsw-alias-border-l2);border-top-color:var(--dsw-alias-label-secondary);animation:pr-spin .9s linear infinite}
@keyframes pr-spin{to{transform:rotate(360deg)}}
.pr-error-title{margin:0;font-size:13px;color:var(--dsw-alias-label-secondary);max-width:80%}
.pr-empty{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;padding:28px 22px;text-align:center;background:var(--dsw-alias-bg-base);border:1.5px dashed transparent;box-sizing:border-box}
.pr-empty.is-dragging{border-color:var(--dsw-alias-interactive-bg-hover-accent);background:var(--dsw-alias-bg-layer-1)}
.pr-empty-icon{line-height:0;margin-bottom:2px}
.pr-empty-title{margin:0;font-size:17px;font-weight:600}
.pr-empty-hint{margin:0 0 8px;font-size:12.5px;line-height:1.65;color:var(--dsw-alias-label-secondary);max-width:340px}
.pr-btn{display:inline-flex;align-items:center;gap:6px;justify-content:center;height:30px;padding:0 12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font-size:12.5px;font-family:inherit;cursor:pointer;white-space:nowrap}
.pr-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.pr-btn:disabled{opacity:.55;cursor:default}
.pr-btn-primary{background:var(--dsw-alias-interactive-bg-hover-accent);border-color:transparent}
.pr-btn-block{width:100%}
.pr-file-input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}
.pr-drawer{position:absolute;top:0;bottom:0;width:286px;max-width:86%;display:flex;flex-direction:column;z-index:30;background:var(--dsw-alias-bg-layer-2);box-shadow:var(--dsw-elevation-prominent)}
.pr-drawer-left{left:0;border-right:1px solid var(--dsw-alias-border-l2)}
.pr-drawer-right{right:0;border-left:1px solid var(--dsw-alias-border-l2)}
.pr-drawer-head{display:flex;align-items:center;justify-content:space-between;gap:8px;height:42px;padding:0 8px 0 14px;border-bottom:1px solid var(--dsw-alias-border-l2);font-size:13px}
.pr-drawer-body{flex:1 1 auto;min-height:0;overflow:auto;padding:10px;display:flex;flex-direction:column;gap:8px}
.pr-drawer-empty{margin:14px 4px;font-size:12px;line-height:1.7;color:var(--dsw-alias-label-tertiary);text-align:center}
.pr-drawer-note{margin:auto 2px 0;padding-top:12px;font-size:11px;line-height:1.6;color:var(--dsw-alias-label-tertiary)}
.pr-doc-list{display:flex;flex-direction:column;gap:2px}
.pr-doc{display:flex;align-items:center;gap:2px;border-radius:var(--dsw-radius-sm);padding:2px}
.pr-doc:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pr-doc.is-active{background:var(--dsw-alias-interactive-bg-hover-accent)}
.pr-doc-open{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;padding:6px 8px;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;font-family:inherit}
.pr-doc-name{font-size:12.5px;font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pr-doc-meta{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.pr-doc-remove{opacity:0}
.pr-doc:hover .pr-doc-remove,.pr-doc.is-active .pr-doc-remove,.pr-doc-remove:focus-visible{opacity:1}
@media (pointer:coarse){.pr-doc-remove{opacity:1}}
.pr-note-card{display:flex;align-items:flex-start;gap:2px;padding:2px;border-radius:var(--dsw-radius-sm)}
.pr-note-card:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pr-note-jump{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:3px;padding:6px 8px;border:0;background:transparent;color:inherit;text-align:left;cursor:pointer;font-family:inherit}
.pr-note-page{font-size:10.5px;color:var(--dsw-alias-label-tertiary)}
.pr-note-text{font-size:12px;line-height:1.55;color:var(--dsw-alias-label-primary);white-space:normal;word-break:break-word}
.pr-scrim{position:absolute;inset:0;z-index:20;background:rgba(0,0,0,.18)}
.pr-menu{position:absolute;z-index:80;display:flex;align-items:center;gap:2px;transform:translateX(-50%);padding:4px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-md);background:var(--dsw-alias-bg-layer-3);box-shadow:var(--dsw-elevation-prominent)}
.pr-menu-item{display:inline-flex;align-items:center;gap:5px;height:28px;padding:0 9px;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-primary);font-size:12px;font-family:inherit;cursor:pointer;white-space:nowrap}
.pr-menu-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.pr-pop{position:absolute;left:50%;z-index:85;width:310px;max-width:calc(100% - 16px);transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;padding:12px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-lg);background:var(--dsw-alias-bg-layer-3);box-shadow:var(--dsw-elevation-prominent)}
.pr-pop-wide{width:340px}
.pr-pop-title{font-size:12.5px;font-weight:600}
.pr-pop-hint{margin:0;font-size:11.5px;line-height:1.55;color:var(--dsw-alias-label-secondary)}
.pr-quote{margin:0;padding:6px 8px;border-left:2px solid var(--dsw-alias-border-l3);background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-secondary);font-size:11.5px;line-height:1.55;max-height:88px;overflow:auto;border-radius:0 var(--dsw-radius-sm) var(--dsw-radius-sm) 0}
.pr-textarea{width:100%;box-sizing:border-box;min-height:66px;resize:vertical;padding:7px 8px;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm);background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font-family:inherit;font-size:12px;line-height:1.55;outline:none}
.pr-textarea:focus{border-color:var(--dsw-alias-border-l3)}
.pr-pop-actions{display:flex;justify-content:flex-end;gap:6px}
.pr-toast{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:90;max-width:86%;padding:7px 14px;border-radius:999px;background:var(--dsw-alias-bg-layer-3);color:var(--dsw-alias-label-primary);border:1px solid var(--dsw-alias-border-l2);box-shadow:var(--dsw-elevation-prominent);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pr-drop-hint{position:absolute;inset:10px;z-index:60;display:flex;align-items:center;justify-content:center;border:1.5px dashed var(--dsw-alias-border-l3);border-radius:var(--dsw-radius-lg);background:color-mix(in srgb,var(--dsw-alias-bg-layer-1) 82%,transparent);color:var(--dsw-alias-label-secondary);font-size:12.5px;pointer-events:none}
@media (max-width:520px){.pr-title{max-width:34%}.pr-drawer{width:100%;max-width:100%}.pr-pop,.pr-pop-wide{width:min(340px,calc(100vw - 24px))}}
.pr-root[data-compact="true"] .pr-pager{display:none}
.pr-root[data-compact="true"] .pr-zoom{display:none}
.pr-root[data-compact="true"] .pr-toolbar{gap:2px;padding:0 4px}
.pr-root[data-compact="true"] .pr-title{max-width:36%;font-size:12.5px}
`;

    function TabTitle(props) {
      const translate = props && props.t;
      return typeof translate === 'function' ? translate('tab.title') : 'Paper reader';
    }

    /* ---------------------------------------------------------------- plugin */

    return {
      inject: ['slots', 'locale', 'sidebarRightTabs'],
      apply(ctx) {
        ctx.effect(() => {
          const style = document.createElement('style');
          style.setAttribute('data-plugin', TAB_ID);
          style.textContent = CSS;
          document.head.appendChild(style);
          return () => style.remove();
        }, 'paper-reader: styles');

        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'paper-reader: dictionaries');

        const t = ctx.locale.bind(NS);

        ctx.effect(() => ctx.sidebarRightTabs.register({
          id: TAB_ID,
          kind: TAB_KIND,
          title: () => t('tab.title'),
          guide: [{
            id: 'paper-reader',
            order: 40,
            title: () => t('guide.title'),
            description: () => t('guide.description'),
            icon: ReaderIcon,
          }],
        }), 'paper-reader: tab type');

        ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab', key: TAB_ID, locale: NS }, Reader,
        ));
        ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register(
          { name: 'sidebar.right.pane.tab.title', key: TAB_ID, locale: NS }, TabTitle,
        ));
      },
    };
  },
});
