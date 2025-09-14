import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Plus, Minus, Trash2 } from "lucide-react";

const orderSchema = z.object({
  customerId: z.string().min(1, "Cliente é obrigatório"),
  channel: z.enum(['atacado', 'varejo', 'exportacao']),
  notes: z.string().optional(),
});

interface OrderItem {
  productId: string;
  product: any;
  quantity: number;
  unitPrice: number;
  total: number;
}

type OrderFormData = z.infer<typeof orderSchema>;

interface OrderFormProps {
  onSuccess?: () => void;
}

export default function OrderForm({ onSuccess }: OrderFormProps) {
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const { data: pricing } = useQuery({
    queryKey: ["/api/pricing"],
  });

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      customerId: "",
      channel: "varejo",
      notes: "",
    },
  });

  const channel = form.watch("channel");

  const createOrderMutation = useMutation({
    mutationFn: async (data: { order: any; items: any[] }) => {
      return apiRequest("POST", "/api/orders", data);
    },
    onSuccess: () => {
      toast({
        title: "Pedido criado",
        description: "Pedido criado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      form.reset();
      setOrderItems([]);
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao criar pedido",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const getProductPrice = (productId: string, selectedChannel: string) => {
    const productPricing = pricing?.find(p => p.productId === productId && p.channel === selectedChannel);
    return productPricing ? parseFloat(productPricing.price) : 0;
  };

  const addProduct = () => {
    if (!selectedProduct) {
      toast({
        title: "Produto não selecionado",
        description: "Selecione um produto para adicionar ao pedido.",
        variant: "destructive",
      });
      return;
    }

    const product = products?.find(p => p.id === selectedProduct);
    if (!product) return;

    const unitPrice = getProductPrice(selectedProduct, channel);
    if (unitPrice === 0) {
      toast({
        title: "Preço não definido",
        description: `Este produto não possui preço configurado para ${channel}.`,
        variant: "destructive",
      });
      return;
    }

    const existingItem = orderItems.find(item => item.productId === selectedProduct);
    
    if (existingItem) {
      updateQuantity(selectedProduct, existingItem.quantity + 1);
    } else {
      const newItem: OrderItem = {
        productId: selectedProduct,
        product,
        quantity: 1,
        unitPrice,
        total: unitPrice,
      };
      setOrderItems([...orderItems, newItem]);
    }

    setSelectedProduct("");
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(productId);
      return;
    }

    setOrderItems(items =>
      items.map(item =>
        item.productId === productId
          ? { ...item, quantity: newQuantity, total: item.unitPrice * newQuantity }
          : item
      )
    );
  };

  const removeItem = (productId: string) => {
    setOrderItems(items => items.filter(item => item.productId !== productId));
  };

  const onSubmit = (data: OrderFormData) => {
    if (orderItems.length === 0) {
      toast({
        title: "Nenhum item no pedido",
        description: "Adicione pelo menos um item ao pedido.",
        variant: "destructive",
      });
      return;
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const taxes = 0; // TODO: Calculate taxes based on products and customer
    const total = subtotal + taxes;

    const orderData = {
      order: {
        ...data,
        subtotal: subtotal.toString(),
        taxes: taxes.toString(),
        total: total.toString(),
      },
      items: orderItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
        total: item.total.toString(),
      })),
    };

    createOrderMutation.mutate(orderData);
  };

  const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
  const taxes = 0;
  const total = subtotal + taxes;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Order Header */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="customerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Cliente</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-order-customer">
                      <SelectValue placeholder="Selecione um cliente" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {customers?.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id}>
                        {customer.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="channel"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Canal de Venda</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-order-channel">
                      <SelectValue placeholder="Selecione o canal" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="varejo">Varejo</SelectItem>
                    <SelectItem value="atacado">Atacado</SelectItem>
                    <SelectItem value="exportacao">Exportação</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Observações</FormLabel>
              <FormControl>
                <Input 
                  placeholder="Observações do pedido (opcional)" 
                  {...field}
                  data-testid="input-order-notes"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Add Products */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Adicionar Produtos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex space-x-2">
              <Select value={selectedProduct} onValueChange={setSelectedProduct}>
                <SelectTrigger className="flex-1" data-testid="select-add-product">
                  <SelectValue placeholder="Selecione um produto para adicionar" />
                </SelectTrigger>
                <SelectContent>
                  {products?.map((product) => {
                    const price = getProductPrice(product.id, channel);
                    return (
                      <SelectItem key={product.id} value={product.id}>
                        <div className="flex justify-between items-center w-full">
                          <span>{product.name} - {product.brand}</span>
                          <span className="ml-2 text-sm text-muted-foreground">
                            {price > 0 ? `R$ ${price.toFixed(2)}` : 'S/ preço'}
                          </span>
                        </div>
                      </SelectItem>
                    );
                  })}
                </SelectContent>
              </Select>
              <Button 
                type="button" 
                onClick={addProduct}
                data-testid="button-add-product-to-order"
              >
                <Plus className="h-4 w-4 mr-2" />
                Adicionar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Order Items */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Itens do Pedido</CardTitle>
          </CardHeader>
          <CardContent>
            {orderItems.length > 0 ? (
              <div className="space-y-3">
                {orderItems.map((item) => (
                  <div key={item.productId} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{item.product.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        {item.product.brand} - {item.product.volume}
                      </p>
                      <Badge variant="secondary" className="mt-1 capitalize">
                        {item.product.type}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Preço unitário</p>
                        <p className="font-medium">R$ {item.unitPrice.toFixed(2)}</p>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          data-testid={`button-decrease-order-${item.productId}`}
                        >
                          <Minus className="h-4 w-4" />
                        </Button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          data-testid={`button-increase-order-${item.productId}`}
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total</p>
                        <p className="font-bold">R$ {item.total.toFixed(2)}</p>
                      </div>
                      
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.productId)}
                        className="text-destructive"
                        data-testid={`button-remove-order-${item.productId}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <p>Nenhum item adicionado ao pedido</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Summary */}
        {orderItems.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Resumo do Pedido</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>R$ {subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Impostos:</span>
                  <span>R$ {taxes.toFixed(2)}</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total:</span>
                    <span data-testid="text-order-total">R$ {total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => {
              form.reset();
              setOrderItems([]);
            }}
            data-testid="button-cancel-order"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={createOrderMutation.isPending || orderItems.length === 0}
            data-testid="button-submit-order"
          >
            {createOrderMutation.isPending ? "Criando..." : "Criar Pedido"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
