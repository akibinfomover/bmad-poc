import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { join } from 'node:path';

export async function buildTestServer() {
  const server = createServer((req, res) => {
    // Mock Next.js server for testing
    if (req.url === '/categories/test-category') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Test Category - Stone</title>
          <meta name="description" content="Test category description">
          <script type="application/ld+json">
            {"@type": "ItemList", "name": "Test Category"}
          </script>
        </head>
        <body>
          <h1>Test Category</h1>
          <p>Test category description</p>
          <div class="grid-cols-4">Test Product</div>
        </body>
        </html>
      `);
      return;
    }

    if (req.url === '/products/test-product') {
      res.writeHead(200, { 'Content-Type': 'text/html' });
      res.end(`
        <!DOCTYPE html>
        <html>
        <head>
          <title>Test Product - Stone</title>
          <meta name="description" content="Test product description">
          <script type="application/ld+json">
            {"@type": "Product", "name": "Test Product"}
          </script>
        </head>
        <body>
          <h1>Test Product</h1>
          <p>Test product description</p>
          <div>₹999</div>
          <span>Stock: 10 available</span>
        </body>
        </html>
      `);
      return;
    }

    if (req.url === '/categories/non-existent-category') {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>Not Found</h1>');
      return;
    }

    if (req.url === '/products/non-existent-product') {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>Not Found</h1>');
      return;
    }

    // Serve static files
    const filePath = join(process.cwd(), 'public', req.url);
    const fileStream = createReadStream(filePath);
    
    fileStream.on('error', () => {
      res.writeHead(404, { 'Content-Type': 'text/html' });
      res.end('<h1>Not Found</h1>');
    });

    fileStream.pipe(res);
  });

  return new Promise((resolve) => {
    server.listen(0, () => {
      const port = server.address().port;
      const baseUrl = `http://localhost:${port}`;
      resolve({ server, baseUrl });
    });
  });
}