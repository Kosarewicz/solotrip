export function Dashboard() {
  const sidebar = [
    'Dashboard',
    'Current Trip',
    'Trip Planner',
    'Budget Hub',
    'Packing Hub',
    'Flights',
    'Transport',
    'Accommodation',
    'Food & Places',
    'Emergency',
    'Archive',
  ];

  const quickStatus = [
    ['Visa', 'Done'],
    ['Flights', 'Done'],
    ['Accommodation', 'In Progress'],
    ['Packing', 'In Progress'],
    ['Budget', 'On Track'],
    ['eSIM', 'Done'],
  ];

  const actions = [
    'Buy eSIM / Internet',
    'Download offline maps',
    'Add hotel door code',
    'Check flight status',
    'Airport transfer details',
  ];

  return (
    <div className="min-h-screen bg-[#f5f3ef] text-[#1f1f1f] flex font-sans">
      {/* Sidebar */}
      <aside className="w-[260px] border-r border-[#ddd7cf] bg-[#f7f5f2] p-6 flex flex-col justify-between">
        <div>
          <div className="mb-10">
            <div className="text-2xl mb-2">🐰</div>
            <h1 className="text-xl font-bold tracking-tight">SOLO TRAVEL HUB</h1>
            <p className="text-sm text-[#6f6a63] mt-1">
              your journey. organized.
            </p>
          </div>

          <nav className="space-y-2">
            {sidebar.map((item) => (
              <div
                key={item}
                className="px-4 py-3 rounded-2xl hover:bg-white transition cursor-pointer text-sm font-medium"
              >
                {item}
              </div>
            ))}
          </nav>
        </div>

        <div className="border border-[#ddd7cf] rounded-3xl p-5 bg-white">
          <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-3">
            Reminder
          </p>
          <p className="text-sm leading-6 text-[#4f4a44]">
            You don't need to have everything planned. Just the important
            things.
          </p>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">Dashboard</h1>
            <p className="text-[#6f6a63] mt-2">
              Everything important exactly where you need it.
            </p>
          </div>

          <div className="flex items-center gap-6 text-sm text-[#5c5650]">
            <span>Today</span>
            <span>☀️</span>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="col-span-7 space-y-6">
            {/* Current Trip */}
            <section className="bg-white border border-[#ddd7cf] rounded-3xl p-7 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-3">
                    Current Trip
                  </p>
                  <h2 className="text-3xl font-bold mb-3">Tokyo, Japan</h2>
                  <p className="text-[#5f5952]">20 May – 2 June 2025</p>
                  <div className="mt-6 inline-block bg-[#f3f1ee] px-4 py-2 rounded-full text-sm">
                    18 days left
                  </div>
                </div>

                <div className="text-7xl opacity-40">🗼</div>
              </div>
            </section>

            {/* Actions + Status */}
            <div className="grid grid-cols-2 gap-6">
              <section className="bg-white border border-[#ddd7cf] rounded-3xl p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-5">
                  Upcoming Actions
                </p>

                <div className="space-y-4">
                  {actions.map((action) => (
                    <div
                      key={action}
                      className="flex items-center justify-between border-b border-[#f0ece7] pb-3"
                    >
                      <span className="text-sm">{action}</span>
                      <span className="text-xs text-[#8a847c]">Pending</span>
                    </div>
                  ))}
                </div>
              </section>

              <section className="bg-white border border-[#ddd7cf] rounded-3xl p-6">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-5">
                  Quick Status
                </p>

                <div className="space-y-4">
                  {quickStatus.map(([name, status]) => (
                    <div
                      key={name}
                      className="flex items-center justify-between border-b border-[#f0ece7] pb-3"
                    >
                      <span className="text-sm">{name}</span>
                      <span className="text-xs text-[#6a645d]">{status}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* Timeline */}
            <section className="bg-white border border-[#ddd7cf] rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-8">
                Trip Timeline
              </p>

              <div className="flex items-center justify-between">
                {[
                  ['20 May', 'Departure'],
                  ['20 May', 'Check-in'],
                  ['21 May – 1 June', 'Exploring'],
                  ['2 June', 'Return'],
                ].map(([date, label], idx) => (
                  <div key={label} className="flex-1 flex items-center">
                    <div className="text-center">
                      <div className="w-14 h-14 rounded-full border border-[#d6d0c8] flex items-center justify-center bg-[#faf8f5] mx-auto mb-3">
                        ✈️
                      </div>
                      <p className="text-xs text-[#7b756d]">{date}</p>
                      <p className="text-sm mt-1">{label}</p>
                    </div>

                    {idx !== 3 && (
                      <div className="flex-1 h-px bg-[#d8d2ca] mx-4"></div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right Column */}
          <div className="col-span-5 space-y-6">
            <section className="bg-white border border-[#ddd7cf] rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-5">
                Traveler Info
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#6f6a63]">Passport</span>
                  <span>AB1234567</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6f6a63]">Nationality</span>
                  <span>Polish</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6f6a63]">Insurance</span>
                  <span>Active</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#6f6a63]">Emergency</span>
                  <span>+48 123 456 789</span>
                </div>
              </div>
            </section>

            <section className="bg-white border border-[#ddd7cf] rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-5">
                Quick Docs
              </p>

              <div className="space-y-4 text-sm">
                {[
                  'Passport Copy',
                  'Insurance PDF',
                  'Flight Tickets',
                  'Booking Confirmation',
                ].map((doc) => (
                  <div
                    key={doc}
                    className="flex justify-between border-b border-[#f0ece7] pb-3"
                  >
                    <span>{doc}</span>
                    <span className="text-[#8a847c]">PDF</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white border border-[#ddd7cf] rounded-3xl p-6">
              <p className="text-xs uppercase tracking-[0.2em] text-[#8a847c] mb-5">
                Connectivity
              </p>

              <div className="space-y-4 text-sm">
                <div className="flex justify-between">
                  <span>eSIM</span>
                  <span>Airalo Japan</span>
                </div>
                <div className="flex justify-between">
                  <span>Offline Maps</span>
                  <span>Downloaded</span>
                </div>
                <div className="flex justify-between">
                  <span>VPN</span>
                  <span>NordVPN</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
