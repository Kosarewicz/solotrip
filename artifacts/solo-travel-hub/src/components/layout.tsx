import { Link, useLocation } from "wouter";

const SIDEBAR_ITEMS = [
  { name: 'Dashboard', path: '/' },
  { name: 'Trips', path: '/trips' },
  { name: 'Trip Planner', path: '/trips/1/itinerary' },
  { name: 'Profile', path: '/profile' },
  { name: 'Archive', path: '/trips?status=archived' },
];

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground flex font-sans selection:bg-primary selection:text-primary-foreground">
      <aside className="w-[260px] border-r border-sidebar-border bg-sidebar p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="mb-10">
            <div className="text-2xl mb-2 select-none">🐰</div>
            <Link href="/" className="inline-block">
              <h1 className="text-xl font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity">
                SOLO TRAVEL HUB
              </h1>
            </Link>
            <p className="text-sm text-muted-foreground mt-1">
              your journey. organized.
            </p>
          </div>

          <nav className="space-y-1">
            {SIDEBAR_ITEMS.map((item) => {
              const isActive = location === item.path || (item.path !== '/' && location.startsWith(item.path));
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  className={`block px-4 py-2.5 rounded-xl transition-all duration-200 cursor-pointer text-sm font-medium ${
                    isActive
                      ? "bg-white shadow-sm text-foreground"
                      : "text-muted-foreground hover:bg-white/60 hover:text-foreground"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="border border-border rounded-2xl p-5 bg-white shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground mb-3">
            Reminder
          </p>
          <p className="text-sm leading-relaxed text-foreground/80">
            You don't need to have everything planned. Just the important things.
          </p>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-background">
        <div className="max-w-[1200px] mx-auto p-8 lg:p-12">
          {children}
        </div>
      </main>
    </div>
  );
}
