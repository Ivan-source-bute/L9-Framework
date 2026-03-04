const http = require('http');
const EventEmitter = require('events');

class MyFramework {
    constructor() {
        this.emitter = new EventEmitter();
        this.middlewares = [];
        this.routes = [];
        this.server = this._createServer();
    }

    use(middleware) {
        this.middlewares.push(middleware);
    }

    _registerRoute(method, path, handler) {
        const parts = path.split('/').filter(Boolean);
        this.routes.push({ method, parts, handler });
    }

    get(path, handler) { this._registerRoute('GET', path, handler); }
    post(path, handler) { this._registerRoute('POST', path, handler); }
    put(path, handler) { this._registerRoute('PUT', path, handler); }
    patch(path, handler) { this._registerRoute('PATCH', path, handler); }
    delete(path, handler) { this._registerRoute('DELETE', path, handler); }

    _matchRoute(method, pathname) {
        const urlParts = pathname.split('/').filter(Boolean);

        for (const route of this.routes) {
            if (route.method !== method) continue;
            if (route.parts.length !== urlParts.length) continue;

            const params = {};
            let match = true;

            for (let i = 0; i < route.parts.length; i++) {
                if (route.parts[i].startsWith(':')) {
                    params[route.parts[i].slice(1)] = urlParts[i];
                } else if (route.parts[i] !== urlParts[i]) {
                    match = false;
                    break;
                }
            }

            if (match) return { handler: route.handler, params };
        }

        return null;
    }

    _createServer() {
        return http.createServer((req, res) => {
            res.send = (data) => {
                if (typeof data === 'object') {
                    res.setHeader('Content-Type', 'application/json');
                    res.end(JSON.stringify(data));
                } else {
                    res.end(data);
                }
            };

            res.json = (data) => {
                res.setHeader('Content-Type', 'application/json');
                res.end(JSON.stringify(data));
            };

            res.status = (code) => {
                res.statusCode = code;
                return res;
            };

            let body = '';
            req.on('data', chunk => body += chunk.toString());

            req.on('end', () => {
                try {
                    req.body = body ? JSON.parse(body) : {};
                } catch {
                    return res.status(400).json({ error: 'Invalid JSON' });
                }

                const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
                let pathname = parsedUrl.pathname;
                if (pathname.length > 1 && pathname.endsWith('/'))
                    pathname = pathname.slice(0, -1);

                req.query = Object.fromEntries(parsedUrl.searchParams);

                const route = this._matchRoute(req.method, pathname);
                if (!route)
                    return res.status(404).json({ error: 'Route not found' });

                req.params = route.params;

                let index = 0;
                const next = (err) => {
                    if (err)
                        return res.status(500).json({ error: 'Internal Server Error' });

                    if (index < this.middlewares.length) {
                        this.middlewares[index++](req, res, next);
                    } else {
                        route.handler(req, res);
                    }
                };

                next();
            });
        });
    }

    listen(port, callback) {
        this.server.listen(port, callback);
    }
}

module.exports = MyFramework;