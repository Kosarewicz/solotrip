import { useParams } from "wouter";
import { 
  useGetTrip, 
  useUpdateTrip, 
  useListActions, 
  useCreateAction, 
  useUpdateAction, 
  useDeleteAction,
  useListPackingItems,
  useCreatePackingItem,
  useUpdatePackingItem,
  useDeletePackingItem,
  useListBudgetEntries,
  useCreateBudgetEntry,
  useDeleteBudgetEntry,
  useListStatusItems,
  useCreateStatusItem,
  useUpdateStatusItem,
  useDeleteStatusItem,
  useListDocuments,
  useCreateDocument,
  useDeleteDocument,
  getListActionsQueryKey,
  getListPackingItemsQueryKey,
  getListBudgetEntriesQueryKey,
  getListStatusItemsQueryKey,
  getListDocumentsQueryKey,
  getGetTripQueryKey
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { format, parseISO } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, Circle, Plus, Trash2, Edit2, Settings, Plane, MapPin, Receipt, CheckSquare, Package, FileText, Activity } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Planner() {
  const { id } = useParams<{ id: string }>();
  const tripId = parseInt(id, 10);
  
  const { data: trip, isLoading } = useGetTrip(tripId, { query: { enabled: !!tripId } });

  if (isLoading) {
    return (
      <div className="space-y-8 animate-in fade-in">
        <Skeleton className="h-12 w-64 mb-2" />
        <Skeleton className="h-6 w-96 mb-8" />
        <Skeleton className="h-14 w-full rounded-2xl mb-8" />
        <Skeleton className="h-96 w-full rounded-3xl" />
      </div>
    );
  }

  if (!trip) {
    return <div>Trip not found.</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className={`text-[10px] font-bold uppercase tracking-[0.2em] px-2.5 py-1 rounded-full ${
              trip.status === 'active' ? 'bg-green-100 text-green-800' :
              trip.status === 'archived' ? 'bg-gray-100 text-gray-600' :
              'bg-primary/10 text-primary'
            }`}>
              {trip.status}
            </span>
          </div>
          <h1 className="text-4xl font-bold tracking-tight font-serif text-foreground">
            {trip.destination}
          </h1>
          <p className="text-muted-foreground mt-2 font-medium flex items-center gap-2">
            <MapPin className="w-4 h-4" /> {trip.country} <span className="opacity-50">|</span> 
            {format(parseISO(trip.startDate), "MMM d")} - {format(parseISO(trip.endDate), "MMM d, yyyy")}
          </p>
        </div>
        
        <TripSettingsDialog trip={trip} />
      </div>

      <Tabs defaultValue="actions" className="w-full">
        <TabsList className="w-full justify-start bg-transparent border-b border-border rounded-none p-0 h-14 mb-8 overflow-x-auto overflow-y-hidden">
          <TabsTrigger value="actions" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full font-medium tracking-wide flex items-center gap-2">
            <CheckSquare className="w-4 h-4" /> Actions
          </TabsTrigger>
          <TabsTrigger value="packing" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full font-medium tracking-wide flex items-center gap-2">
            <Package className="w-4 h-4" /> Packing
          </TabsTrigger>
          <TabsTrigger value="budget" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full font-medium tracking-wide flex items-center gap-2">
            <Receipt className="w-4 h-4" /> Budget
          </TabsTrigger>
          <TabsTrigger value="documents" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full font-medium tracking-wide flex items-center gap-2">
            <FileText className="w-4 h-4" /> Documents
          </TabsTrigger>
          <TabsTrigger value="status" className="data-[state=active]:border-primary data-[state=active]:text-primary border-b-2 border-transparent rounded-none px-6 h-full font-medium tracking-wide flex items-center gap-2">
            <Activity className="w-4 h-4" /> Status
          </TabsTrigger>
        </TabsList>

        <div className="bg-white border border-border rounded-3xl p-6 md:p-10 shadow-sm min-h-[500px]">
          <TabsContent value="actions" className="m-0 focus-visible:outline-none">
            <ActionsTab tripId={tripId} />
          </TabsContent>
          <TabsContent value="packing" className="m-0 focus-visible:outline-none">
            <PackingTab tripId={tripId} />
          </TabsContent>
          <TabsContent value="budget" className="m-0 focus-visible:outline-none">
            <BudgetTab tripId={tripId} />
          </TabsContent>
          <TabsContent value="documents" className="m-0 focus-visible:outline-none">
            <DocumentsTab tripId={tripId} />
          </TabsContent>
          <TabsContent value="status" className="m-0 focus-visible:outline-none">
            <StatusTab tripId={tripId} />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Trip Settings Dialog
// -----------------------------------------------------------------------------
function TripSettingsDialog({ trip }: { trip: any }) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const updateTrip = useUpdateTrip({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTripQueryKey(trip.id) });
        setOpen(false);
        toast({ title: "Trip updated" });
      }
    }
  });

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    updateTrip.mutate({
      id: trip.id,
      data: {
        destination: formData.get("destination") as string,
        country: formData.get("country") as string,
        startDate: formData.get("startDate") as string,
        endDate: formData.get("endDate") as string,
        status: formData.get("status") as "upcoming" | "active" | "archived",
      }
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-full bg-white shadow-sm border-border">
          <Settings className="w-4 h-4 mr-2" />
          Trip Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md rounded-3xl">
        <DialogHeader>
          <DialogTitle className="font-serif text-2xl">Trip Settings</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <Input id="destination" name="destination" defaultValue={trip.destination} required className="rounded-xl bg-background" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="country">Country</Label>
            <Input id="country" name="country" defaultValue={trip.country} className="rounded-xl bg-background" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Input id="startDate" name="startDate" type="date" defaultValue={trip.startDate.split('T')[0]} required className="rounded-xl bg-background" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Input id="endDate" name="endDate" type="date" defaultValue={trip.endDate.split('T')[0]} required className="rounded-xl bg-background" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="status">Status</Label>
            <Select name="status" defaultValue={trip.status}>
              <SelectTrigger className="rounded-xl bg-background">
                <SelectValue placeholder="Select status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="upcoming">Upcoming</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="pt-4 flex justify-end gap-3">
            <Button type="submit" disabled={updateTrip.isPending} className="rounded-full">
              {updateTrip.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// -----------------------------------------------------------------------------
// Actions Tab
// -----------------------------------------------------------------------------
function ActionsTab({ tripId }: { tripId: number }) {
  const { data: actions, isLoading } = useListActions(tripId, { query: { enabled: !!tripId } });
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const createAction = useCreateAction({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListActionsQueryKey(tripId) });
        (document.getElementById("action-title") as HTMLInputElement).value = "";
      }
    }
  });
  
  const updateAction = useUpdateAction({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListActionsQueryKey(tripId) });
      }
    }
  });

  const deleteAction = useDeleteAction({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListActionsQueryKey(tripId) });
      }
    }
  });

  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;

  const pendingActions = actions?.filter(a => a.status === "pending") || [];
  const doneActions = actions?.filter(a => a.status === "done") || [];

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">To-Do List</h2>
        <p className="text-muted-foreground text-sm">Things to handle before and during your trip.</p>
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          const val = (document.getElementById("action-title") as HTMLInputElement).value;
          if (val.trim()) {
            createAction.mutate({ tripId, data: { title: val, status: "pending" } });
          }
        }}
        className="flex gap-3 bg-background p-2 rounded-2xl border border-border shadow-sm focus-within:ring-1 focus-within:ring-ring transition-shadow"
      >
        <Input 
          id="action-title" 
          placeholder="e.g. Book train to Kyoto" 
          className="border-0 bg-transparent focus-visible:ring-0 shadow-none text-base"
        />
        <Button type="submit" disabled={createAction.isPending} size="icon" className="rounded-xl shrink-0">
          <Plus className="w-5 h-5" />
        </Button>
      </form>

      <div className="space-y-6">
        {pendingActions.length > 0 && (
          <div className="space-y-2">
            {pendingActions.map(action => (
              <div key={action.id} className="group flex items-center justify-between p-3.5 hover:bg-background rounded-2xl transition-colors border border-transparent hover:border-border">
                <div 
                  className="flex items-center gap-3 cursor-pointer flex-1"
                  onClick={() => updateAction.mutate({ tripId, id: action.id, data: { status: "done" } })}
                >
                  <Circle className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  <span className="font-medium">{action.title}</span>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
                  onClick={() => deleteAction.mutate({ tripId, id: action.id })}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}

        {doneActions.length > 0 && (
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground mb-4 pl-3">Completed</h3>
            <div className="space-y-1">
              {doneActions.map(action => (
                <div key={action.id} className="group flex items-center justify-between p-3.5 hover:bg-background rounded-2xl transition-colors border border-transparent hover:border-border">
                  <div 
                    className="flex items-center gap-3 cursor-pointer flex-1"
                    onClick={() => updateAction.mutate({ tripId, id: action.id, data: { status: "pending" } })}
                  >
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-muted-foreground line-through">{action.title}</span>
                  </div>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl"
                    onClick={() => deleteAction.mutate({ tripId, id: action.id })}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
        
        {actions?.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No actions added yet. Start planning!
          </div>
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Packing Tab
// -----------------------------------------------------------------------------
function PackingTab({ tripId }: { tripId: number }) {
  const { data: items, isLoading } = useListPackingItems(tripId, { query: { enabled: !!tripId } });
  const queryClient = useQueryClient();
  const [newCategory, setNewCategory] = useState("Essentials");
  
  const createItem = useCreatePackingItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPackingItemsQueryKey(tripId) });
        (document.getElementById("packing-name") as HTMLInputElement).value = "";
      }
    }
  });

  const updateItem = useUpdatePackingItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPackingItemsQueryKey(tripId) });
      }
    }
  });

  const deleteItem = useDeletePackingItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPackingItemsQueryKey(tripId) });
      }
    }
  });

  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;

  const categories = ["Essentials", "Clothing", "Electronics", "Toiletries", "Miscellaneous"];
  
  // Group items by category
  const groupedItems = categories.reduce((acc, cat) => {
    acc[cat] = items?.filter(i => i.category === cat) || [];
    return acc;
  }, {} as Record<string, any[]>);

  return (
    <div className="max-w-4xl mx-auto space-y-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Packing List</h2>
        <p className="text-muted-foreground text-sm">Don't forget the essentials.</p>
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          const val = (document.getElementById("packing-name") as HTMLInputElement).value;
          if (val.trim()) {
            createItem.mutate({ tripId, data: { name: val, category: newCategory, packed: false } });
          }
        }}
        className="flex flex-col sm:flex-row gap-3 bg-background p-2 rounded-2xl sm:rounded-full border border-border shadow-sm focus-within:ring-1 focus-within:ring-ring transition-shadow"
      >
        <Select value={newCategory} onValueChange={setNewCategory}>
          <SelectTrigger className="w-full sm:w-[180px] border-0 bg-transparent focus:ring-0 shadow-none font-medium">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="w-px h-6 bg-border self-center hidden sm:block" />
        <Input 
          id="packing-name" 
          placeholder="What to pack?" 
          className="border-0 bg-transparent focus-visible:ring-0 shadow-none text-base flex-1"
        />
        <Button type="submit" disabled={createItem.isPending} className="rounded-xl sm:rounded-full px-6 shrink-0">
          Add Item
        </Button>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {categories.map(cat => {
          const catItems = groupedItems[cat];
          if (catItems.length === 0) return null;
          
          return (
            <div key={cat} className="space-y-4">
              <div className="flex items-center justify-between border-b border-border pb-2">
                <h3 className="font-bold font-serif text-lg">{cat}</h3>
                <span className="text-xs text-muted-foreground bg-background px-2 py-1 rounded-md border border-border">
                  {catItems.filter(i => i.packed).length}/{catItems.length}
                </span>
              </div>
              <div className="space-y-1">
                {catItems.map(item => (
                  <div key={item.id} className="group flex items-center justify-between p-2 -mx-2 hover:bg-background rounded-xl transition-colors">
                    <div 
                      className="flex items-center gap-3 cursor-pointer flex-1 overflow-hidden"
                      onClick={() => updateItem.mutate({ tripId, id: item.id, data: { packed: !item.packed } })}
                    >
                      {item.packed ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-muted-foreground shrink-0 group-hover:text-primary transition-colors" />
                      )}
                      <span className={`text-sm truncate ${item.packed ? "text-muted-foreground line-through" : "text-foreground font-medium"}`}>
                        {item.name}
                      </span>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg shrink-0"
                      onClick={() => deleteItem.mutate({ tripId, id: item.id })}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      
      {items?.length === 0 && (
        <div className="text-center py-12 text-muted-foreground">
          Your packing list is empty. Add your first item above.
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// Budget Tab
// -----------------------------------------------------------------------------
function BudgetTab({ tripId }: { tripId: number }) {
  const { data: entries, isLoading } = useListBudgetEntries(tripId, { query: { enabled: !!tripId } });
  const queryClient = useQueryClient();
  const [category, setCategory] = useState("Accommodation");
  
  const createEntry = useCreateBudgetEntry({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBudgetEntriesQueryKey(tripId) });
        (document.getElementById("budget-desc") as HTMLInputElement).value = "";
        (document.getElementById("budget-amount") as HTMLInputElement).value = "";
      }
    }
  });

  const deleteEntry = useDeleteBudgetEntry({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListBudgetEntriesQueryKey(tripId) });
      }
    }
  });

  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;

  const categories = ["Flights", "Accommodation", "Transport", "Food", "Activities", "Other"];
  
  const totalSpent = entries?.reduce((sum, e) => sum + e.amount, 0) || 0;

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Budget Tracking</h2>
        <p className="text-muted-foreground text-sm">Keep your finances in check.</p>
      </div>

      <div className="bg-primary/5 border border-primary/20 rounded-3xl p-8 text-center max-w-sm mx-auto mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary/80 mb-2">Total Spent</p>
        <p className="text-5xl font-serif font-bold text-primary">${totalSpent.toFixed(2)}</p>
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          const desc = (document.getElementById("budget-desc") as HTMLInputElement).value;
          const amount = parseFloat((document.getElementById("budget-amount") as HTMLInputElement).value);
          if (desc.trim() && !isNaN(amount)) {
            createEntry.mutate({ tripId, data: { description: desc, amount, currency: "USD", category } });
          }
        }}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-background p-3 rounded-3xl border border-border shadow-sm focus-within:ring-1 focus-within:ring-ring transition-shadow"
      >
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="md:col-span-3 border-0 bg-transparent focus:ring-0 shadow-none font-medium">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        
        <div className="w-px h-6 bg-border self-center hidden md:block" />
        
        <Input 
          id="budget-desc" 
          placeholder="What did you buy?" 
          className="md:col-span-4 border-0 bg-transparent focus-visible:ring-0 shadow-none text-base"
        />
        
        <div className="w-px h-6 bg-border self-center hidden md:block" />
        
        <div className="md:col-span-2 relative flex items-center">
          <span className="absolute left-3 text-muted-foreground">$</span>
          <Input 
            id="budget-amount" 
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00" 
            className="pl-7 border-0 bg-transparent focus-visible:ring-0 shadow-none text-base"
          />
        </div>
        
        <Button type="submit" disabled={createEntry.isPending} className="md:col-span-2 rounded-xl">
          Add
        </Button>
      </form>

      <div className="bg-white rounded-3xl overflow-hidden">
        {entries && entries.length > 0 ? (
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase tracking-wider text-muted-foreground bg-background border-y border-border">
              <tr>
                <th className="px-6 py-4 font-medium">Category</th>
                <th className="px-6 py-4 font-medium">Description</th>
                <th className="px-6 py-4 font-medium text-right">Amount</th>
                <th className="px-6 py-4 font-medium w-16"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {entries.map(entry => (
                <tr key={entry.id} className="hover:bg-background/50 transition-colors group">
                  <td className="px-6 py-4 font-medium text-foreground">{entry.category}</td>
                  <td className="px-6 py-4 text-muted-foreground">{entry.description}</td>
                  <td className="px-6 py-4 font-bold text-right">${entry.amount.toFixed(2)}</td>
                  <td className="px-6 py-4 text-right">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                      onClick={() => deleteEntry.mutate({ tripId, id: entry.id })}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="text-center py-12 text-muted-foreground border-y border-border">
            No expenses recorded yet.
          </div>
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Documents Tab
// -----------------------------------------------------------------------------
function DocumentsTab({ tripId }: { tripId: number }) {
  const { data: documents, isLoading } = useListDocuments(tripId, { query: { enabled: !!tripId } });
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [fileType, setFileType] = useState("PDF");
  const [url, setUrl] = useState("");
  
  const createDocument = useCreateDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey(tripId) });
        setName("");
        setUrl("");
      }
    }
  });

  const deleteDocument = useDeleteDocument({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListDocumentsQueryKey(tripId) });
      }
    }
  });

  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;

  const fileTypes = ["PDF", "Image", "Link", "Other"];

  return (
    <div className="max-w-3xl mx-auto space-y-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Important Documents</h2>
        <p className="text-muted-foreground text-sm">Keep your tickets, bookings, and copies safe.</p>
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            createDocument.mutate({ tripId, data: { name: name.trim(), fileType, url: url.trim() || undefined } });
          }
        }}
        className="grid grid-cols-1 md:grid-cols-12 gap-3 bg-background p-3 rounded-3xl border border-border shadow-sm focus-within:ring-1 focus-within:ring-ring transition-shadow"
      >
        <Select value={fileType} onValueChange={setFileType}>
          <SelectTrigger className="md:col-span-3 border-0 bg-transparent focus:ring-0 shadow-none font-medium">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fileTypes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        
        <div className="w-px h-6 bg-border self-center hidden md:block" />
        
        <Input 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Document Name (e.g. Flight Tickets)" 
          className="md:col-span-4 border-0 bg-transparent focus-visible:ring-0 shadow-none text-base"
        />
        
        <div className="w-px h-6 bg-border self-center hidden md:block" />
        
        <Input 
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Link (optional)" 
          className="md:col-span-2 border-0 bg-transparent focus-visible:ring-0 shadow-none text-base"
        />
        
        <Button type="submit" disabled={createDocument.isPending || !name.trim()} className="md:col-span-2 rounded-xl">
          Add
        </Button>
      </form>

      <div className="bg-white rounded-3xl overflow-hidden">
        {documents && documents.length > 0 ? (
          <div className="divide-y divide-border">
            {documents.map(doc => (
              <div key={doc.id} className="flex items-center justify-between p-5 hover:bg-background/50 transition-colors group">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-background border border-border rounded-xl flex items-center justify-center text-muted-foreground">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold font-serif text-lg">{doc.name}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground uppercase tracking-widest">{doc.fileType}</span>
                      {doc.url && (
                        <>
                          <span className="text-border">•</span>
                          <a href={doc.url} target="_blank" rel="noreferrer" className="text-xs text-primary hover:underline">View Link</a>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg"
                  onClick={() => deleteDocument.mutate({ tripId, id: doc.id })}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground border-y border-border">
            No documents added yet.
          </div>
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Status Tab
// -----------------------------------------------------------------------------
function StatusTab({ tripId }: { tripId: number }) {
  const { data: statusItems, isLoading } = useListStatusItems(tripId, { query: { enabled: !!tripId } });
  const queryClient = useQueryClient();
  const [name, setName] = useState("");
  const [status, setStatus] = useState("Pending");
  
  const createItem = useCreateStatusItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStatusItemsQueryKey(tripId) });
        setName("");
      }
    }
  });

  const deleteItem = useDeleteStatusItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListStatusItemsQueryKey(tripId) });
      }
    }
  });

  if (isLoading) return <Skeleton className="h-48 w-full rounded-2xl" />;

  const defaultCategories = ["Visa", "Flights", "Accommodation", "Car Rental", "Insurance"];
  const existingNames = statusItems?.map(i => i.name) || [];
  const suggestedNames = defaultCategories.filter(c => !existingNames.includes(c));

  return (
    <div className="max-w-2xl mx-auto space-y-10">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-serif font-bold text-foreground mb-2">Quick Status</h2>
        <p className="text-muted-foreground text-sm">High-level view of your big ticket items.</p>
      </div>

      <div className="flex gap-2 flex-wrap mb-6">
        {suggestedNames.map(suggestion => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setName(suggestion)}
            className="text-xs bg-background border border-border text-muted-foreground px-3 py-1.5 rounded-full hover:border-primary hover:text-primary transition-colors"
          >
            + {suggestion}
          </button>
        ))}
      </div>

      <form 
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) {
            createItem.mutate({ tripId, data: { name: name.trim(), status } });
          }
        }}
        className="flex flex-col sm:flex-row gap-3 bg-background p-2 rounded-2xl sm:rounded-full border border-border shadow-sm focus-within:ring-1 focus-within:ring-ring transition-shadow"
      >
        <Input 
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Visa, Flights" 
          className="border-0 bg-transparent focus-visible:ring-0 shadow-none text-base flex-1"
        />
        <div className="w-px h-6 bg-border self-center hidden sm:block" />
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full sm:w-[150px] border-0 bg-transparent focus:ring-0 shadow-none font-medium text-muted-foreground">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Pending">Pending</SelectItem>
            <SelectItem value="In Progress">In Progress</SelectItem>
            <SelectItem value="Done">Done</SelectItem>
            <SelectItem value="N/A">N/A</SelectItem>
          </SelectContent>
        </Select>
        <Button type="submit" disabled={createItem.isPending || !name.trim()} className="rounded-xl sm:rounded-full px-6 shrink-0">
          Add
        </Button>
      </form>

      <div className="bg-white border border-border rounded-3xl overflow-hidden divide-y divide-border">
        {statusItems && statusItems.length > 0 ? (
          statusItems.map(item => (
            <div key={item.id} className="flex items-center justify-between p-5 group hover:bg-background/50 transition-colors">
              <span className="font-bold font-serif text-lg">{item.name}</span>
              <div className="flex items-center gap-4">
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${
                  item.status === 'Done' ? 'bg-green-100 text-green-800' :
                  item.status === 'In Progress' ? 'bg-amber-100 text-amber-800' :
                  'bg-background border border-border text-muted-foreground'
                }`}>
                  {item.status}
                </span>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg shrink-0"
                  onClick={() => deleteItem.mutate({ tripId, id: item.id })}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No status items added yet.
          </div>
        )}
      </div>
    </div>
  );
}
