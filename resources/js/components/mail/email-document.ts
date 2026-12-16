export type Preview = {
    body: string;
    html: string | null;
    images: Record<string, string>;
};

const allowed = new Set(
    'a abbr address article b bdi bdo big blockquote br caption center code col colgroup dd del div dl dt em figcaption figure font footer h1 h2 h3 h4 h5 h6 header hr i img ins kbd label li main mark nav ol p pre q s section small span strike strong sub sup table tbody td tfoot th thead time tr u ul wbr'.split(' '),
);
const attributes = new Set(
    'align alt bgcolor border cellpadding cellspacing class color colspan dir face height id lang role rowspan size title valign width'.split(' '),
);
const omit = new Set(
    'script title meta link base frame frameset iframe embed object video audio source noscript svg math portal template input textarea button select dialog'.split(' '),
);
const raster = /^data:image\/(?:gif|png|jpeg|webp);base64,[a-z0-9+/=\s]+$/i;

function safeUrl(value: string, link = false) {
    try {
        const url = new URL(value.startsWith('//') ? 'https:' + value : value);
        if (url.username || url.password) return '';
        if (url.protocol === 'https:' || (link && ['http:', 'mailto:', 'tel:'].includes(url.protocol))) {
            return url.href;
        }
    } catch {
        // Relative URLs must never resolve against the mailbox.
    }
    return '';
}

function cleanCss(css: string) {
    // No external styles, resources or escaped URL functions. Preserve layout and media queries.
    css = css.replace(/\/\*[\s\S]*?\*\//g, '');
    return /[\\<>]|@import|url\s*\(|image-set\s*\(|expression\s*\(|\/\*/i.test(css) ? '' : css;
}

export function emailDocument(preview: Preview, loadRemote: boolean) {
    // Template contents belong to an inert document. Do not attach the sender's nodes to the app.
    const input = document.createElement('template');
    input.innerHTML = preview.html ?? '';
    const doc = input.content.ownerDocument;
    const output = doc.createElement('div');
    const styles: string[] = [];
    let remote = false;
    let budget = 18000;
    let imageBudget = 6 * 1024 * 1024;

    function copy(parent: Node, dest: HTMLElement, depth: number) {
        if (depth > 80) return;
        for (const node of Array.from(parent.childNodes)) {
            if (--budget < 0) return;
            if (node.nodeType === Node.TEXT_NODE) {
                dest.append(node.textContent ?? '');
                continue;
            }
            if (!(node instanceof Element) || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') continue;
            const name = node.localName;
            if (omit.has(name)) continue;
            if (name === 'style') {
                styles.push(cleanCss(node.textContent ?? ''));
                continue;
            }
            if (!allowed.has(name)) {
                copy(node, dest, depth + 1);
                continue;
            }
            const el = doc.createElement(name);
            for (const attr of Array.from(node.attributes)) {
                if (attributes.has(attr.name)) el.setAttribute(attr.name, attr.value);
                if (attr.name === 'style') el.setAttribute('style', cleanCss(attr.value));
            }
            if (name === 'a') {
                const href = safeUrl(node.getAttribute('href')?.trim() ?? '', true);
                if (href) {
                    el.setAttribute('href', href);
                    el.setAttribute('target', '_blank');
                    el.setAttribute('rel', 'noopener noreferrer nofollow');
                }
            }
            if (name === 'img') {
                const raw = node.getAttribute('src')?.trim() ?? '';
                let source = raw;
                if (/^cid:/i.test(raw)) {
                    let id = raw.slice(4);
                    try { id = decodeURIComponent(id); } catch { /* literal content ID */ }
                    source = Object.prototype.hasOwnProperty.call(preview.images, id) ? preview.images[id] : '';
                }
                if (raster.test(source) && source.length <= imageBudget) {
                    imageBudget -= source.length;
                    el.setAttribute('src', source);
                } else {
                    const url = safeUrl(raw);
                    if (url) {
                        remote = true;
                        if (loadRemote) el.setAttribute('src', url);
                    }
                }
                el.setAttribute('referrerpolicy', 'no-referrer');
                if (!el.hasAttribute('src')) {
                    if (!el.getAttribute('alt')) continue;
                    el.removeAttribute('height');
                    el.removeAttribute('width');
                    el.removeAttribute('style');
                }
            }
            dest.append(el);
            copy(node, el, depth + 1);
        }
    }

    copy(input.content, output, 0);
    const policy = "default-src 'none'; script-src 'none'; base-uri 'none'; form-action 'none'; style-src 'unsafe-inline'; img-src data:" + (loadRemote ? ' https:' : '');
    const srcDoc = `<!doctype html><html><head>
<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="referrer" content="no-referrer">
<style>html{color-scheme:light;background:white;color:#212631;font:15px/1.55 system-ui,sans-serif}body{margin:0;padding:12px;overflow-wrap:anywhere}a{color:#135ea7}
${styles.join("\n")}
html,body{min-width:0!important;max-width:100%!important;box-sizing:border-box}
img{max-width:100%!important;height:auto!important}table,div,td,pre{max-width:100%!important;box-sizing:border-box}
pre{white-space:pre-wrap} @media(max-width:620px){table,div,td{min-width:0!important}table[width]:not([width$="%"]){width:auto!important}td{overflow-wrap:anywhere}}
</style></head><body>${output.innerHTML}</body></html>`;
    return { srcDoc, remote, empty: !output.textContent?.trim() && !output.querySelector('img[src]') && !remote };
}
