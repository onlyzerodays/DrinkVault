import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Warehouse, Plus, Minus, AlertTriangle, TrendingUp, TrendingDown } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface InventoryMovementForm {
  productId: string;
  quantity: number;
  reason: string;
}

export default function Inventory() {
  const [showMovementDialog, setShowMovementDialog] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [movementType, setMovementType] = useState<'entrada' | 'saida'>('entrada');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: inventory, isLoading } = useQuery({
    queryKey: ["/api/inventory"],
  });

  const { data: movements } = useQuery({
    queryKey: ["/api/inventory/movements"],
  });

  const { data: lowStock } = useQuery({
    queryKey: ["/api/inventory/low-stock"],
  });

  const form = useForm<InventoryMovementForm>({
    defaultValues: {
      productId: "",
      quantity: 0,
      reason: "",
    },
  });

  const movementMutation = useMutation({
    mutationFn: async (data: { productId: string; quantity: number; reason: string }) => {
      return apiRequest("POST", "/api/inventory/movement", data);
    },
    onSuccess: () => {
      toast({
        title: "Movimentação registrada",
        description: "Estoque atualizado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory/movements"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      setShowMovementDialog(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao registrar movimentação",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleMovement = (product: any, type: 'entrada' | 'saida') => {
    setSelectedProduct(product);
    setMovementType(type);
    form.setValue('productId', product.productId);
    setShowMovementDialog(true);
  };

  const onSubmit = (data: InventoryMovementForm) => {
    const quantity = movementType === 'entrada' ? data.quantity : -data.quantity;
    movementMutation.mutate({
      productId: data.productId,
      quantity,
      reason: data.reason,
    });
  };

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Estoque" subtitle="Controle de inventário em tempo real" />
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-8 bg-muted rounded w-1/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalItems = inventory?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  const lowStockCount = lowStock?.length || 0;

  return (
    <div className="flex-1">
      <Header title="Estoque" subtitle="Controle de inventário em tempo real" />
      
      <div className="p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Total de Itens</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-items">
                    {totalItems.toLocaleString()}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <Warehouse className="text-chart-1" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Produtos</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-products">
                    {inventory?.length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <Warehouse className="text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Alertas Estoque</p>
                  <p className="text-2xl font-bold text-destructive" data-testid="text-low-stock-count">
                    {lowStockCount}
                  </p>
                </div>
                <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Movimentações Hoje</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-today-movements">
                    {movements?.filter(m => 
                      new Date(m.createdAt).toDateString() === new Date().toDateString()
                    ).length || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Inventory Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {inventory?.map((item) => (
            <Card key={item.id} data-testid={`card-inventory-${item.productId}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-serif">{item.product?.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{item.product?.brand}</p>
                  </div>
                  <Badge 
                    variant={item.quantity <= item.minStock ? "destructive" : "secondary"}
                    className="capitalize"
                  >
                    {item.product?.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <p className="text-3xl font-bold text-foreground" data-testid={`text-quantity-${item.productId}`}>
                      {item.quantity}
                    </p>
                    <p className="text-sm text-muted-foreground">unidades em estoque</p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-muted-foreground">Mínimo:</span>
                      <span className="ml-1 font-medium">{item.minStock}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Máximo:</span>
                      <span className="ml-1 font-medium">{item.maxStock}</span>
                    </div>
                  </div>

                  {item.quantity <= item.minStock && (
                    <div className="p-2 bg-destructive/10 border border-destructive/20 rounded-lg">
                      <p className="text-xs text-destructive flex items-center">
                        <AlertTriangle className="h-3 w-3 mr-1" />
                        Estoque baixo
                      </p>
                    </div>
                  )}

                  <div className="flex space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleMovement(item, 'entrada')}
                      data-testid={`button-add-stock-${item.productId}`}
                    >
                      <Plus className="h-4 w-4 mr-1" />
                      Entrada
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => handleMovement(item, 'saida')}
                      data-testid={`button-remove-stock-${item.productId}`}
                    >
                      <Minus className="h-4 w-4 mr-1" />
                      Saída
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {inventory?.length === 0 && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Warehouse className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Nenhum produto no estoque</h3>
              <p className="text-muted-foreground text-center">
                Cadastre produtos para começar a controlar o inventário.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Recent Movements */}
        <Card>
          <CardHeader>
            <CardTitle className="font-serif">Movimentações Recentes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {movements?.slice(0, 10).map((movement) => (
                <div key={movement.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                  <div className="flex items-center">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                      movement.type === 'entrada' 
                        ? 'bg-chart-2/10 text-chart-2' 
                        : 'bg-destructive/10 text-destructive'
                    }`}>
                      {movement.type === 'entrada' ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {movement.type === 'entrada' ? 'Entrada' : 'Saída'} - {movement.reason}
                      </p>
                      <p className="text-xs text-muted-foreground">{movement.product?.name}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-foreground">
                      {movement.type === 'entrada' ? '+' : '-'}{movement.quantity} un
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(movement.createdAt).toLocaleString('pt-BR')}
                    </p>
                  </div>
                </div>
              ))}
              {!movements?.length && (
                <p className="text-center text-muted-foreground py-8">
                  Nenhuma movimentação registrada
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showMovementDialog} onOpenChange={setShowMovementDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {movementType === 'entrada' ? 'Entrada de Estoque' : 'Saída de Estoque'}
            </DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground mb-2">Produto:</p>
                <p className="font-medium">{selectedProduct?.product?.name}</p>
                <p className="text-sm text-muted-foreground">
                  Estoque atual: {selectedProduct?.quantity} unidades
                </p>
              </div>

              <FormField
                control={form.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantidade</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        placeholder="Digite a quantidade"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-movement-quantity"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Motivo</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={movementType === 'entrada' ? 'Ex: Compra, Produção' : 'Ex: Venda, Avaria'}
                        {...field}
                        data-testid="input-movement-reason"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              <div className="flex justify-end space-x-3 pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowMovementDialog(false)}
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  disabled={movementMutation.isPending}
                  data-testid="button-confirm-movement"
                >
                  {movementMutation.isPending ? "Processando..." : "Confirmar"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
