export default function Offline() {
  return (
    <main className="min-h-screen flex items-center justify-center p-6">
      <div className="text-center max-w-sm">
        <p className="text-5xl mb-4">🌙</p>
        <h1 className="font-display text-3xl text-lunara-ink mb-2">You're offline</h1>
        <p className="text-muted-foreground">
          Lunara works offline for cached pages. Reconnect to sync your latest entries and tips.
        </p>
      </div>
    </main>
  );
}
