import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CreditCard, Scan, Plus, Minus, Trash2, ShoppingCart } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface CartItem {
  productId: string;
  product: any;
  quantity: number;
  unitPrice: number;
  total: number;
}

export default function POS() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const { data: pricing } = useQuery({
    queryKey: ["/api/pricing"],
  });

  const createOrderMutation = useMutation({
    mutationFn: async (orderData: any) => {
      return apiRequest("POST", "/api/orders", orderData);
    },
    onSuccess: () => {
      toast({
        title: "Venda realizada",
        description: "Pedido criado com sucesso!",
      });
      setCartItems([]);
      setSelectedCustomer("");
      setSearchTerm("");
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inventory"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao processar venda",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredProducts = products?.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.barcode?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const getProductPrice = (productId: string) => {
    const productPricing = pricing?.find(p => p.productId === productId && p.channel === 'varejo');
    return productPricing ? parseFloat(productPricing.price) : 0;
  };

  const addToCart = (product: any) => {
    const unitPrice = getProductPrice(product.id);
    if (unitPrice === 0) {
      toast({
        title: "Preço não definido",
        description: "Este produto não possui preço configurado para varejo.",
        variant: "destructive",
      });
      return;
    }

    const existingItem = cartItems.find(item => item.productId === product.id);
    
    if (existingItem) {
      updateQuantity(product.id, existingItem.quantity + 1);
    } else {
      const newItem: CartItem = {
        productId: product.id,
        product,
        quantity: 1,
        unitPrice,
        total: unitPrice,
      };
      setCartItems([...cartItems, newItem]);
    }
  };

  const updateQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }

    setCartItems(items =>
      items.map(item =>
        item.productId === productId
          ? { ...item, quantity: newQuantity, total: item.unitPrice * newQuantity }
          : item
      )
    );
  };

  const removeFromCart = (productId: string) => {
    setCartItems(items => items.filter(item => item.productId !== productId));
  };

  const handleScanProduct = () => {
    // TODO: Implement barcode scanning
    toast({
      title: "Scanner de código de barras",
      description: "Funcionalidade será implementada em breve",
    });
  };

  const handleProcessPayment = () => {
    if (cartItems.length === 0) {
      toast({
        title: "Carrinho vazio",
        description: "Adicione produtos ao carrinho antes de finalizar a venda.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedCustomer) {
      toast({
        title: "Cliente não selecionado",
        description: "Selecione um cliente para continuar.",
        variant: "destructive",
      });
      return;
    }

    const subtotal = cartItems.reduce((sum, item) => sum + item.total, 0);
    const taxes = 0; // TODO: Calculate taxes
    const total = subtotal + taxes;

    const orderData = {
      order: {
        customerId: selectedCustomer,
        channel: 'varejo',
        subtotal: subtotal.toString(),
        taxes: taxes.toString(),
        total: total.toString(),
        notes: 'Venda via PDV',
      },
      items: cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice.toString(),
        total: item.total.toString(),
      })),
    };

    createOrderMutation.mutate(orderData);
  };

  const cartTotal = cartItems.reduce((sum, item) => sum + item.total, 0);
  const cartItemCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="flex-1">
      <Header title="PDV - Ponto de Venda" subtitle="Sistema de vendas rápidas" />
      
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Products Section */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Produtos</CardTitle>
                <div className="flex space-x-2">
                  <div className="relative flex-1">
                    <Input
                      placeholder="Buscar produtos ou código de barras..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="input-search-pos-products"
                    />
                  </div>
                  <Button 
                    variant="outline"
                    onClick={handleScanProduct}
                    data-testid="button-scan-pos"
                  >
                    <Scan className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {filteredProducts.map((product) => {
                    const price = getProductPrice(product.id);
                    return (
                      <Card 
                        key={product.id} 
                        className="cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => addToCart(product)}
                        data-testid={`card-pos-product-${product.id}`}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h4 className="font-medium text-sm">{product.name}</h4>
                              <p className="text-xs text-muted-foreground">{product.brand}</p>
                              <p className="text-xs text-muted-foreground">{product.volume}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-bold">
                                {price > 0 ? `R$ ${price.toFixed(2)}` : 'S/ preço'}
                              </p>
                              <Badge variant="secondary" className="text-xs capitalize">
                                {product.type}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {filteredProducts.length === 0 && (
                    <div className="col-span-2 text-center py-8 text-muted-foreground">
                      {searchTerm ? "Nenhum produto encontrado" : "Nenhum produto disponível"}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Cart Section */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="font-serif flex items-center">
                  <ShoppingCart className="mr-2 h-5 w-5" />
                  Carrinho ({cartItemCount})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Customer Selection */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-foreground mb-2">Cliente</label>
                  <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                    <SelectTrigger data-testid="select-pos-customer">
                      <SelectValue placeholder="Selecionar cliente" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers?.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Cart Items */}
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {cartItems.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground">R$ {item.unitPrice.toFixed(2)}</p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          data-testid={`button-decrease-${item.productId}`}
                        >
                          <Minus className="h-3 w-3" />
                        </Button>
                        <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          data-testid={`button-increase-${item.productId}`}
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-destructive"
                          onClick={() => removeFromCart(item.productId)}
                          data-testid={`button-remove-${item.productId}`}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                  
                  {cartItems.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <ShoppingCart className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p className="text-sm">Carrinho vazio</p>
                    </div>
                  )}
                </div>

                {/* Total */}
                <div className="border-t border-border pt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-lg font-semibold">Total:</span>
                    <span className="text-xl font-bold" data-testid="text-cart-total">
                      R$ {cartTotal.toFixed(2)}
                    </span>
                  </div>

                  <Button 
                    className="w-full"
                    disabled={cartItems.length === 0 || !selectedCustomer || createOrderMutation.isPending}
                    onClick={handleProcessPayment}
                    data-testid="button-process-payment"
                  >
                    <CreditCard className="mr-2 h-4 w-4" />
                    {createOrderMutation.isPending ? "Processando..." : "Finalizar Venda"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
