import Link from "next/link";

const styles = `
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, sans-serif; background: #faf6f0; color: #2b2118; min-height: 100vh; display: flex; align-items: center; justify-content: center; padding: 20px; }
  .container { max-width: 460px; width: 100%; text-align: center; padding: 40px 20px; }
  .card { background: white; border: 1px solid #e6ddd0; border-radius: 16px; padding: 40px; }
  h1 { font-size: 3rem; margin: 0 0 16px; font-family: Georgia, serif; color: #4a2f23; }
  h2 { font-size: 1.7rem; margin: 0 0 16px; font-family: Georgia, serif; }
  p { color: #776a60; margin-bottom: 24px; line-height: 1.6; }
  a { display: inline-flex; align-items: center; justify-content: center; gap: 8px; background: #4a2f23; color: white; padding: 14px 28px; border-radius: 999px; font-weight: 500; text-decoration: none; font-size: 12px; }
  a:hover { background: #66402d; }
`;

export default function NotFoundLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <title>404 - Page Not Found | BAG'Oliya</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style dangerouslySetInnerHTML={{ __html: styles }} />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}