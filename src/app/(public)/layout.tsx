export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* We are removing the redundant inner Nav here because HomeEnhanced now has its own Navbar component imported.
          For /login and /register, we will use a unified approach or rely on the globals.css styles directly on those pages. */}
      <main className="flex-1">{children}</main>
    </div>
  );
}
