import { 
  useGetTravelerProfile, 
  useUpsertTravelerProfile, 
  getGetTravelerProfileQueryKey 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, Map, Key, Wifi, Phone, Globe, FileText } from "lucide-react";

export default function Profile() {
  const { data: profile, isLoading } = useGetTravelerProfile({ query: { enabled: true } });
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const upsertProfile = useUpsertTravelerProfile({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTravelerProfileQueryKey() });
        toast({ title: "Profile updated", description: "Your traveler details have been saved." });
      },
      onError: () => {
        toast({ variant: "destructive", title: "Error", description: "Failed to update profile." });
      }
    }
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    upsertProfile.mutate({
      data: {
        passportNumber: formData.get("passportNumber") as string,
        nationality: formData.get("nationality") as string,
        emergencyContact: formData.get("emergencyContact") as string,
        insurance: formData.get("insurance") as string,
        esim: formData.get("esim") as string,
        offlineMaps: formData.get("offlineMaps") as string,
        vpn: formData.get("vpn") as string,
      }
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in">
        <Skeleton className="h-10 w-64 mb-2" />
        <Skeleton className="h-5 w-96 mb-8" />
        <div className="space-y-6">
          <Skeleton className="h-64 w-full rounded-3xl" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div>
        <h1 className="text-4xl font-bold tracking-tight font-serif text-foreground">Traveler Profile</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Your vital information, accessible whenever you need it on the road.
        </p>
      </div>

      <form onSubmit={onSubmit} className="space-y-6">
        <div className="bg-white border border-border rounded-3xl p-8 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-8 flex items-center gap-2">
            <FileText className="w-4 h-4" /> Personal & Legal
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="passportNumber">Passport Number</Label>
              <Input 
                id="passportNumber" 
                name="passportNumber" 
                defaultValue={profile?.passportNumber} 
                required 
                className="bg-background rounded-xl" 
                placeholder="e.g. AB1234567"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="nationality">Nationality</Label>
              <Input 
                id="nationality" 
                name="nationality" 
                defaultValue={profile?.nationality} 
                required 
                className="bg-background rounded-xl"
                placeholder="e.g. Polish" 
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-border rounded-3xl p-8 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-8 flex items-center gap-2">
            <Shield className="w-4 h-4" /> Safety & Emergency
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="emergencyContact" className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5" /> Emergency Contact
              </Label>
              <Input 
                id="emergencyContact" 
                name="emergencyContact" 
                defaultValue={profile?.emergencyContact} 
                required 
                className="bg-background rounded-xl"
                placeholder="Name & Phone Number" 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="insurance">Travel Insurance</Label>
              <Input 
                id="insurance" 
                name="insurance" 
                defaultValue={profile?.insurance} 
                required 
                className="bg-background rounded-xl"
                placeholder="Provider & Policy Number" 
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-border rounded-3xl p-8 shadow-sm">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-muted-foreground mb-8 flex items-center gap-2">
            <Globe className="w-4 h-4" /> Connectivity
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="esim" className="flex items-center gap-2">
                <Wifi className="w-3.5 h-3.5" /> Global Data / eSIM
              </Label>
              <Input 
                id="esim" 
                name="esim" 
                defaultValue={profile?.esim || ""} 
                className="bg-background rounded-xl"
                placeholder="e.g. Airalo Global, local SIM" 
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="offlineMaps" className="flex items-center gap-2">
                <Map className="w-3.5 h-3.5" /> Offline Maps
              </Label>
              <Input 
                id="offlineMaps" 
                name="offlineMaps" 
                defaultValue={profile?.offlineMaps || ""} 
                className="bg-background rounded-xl"
                placeholder="e.g. Google Maps, Maps.me" 
              />
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="vpn" className="flex items-center gap-2">
                <Key className="w-3.5 h-3.5" /> VPN
              </Label>
              <Input 
                id="vpn" 
                name="vpn" 
                defaultValue={profile?.vpn || ""} 
                className="bg-background rounded-xl"
                placeholder="e.g. NordVPN, ExpressVPN" 
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <Button type="submit" disabled={upsertProfile.isPending} size="lg" className="rounded-full px-8 shadow-sm">
            {upsertProfile.isPending ? "Saving..." : "Save Profile"}
          </Button>
        </div>
      </form>
    </div>
  );
}
