import { useQuery } from "@tanstack/react-query";
import { Package, DollarSign, Clock, AlertTriangle } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import StockAlerts from "@/components/alerts/stock-alerts";
import ProductForm from "@/components/forms/product-form";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function Dashboard() {
  const [showProductForm, setShowProductForm] = useState(false);

  const { data: metrics, isLoading } = useQuery({
    queryKey: ["/api/dashboard/metrics"],
  });

  const { data: orders } = useQuery({
    queryKey: ["/api/orders"],
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const { data: suppliers } = useQuery({
    queryKey: ["/api/suppliers"],
  });

  const { data: movements } = useQuery({
    queryKey: ["/api/inventory/movements"],
  });

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Dashboard" subtitle="Visão geral do sistema de gestão" />
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-8 bg-muted rounded w-3/4"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const recentOrders = orders?.slice(0, 5) || [];
  const recentCustomers = customers?.slice(0, 2) || [];
  const recentSuppliers = suppliers?.slice(0, 2) || [];
  const recentMovements = movements?.slice(0, 3) || [];

  return (
    <div className="flex-1">
      <Header title="Dashboard" subtitle="Visão geral do sistema de gestão" />
      
      <div className="p-6 overflow-auto h-full">
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Total em Estoque</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-inventory">
                    {metrics?.totalInventory?.toLocaleString() || "0"}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <Package className="text-chart-1" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Vendas Hoje</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-today-sales">
                    R$ {metrics?.todaySales?.toFixed(2) || "0,00"}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <DollarSign className="text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Pedidos Pendentes</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-pending-orders">
                    {metrics?.pendingOrders || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <Clock className="text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Alertas de Estoque</p>
                  <p className="text-2xl font-bold text-destructive" data-testid="text-stock-alerts">
                    {metrics?.lowStockAlerts || 0}
                  </p>
                </div>
                <div className="w-12 h-12 bg-destructive/10 rounded-lg flex items-center justify-center">
                  <AlertTriangle className="text-destructive" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Dashboard Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Product Registration Module */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-serif">Cadastro de Produtos</CardTitle>
                  <Button 
                    onClick={() => setShowProductForm(true)}
                    data-testid="button-new-product"
                  >
                    <Package className="mr-2 h-4 w-4" />
                    Novo Produto
                  </Button>
                </div>
              </CardHeader>
            </Card>
          </div>

          {/* Stock Alerts */}
          <StockAlerts />
        </div>

        {/* Customer and Supplier Management */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          {/* Customers */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Clientes</CardTitle>
                <Button size="sm" data-testid="button-new-customer">
                  <Package className="mr-2 h-4 w-4" />
                  Novo Cliente
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentCustomers.map((customer) => (
                  <div key={customer.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{customer.name}</p>
                      <p className="text-sm text-muted-foreground">{customer.type === 'pj' ? 'CNPJ' : 'CPF'}: {customer.document}</p>
                      <p className="text-sm text-muted-foreground">
                        Limite: R$ {customer.creditLimit ? parseFloat(customer.creditLimit).toFixed(2) : '0,00'}
                      </p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="icon" data-testid={`button-edit-customer-${customer.id}`}>
                        <Package className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {recentCustomers.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Nenhum cliente cadastrado</p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Suppliers */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Fornecedores</CardTitle>
                <Button size="sm" data-testid="button-new-supplier">
                  <Package className="mr-2 h-4 w-4" />
                  Novo Fornecedor
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentSuppliers.map((supplier) => (
                  <div key={supplier.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div>
                      <p className="font-medium text-foreground">{supplier.name}</p>
                      <p className="text-sm text-muted-foreground">CNPJ: {supplier.document}</p>
                      <p className="text-sm text-muted-foreground">Prazo: {supplier.paymentTerms} dias</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="ghost" size="icon" data-testid={`button-edit-supplier-${supplier.id}`}>
                        <Package className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {recentSuppliers.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Nenhum fornecedor cadastrado</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Orders */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Pedidos Recentes</CardTitle>
                <Button size="sm" data-testid="button-new-order">
                  <Package className="mr-2 h-4 w-4" />
                  Novo Pedido
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Pedido
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Cliente
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Valor
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                        Status
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {recentOrders.map((order) => (
                      <tr key={order.id} data-testid={`row-order-${order.id}`}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                          {order.orderNumber}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                          {order.customer?.name || 'Cliente não encontrado'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-foreground">
                          R$ {parseFloat(order.total || '0').toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge 
                            variant={order.status === 'entregue' ? 'default' : order.status === 'pendente' ? 'secondary' : 'outline'}
                            data-testid={`status-order-${order.id}`}
                          >
                            {order.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                    {recentOrders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-6 py-8 text-center text-muted-foreground">
                          Nenhum pedido encontrado
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Inventory Movements */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="font-serif">Movimentação de Estoque</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentMovements.map((movement) => (
                  <div key={movement.id} className="flex items-center justify-between p-4 bg-muted/30 rounded-lg">
                    <div className="flex items-center">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                        movement.type === 'entrada' 
                          ? 'bg-chart-2/10 text-chart-2' 
                          : 'bg-destructive/10 text-destructive'
                      }`}>
                        <Package className="h-4 w-4" />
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
                {recentMovements.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">Nenhuma movimentação recente</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Novo Produto</DialogTitle>
          </DialogHeader>
          <ProductForm onSuccess={() => setShowProductForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
