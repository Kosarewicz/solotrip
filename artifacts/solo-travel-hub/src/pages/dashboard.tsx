import { useGetTripDashboard, getGetTripDashboardQueryKey, useListTrips, useGetTravelerProfile, useListDocuments } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { format, parseISO, differenceInDays } from "date-fns";
import { CheckCircle2, Circle, PlaneTakeoff, Shield, Wifi, Map, Key, FileText, ChevronRight } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: trips, isLoading: tripsLoading } = useListTrips({ query: { enabled: true } });
  
  const activeTrip = trips?.find(t => t.status === "active") || trips?.find(t => t.status === "upcoming");
  const tripId = activeTrip?.id;

  const { data: dashboard, isLoading: dashLoading } = useGetTripDashboard(
    tripId as number,
    { query: { enabled: !!tripId } }
  );

  const { data: profile } = useGetTravelerProfile({ query: { enabled: true } });
  const { data: documents } = useListDocuments(tripId as number, { query: { enabled: !!tripId } });

  if (tripsLoading || (tripId && dashLoading)) {
    return (
      <div className="space-y-8 animate-in fade-in duration-500">
        <div>
          <Skeleton className="h-10 w-48 mb-2" />
          <Skeleton className="h-5 w-72" />
        </div>
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-7 space-y-6">
            <Skeleton className="h-48 w-full rounded-3xl" />
            <div className="grid grid-cols-2 gap-6">
              <Skeleton className="h-64 w-full rounded-3xl" />
              <Skeleton className="h-64 w-full rounded-3xl" />
            </div>
          </div>
          <div className="col-span-5 space-y-6">
            <Skeleton className="h-48 w-full rounded-3xl" />
            <Skeleton className="h-48 w-full rounded-3xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!activeTrip || !dashboard) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center text-center animate-in fade-in zoom-in-95 duration-500">
        <div className="w-24 h-24 bg-white border border-border rounded-full flex items-center justify-center text-4xl shadow-sm mb-6">
          ✈️
        </div>
        <h2 className="text-2xl font-bold font-serif mb-2 text-foreground">No active trips</h2>
        <p className="text-muted-foreground max-w-md mb-8">
          You don't have any upcoming or active trips. Time to plan your next adventure.
        </p>
        <Link href="/trips" className="bg-primary text-primary-foreground px-6 py-3 rounded-full font-medium hover:bg-primary/90 transition-colors shadow-sm">
          Plan a new trip
        </Link>
      </div>
    );
  }

  const {
    trip,
    daysLeft,
    actionsPending,
    actionsDone,
    statusItems,
    recentActions,
  } = dashboard;

  const timelineSteps = [
    { label: "Departure", icon: "🛫" },
    { label: "Check-in", icon: "🏨" },
    { label: "Exploring", icon: "🗺️" },
    { label: "Return", icon: "🛬" }
  ];

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold tracking-tight font-serif text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            Everything important exactly where you need it.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full border border-border shadow-sm text-sm text-muted-foreground">
          <span className="font-medium text-foreground">{format(new Date(), "MMM d, yyyy")}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-6">
          
          <section className="bg-white border border-border rounded-3xl p-8 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 group-hover:bg-primary/10 transition-colors duration-700 pointer-events-none" />
            
            <div className="flex justify-between items-start relative z-10">
              <div>
                <div className="flex items-center gap-3 mb-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    {trip.status === "active" ? "Current Trip" : "Upcoming Trip"}
                  </p>
                  {daysLeft > 0 && (
                    <span className="bg-primary/10 text-primary text-xs px-2.5 py-0.5 rounded-full font-medium">
                      {daysLeft} days to go
                    </span>
                  )}
                </div>
                
                <h2 className="text-4xl font-bold font-serif mb-2 text-foreground">
                  {trip.destination}{trip.country ? `, ${trip.country}` : ""}
                </h2>
                <p className="text-muted-foreground font-medium flex items-center gap-2">
                  <span>{format(parseISO(trip.startDate), "d MMM")}</span>
                  <span className="text-border">–</span>
                  <span>{format(parseISO(trip.endDate), "d MMM yyyy")}</span>
                </p>
                
                <div className="mt-8">
                  <Link href={`/trips/${trip.id}/planner`} className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary/80 transition-colors group/link">
                    Open Trip Planner 
                    <ChevronRight className="w-4 h-4 group-hover/link:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>
              <div className="text-6xl opacity-20 transform -rotate-12 group-hover:rotate-0 group-hover:scale-110 transition-all duration-500">
                {trip.country === "Japan" ? "🗼" : "🗺️"}
              </div>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <section className="bg-white border border-border rounded-3xl p-6 shadow-sm flex flex-col">
              <div className="flex items-center justify-between mb-6">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                  Actions
                </p>
                <span className="text-xs font-medium text-muted-foreground">
                  {actionsDone}/{actionsPending + actionsDone} done
                </span>
              </div>

              <div className="space-y-4 flex-1">
                {recentActions?.length > 0 ? (
                  recentActions.slice(0, 5).map((action) => (
                    <div key={action.id} className="flex items-start gap-3 group/action">
                      <div className="mt-0.5 text-muted-foreground group-hover/action:text-primary transition-colors">
                        {action.status === "done" ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </div>
                      <span className={`text-sm ${action.status === "done" ? "text-muted-foreground line-through" : "text-foreground font-medium"}`}>
                        {action.title}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic">No actions added yet.</p>
                )}
              </div>
            </section>

            <section className="bg-white border border-border rounded-3xl p-6 shadow-sm flex flex-col">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-6">
                Quick Status
              </p>

              <div className="space-y-4 flex-1">
                {statusItems?.length > 0 ? (
                  statusItems.slice(0, 5).map((item) => (
                    <div key={item.id} className="flex items-center justify-between">
                      <span className="text-sm font-medium text-foreground">{item.name}</span>
                      <span className="text-xs px-2 py-1 bg-background rounded-md text-muted-foreground border border-border">
                        {item.status}
                      </span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic">No status items added.</p>
                )}
              </div>
            </section>
          </div>

          <section className="bg-white border border-border rounded-3xl p-8 shadow-sm">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground mb-8">
              Trip Timeline
            </p>

            <div className="flex items-center justify-between relative">
              <div className="absolute top-6 left-10 right-10 h-[2px] bg-background border-y border-border/50 -z-10" />
              
              {timelineSteps.map((step, idx) => {
                let dateStr = "";
                if (idx === 0 || idx === 1) dateStr = format(parseISO(trip.startDate), "d MMM");
                if (idx === 3) dateStr = format(parseISO(trip.endDate), "d MMM");
                if (idx === 2) dateStr = `${format(parseISO(trip.startDate), "d MMM")} - ${format(parseISO(trip.endDate), "d MMM")}`;
                
                return (
                  <div key={step.label} className="flex flex-col items-center group/step">
                    <div className="w-12 h-12 rounded-2xl border border-border bg-white flex items-center justify-center mb-4 shadow-sm group-hover/step:border-primary group-hover/step:text-primary transition-colors duration-300">
                      <span className="text-lg">{step.icon}</span>
                    </div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">{dateStr}</p>
                    <p className="text-sm font-bold text-foreground">{step.label}</p>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-border rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Shield className="w-4 h-4 text-muted-foreground" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Traveler Info
              </p>
            </div>

            <div className="space-y-4">
              <InfoRow label="Passport" value={profile?.passportNumber || "Profile Config Needed"} />
              <InfoRow label="Nationality" value={profile?.nationality || "Profile Config Needed"} />
              <InfoRow label="Insurance" value={profile?.insurance || "Profile Config Needed"} />
              <InfoRow label="Emergency" value={profile?.emergencyContact || "Profile Config Needed"} />
            </div>
            
            <Link href="/profile" className="block mt-6 text-center text-xs font-medium text-primary bg-primary/5 hover:bg-primary/10 rounded-lg py-2 transition-colors">
              Update Profile
            </Link>
          </section>

          <section className="bg-white border border-border rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <FileText className="w-4 h-4 text-muted-foreground" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Documents
              </p>
            </div>

            <div className="space-y-3">
              {documents && documents.length > 0 ? (
                documents.slice(0, 4).map(doc => (
                  <div key={doc.id} className="flex justify-between items-center border-b border-background pb-2 last:border-0 last:pb-0">
                    <span className="text-sm font-medium text-foreground truncate mr-2">{doc.name}</span>
                    <span className="text-xs font-semibold text-muted-foreground uppercase">{doc.fileType}</span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground italic">Add documents in Trip Planner.</p>
              )}
            </div>
          </section>

          <section className="bg-white border border-border rounded-3xl p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-6">
              <Wifi className="w-4 h-4 text-muted-foreground" />
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                Connectivity
              </p>
            </div>

            <div className="space-y-4">
              <InfoRow icon={<Map className="w-3 h-3"/>} label="Offline Maps" value={profile?.offlineMaps || "Not set"} />
              <InfoRow icon={<Key className="w-3 h-3"/>} label="VPN" value={profile?.vpn || "Not set"} />
              <InfoRow icon={<Wifi className="w-3 h-3"/>} label="Global Data / eSIM" value={profile?.esim || "Not set"} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value, icon }: { label: string, value: string, icon?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between pb-3 border-b border-background last:border-0 last:pb-0">
      <span className="text-sm font-medium text-muted-foreground flex items-center gap-2">
        {icon} {label}
      </span>
      <span className="text-sm font-semibold text-foreground text-right">{value}</span>
    </div>
  );
}
