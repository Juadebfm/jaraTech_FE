import { useState, useEffect, useMemo, useCallback } from "react";
import type { ChangeEvent, FormEvent } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Badge } from "../components/ui/badge";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Switch } from "../components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import {
  Package,
  Plus,
  Search,
  Filter,
  Download,
  Upload,
  Edit,
  Trash2,
  Tag,
  DollarSign,
} from "lucide-react";
import { dataAdapter } from "../lib/storage";
import type { Item } from "../types";
import { toast } from "../hooks/use-toast";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { formatCurrency } from "../lib/utils";

type NewItemFormState = {
  code: string;
  name: string;
  description: string;
  category: string;
  unit: string;
  reorderLevel: string;
  maxStockLevel: string;
  currentCost: string;
  trackLot: boolean;
  active: boolean;
};

type NewItemTextField = Exclude<keyof NewItemFormState, "trackLot" | "active">;

const defaultNewItemForm: NewItemFormState = {
  code: "",
  name: "",
  description: "",
  category: "",
  unit: "Piece",
  reorderLevel: "0",
  maxStockLevel: "0",
  currentCost: "",
  trackLot: false,
  active: true,
};

export default function Items() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isSavingItem, setIsSavingItem] = useState(false);
  const [newItemForm, setNewItemForm] = useState<NewItemFormState>(() => ({
    ...defaultNewItemForm,
  }));
  const currentUser = useCurrentUser();
  const isStoreClerk = currentUser?.role === "StoreClerk";

  useEffect(() => {
    loadItems();
  }, []);

  const loadItems = async () => {
    try {
      const itemsData = await dataAdapter.listItems();
      setItems(itemsData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load items",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      filterCategory === "all" || item.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = useMemo(
    () => [...new Set(items.map((item) => item.category))],
    [items]
  );
  const totalInventoryValue = useMemo(
    () => items.reduce((sum, item) => sum + item.current_cost, 0),
    [items]
  );

  const resetNewItemForm = useCallback(() => {
    setNewItemForm({
      ...defaultNewItemForm,
      category: categories[0] ?? "",
    });
  }, [categories]);

  const handleAddItemOpenChange = useCallback(
    (open: boolean) => {
      setIsAddItemOpen(open);
      if (!open) {
        resetNewItemForm();
        setIsSavingItem(false);
      }
    },
    [resetNewItemForm]
  );

  const openAddItemDialog = useCallback(() => {
    resetNewItemForm();
    setIsSavingItem(false);
    setIsAddItemOpen(true);
  }, [resetNewItemForm]);

  const handleTextFieldChange =
    (field: NewItemTextField) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      const { value } = event.target;
      setNewItemForm((prev) => ({ ...prev, [field]: value }));
    };

  const handleAddItem = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const code = newItemForm.code.trim();
    const name = newItemForm.name.trim();
    const category = newItemForm.category.trim();
    const unit = newItemForm.unit.trim();
    const description = newItemForm.description.trim();

    if (!code || !name || !category || !unit) {
      toast({
        title: "Missing information",
        description: "Code, name, category, and unit are all required.",
        variant: "destructive",
      });
      return;
    }

    if (newItemForm.currentCost === "") {
      toast({
        title: "Missing cost",
        description: "Enter the current cost for this item.",
        variant: "destructive",
      });
      return;
    }

    const reorderLevel = Number(newItemForm.reorderLevel || 0);
    const maxStockLevel = Number(newItemForm.maxStockLevel || 0);
    const currentCost = Number(newItemForm.currentCost);

    if (
      Number.isNaN(reorderLevel) ||
      reorderLevel < 0 ||
      Number.isNaN(maxStockLevel) ||
      maxStockLevel < 0
    ) {
      toast({
        title: "Invalid stock levels",
        description:
          "Reorder and max stock values must be non-negative numbers.",
        variant: "destructive",
      });
      return;
    }

    if (Number.isNaN(currentCost) || currentCost < 0) {
      toast({
        title: "Invalid cost",
        description: "Current cost must be a non-negative number.",
        variant: "destructive",
      });
      return;
    }

    setIsSavingItem(true);
    try {
      const createdItem = await dataAdapter.saveItem({
        code,
        name,
        description: description || undefined,
        category,
        unit,
        reorder_level: reorderLevel,
        max_stock_level: maxStockLevel,
        current_cost: currentCost,
        track_lot: newItemForm.trackLot,
        active: newItemForm.active,
      });

      setItems((prev) => [...prev, createdItem]);
      toast({
        title: "Item added",
        description: `${createdItem.name} has been added to your catalog.`,
      });
      handleAddItemOpenChange(false);
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "Failed to add item. Please try again.",
        variant: "destructive",
      });
      setIsSavingItem(false);
    }
  };

  const exportCSV = () => {
    const csvContent = [
      [
        "Code",
        "Name",
        "Category",
        "Unit",
        "Reorder Level",
        "Max Stock",
        "Current Cost",
        "Status",
      ],
      ...filteredItems.map((item) => [
        item.code,
        item.name,
        item.category,
        item.unit,
        item.reorder_level,
        item.max_stock_level,
        item.current_cost,
        item.active ? "Active" : "Inactive",
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tej-items-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    toast({
      title: "Export Successful",
      description: `Exported ${filteredItems.length} items to CSV`,
    });
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 bg-muted rounded-lg w-64"></div>
        <div className="h-32 bg-muted rounded-lg"></div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-luxury-slideUp">
      <Dialog open={isAddItemOpen} onOpenChange={handleAddItemOpenChange}>
        <DialogContent className="max-w-2xl bg-gradient-card border-border/60 shadow-elegant">
          <DialogHeader>
            <DialogTitle>Add new item</DialogTitle>
            <DialogDescription>
              Capture the core details for the inventory item you want to add.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddItem} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="item-code">Item code</Label>
                <Input
                  id="item-code"
                  value={newItemForm.code}
                  onChange={handleTextFieldChange("code")}
                  placeholder="e.g. TOWL-001"
                  autoFocus
                  disabled={isSavingItem}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-name">Item name</Label>
                <Input
                  id="item-name"
                  value={newItemForm.name}
                  onChange={handleTextFieldChange("name")}
                  placeholder="Premium Cotton Towels"
                  disabled={isSavingItem}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="item-category">Category</Label>
                <Input
                  id="item-category"
                  value={newItemForm.category}
                  onChange={handleTextFieldChange("category")}
                  placeholder="Accessories"
                  list="item-category-options"
                  disabled={isSavingItem}
                />
                <datalist id="item-category-options">
                  {categories.map((category) => (
                    <option key={category} value={category} />
                  ))}
                </datalist>
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-unit">Unit</Label>
                <Input
                  id="item-unit"
                  value={newItemForm.unit}
                  onChange={handleTextFieldChange("unit")}
                  placeholder="Piece"
                  disabled={isSavingItem}
                />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="item-reorder-level">Reorder level</Label>
                <Input
                  id="item-reorder-level"
                  type="number"
                  min={0}
                  step={1}
                  value={newItemForm.reorderLevel}
                  onChange={handleTextFieldChange("reorderLevel")}
                  disabled={isSavingItem}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="item-max-stock">Max stock</Label>
                <Input
                  id="item-max-stock"
                  type="number"
                  min={0}
                  step={1}
                  value={newItemForm.maxStockLevel}
                  onChange={handleTextFieldChange("maxStockLevel")}
                  disabled={isSavingItem}
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-current-cost">Current cost</Label>
              <Input
                id="item-current-cost"
                type="number"
                min={0}
                step="0.01"
                value={newItemForm.currentCost}
                onChange={handleTextFieldChange("currentCost")}
                placeholder="0.00"
                disabled={isSavingItem}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="item-description">Description</Label>
              <Textarea
                id="item-description"
                value={newItemForm.description}
                onChange={handleTextFieldChange("description")}
                placeholder="Optional notes about the item (materials, usage, etc.)"
                rows={3}
                disabled={isSavingItem}
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border border-border/50 bg-background/60 p-3">
                <div className="pr-4">
                  <p className="text-sm font-medium text-foreground">
                    Track lot numbers
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Enable lot or batch tracking for this item.
                  </p>
                </div>
                <Switch
                  checked={newItemForm.trackLot}
                  onCheckedChange={(checked) =>
                    setNewItemForm((prev) => ({ ...prev, trackLot: checked }))
                  }
                  disabled={isSavingItem}
                />
              </div>
              <div className="flex items-center justify-between rounded-lg border border-border/50 bg-background/60 p-3">
                <div className="pr-4">
                  <p className="text-sm font-medium text-foreground">
                    Active item
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Toggle to hide the item from everyday workflows.
                  </p>
                </div>
                <Switch
                  checked={newItemForm.active}
                  onCheckedChange={(checked) =>
                    setNewItemForm((prev) => ({ ...prev, active: checked }))
                  }
                  disabled={isSavingItem}
                />
              </div>
            </div>
            <DialogFooter className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleAddItemOpenChange(false)}
                disabled={isSavingItem}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSavingItem}>
                {isSavingItem ? "Saving..." : "Save item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
            <Package className="h-8 w-8 text-primary" />
            Items Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage your product catalog and inventory items
          </p>
        </div>
        {!isStoreClerk && (
          <div className="w-full sm:w-auto">
            <Button
              type="button"
              onClick={openAddItemDialog}
              className="w-full sm:w-auto bg-gradient-hero hover:opacity-90 text-primary-foreground shadow-elegant transition-luxury"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Item
            </Button>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
        <Card className="shadow-elegant border-border/50 bg-gradient-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <Package className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Items</p>
                <p className="text-xl font-bold text-primary">{items.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant border-border/50 bg-gradient-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-success/10 rounded-lg">
                <Tag className="h-5 w-5 text-success" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Active Items</p>
                <p className="text-xl font-bold text-success">
                  {items.filter((i) => i.active).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant border-border/50 bg-gradient-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-accent/10 rounded-lg">
                <Filter className="h-5 w-5 text-accent-foreground" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Categories</p>
                <p className="text-xl font-bold text-accent-foreground">
                  {categories.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-elegant border-border/50 bg-gradient-card">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/10 rounded-lg">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Value</p>
                <p className="text-xl font-bold text-primary">
                  {formatCurrency(totalInventoryValue)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions */}
      <Card className="shadow-elegant border-border/50 bg-gradient-card">
        <CardHeader>
          <CardTitle className="text-lg">Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-4 lg:flex-row">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search items by name, code, or category..."
                  value={searchTerm}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    setSearchTerm(e.target.value)
                  }
                  className="pl-10 w-full"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 items-center">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="px-3 py-2 border border-border rounded-md bg-background"
              >
                <option value="all">All Categories</option>
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <Button
                variant="outline"
                className="whitespace-nowrap"
                onClick={exportCSV}
              >
                <Download className="h-4 w-4 mr-2" />
                Export CSV
              </Button>

              {!isStoreClerk && (
                <Button variant="outline" className="whitespace-nowrap">
                  <Upload className="h-4 w-4 mr-2" />
                  Import CSV
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Items Grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredItems.map((item) => (
          <Card
            key={item.id}
            className="shadow-elegant border-border/50 bg-gradient-card hover:shadow-luxury transition-luxury"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg font-semibold text-foreground">
                    {item.name}
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">{item.code}</p>
                </div>
                <Badge
                  variant={item.active ? "default" : "secondary"}
                  className="bg-primary/10 text-primary-foreground border-primary/20"
                >
                  {item.active ? "Active" : "Inactive"}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Category</p>
                  <p className="font-medium">{item.category}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Unit</p>
                  <p className="font-medium">{item.unit}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Reorder Level</p>
                  <p className="font-medium">{item.reorder_level}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Max Stock</p>
                  <p className="font-medium">{item.max_stock_level}</p>
                </div>
              </div>

              <div className="border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-muted-foreground text-sm">
                      Current Cost
                    </p>
                    <p className="text-lg font-bold text-primary">
                      {formatCurrency(item.current_cost)}
                    </p>
                  </div>
                  {!isStoreClerk && (
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-primary/10 hover:text-primary-foreground"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="hover:bg-destructive/10 hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>

              {item.description && (
                <div className="border-t border-border pt-3">
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredItems.length === 0 && (
        <Card className="shadow-elegant border-border/50 bg-gradient-card">
          <CardContent className="py-12 text-center">
            <Package className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No items found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || filterCategory !== "all"
                ? "Try adjusting your search or filter criteria"
                : "Start by adding your first inventory item"}
            </p>
            {!isStoreClerk && (
              <Button
                type="button"
                onClick={openAddItemDialog}
                className="bg-gradient-hero hover:opacity-90 text-primary-foreground"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add New Item
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
