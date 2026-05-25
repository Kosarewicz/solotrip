import { useListTrips, useCreateTrip, getListTripsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useLocation } from "wouter";
import { format, parseISO } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, MapPin, Calendar } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Trips() {
  const [location, setLocation] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const filterStatus = searchParams.get("status") || "all";
  
  const { data: trips, isLoading } = useListTrips({ query: { enabled: true } });
  
  const filteredTrips = trips?.filter(t => filterStatus === "all" || t.status === filterStatus) || [];
  
  const upcomingTrips = filteredTrips.filter(t => t.status === "upcoming" || t.status === "active");
  const archivedTrips = filteredTrips.filter(t => t.status === "archived");

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold tracking-tight font-serif text-foreground">Your Trips</h1>
          <p className="text-muted-foreground mt-2 text-sm">
            {filterStatus === "archived" ? "Past journeys and memories." : "Where to next?"}
          </p>
        </div>
        
        <CreateTripDialog />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-white/50 border border-border rounded-3xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {upcomingTrips.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-6">
                Upcoming & Active
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {upcomingTrips.map(trip => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}

          {archivedTrips.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-6">
                Archived
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-70 hover:opacity-100 transition-opacity">
                {archivedTrips.map(trip => (
                  <TripCard key={trip.id} trip={trip} />
                ))}
              </div>
            </div>
          )}
          
          {filteredTrips.length === 0 && (
            <div className="py-20 text-center bg-white border border-border rounded-3xl shadow-sm">
              <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🗺️
              </div>
              <h3 className="text-xl font-bold font-serif mb-2">No trips found</h3>
              <p className="text-muted-foreground mb-6">
                {filterStatus === "archived" 
                  ? "You don't have any archived trips yet." 
                  : "Start planning your next adventure."}
              </p>
              {filterStatus !== "archived" && <CreateTripDialog />}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function TripCard({ trip }: { trip: any }) {
  const [, setLocation] = useLocation();
  
  return (
    <div 
      onClick={() => setLocation(`/trips/${trip.id}/planner`)}
      className="bg-white border border-border rounded-3xl p-6 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer group relative overflow-hidden flex flex-col min-h-[240px]"
    >
      <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/5 rounded-full blur-3xl group-hover:bg-primary/10 transition-colors pointer-events-none" />
      
      <div className="flex justify-between items-start mb-auto">
        <span className={`text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full ${
          trip.status === 'active' ? 'bg-green-100 text-green-800' :
          trip.status === 'archived' ? 'bg-gray-100 text-gray-600' :
          'bg-primary/10 text-primary'
        }`}>
          {trip.status}
        </span>
      </div>
      
      <div className="mt-8">
        <h3 className="text-2xl font-bold font-serif mb-1 group-hover:text-primary transition-colors">
          {trip.destination}
        </h3>
        {trip.country && (
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5 mb-4">
            <MapPin className="w-3.5 h-3.5" />
            {trip.country}
          </p>
        )}
        
        <div className="flex items-center gap-2 text-sm text-foreground/80 font-medium bg-background/50 px-3 py-2 rounded-xl w-fit">
          <Calendar className="w-4 h-4 text-muted-foreground" />
          <span>{format(parseISO(trip.startDate), "MMM d")}</span>
          <span className="text-muted-foreground">-</span>
          <span>{format(parseISO(trip.endDate), "MMM d, yyyy")}</span>
        </div>
      </div>
    </div>
  );
}

function CreateTripDialog() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  
  const createTrip = useCreateTrip({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListTripsQueryKey() });
        setOpen(false);
        toast({ title: "Trip created", description: "Your new adventure awaits!" });
        setLocation(`/trips/${data.id}/planner`);
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to create trip. Please try again." });
      }
    }
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    createTrip.mutate({
      data: {
        destination: formData.get("destination") as string,
        country: formData.get("country") as string,
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
        status: "upcoming"
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full shadow-sm">
          <Plus className="w-4 h-4 mr-2" />
          Plan New Trip
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Plan a new trip</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <Input id="destination" name="destination" placeholder="e.g. Tokyo" required className="rounded-xl bg-background" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input id="country" name="country" placeholder="e.g. Japan" className="rounded-xl bg-background" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input id="startDate" name="startDate" type="date" required className="rounded-xl bg-background" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" name="endDate" type="date" required className="rounded-xl bg-background" />
            </div>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => setOpen(false)} className="rounded-full">
              Cancel
            </Button>
            <Button type="submit" disabled={createTrip.isPending} className="rounded-full">
              {createTrip.isPending ? "Creating..." : "Create Trip"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
