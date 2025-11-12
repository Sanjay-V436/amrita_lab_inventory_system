'use client';

import {useEffect} from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & {digest?: string};
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <html>
      <body>
        <div className="flex h-screen flex-col items-center justify-center bg-background text-foreground">
          <div className="max-w-md rounded-lg border bg-card p-8 text-card-foreground shadow-sm">
            <h1 className="mb-4 text-2xl font-bold text-destructive">
              Something went wrong!
            </h1>
            <p className="mb-6 text-muted-foreground">
              {error.message ||
                'An unexpected error occurred. Please try again.'}
            </p>
            <pre className="mb-6 w-full whitespace-pre-wrap rounded-md bg-muted p-4 text-xs text-muted-foreground">
              <code>{error.stack}</code>
            </pre>
            <button
              onClick={() => reset()}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              Try again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
