import { useQuery } from "@tanstack/react-query";
import { BarChart3, FileText, TrendingUp, Calendar, Download } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function Reports() {
  const [selectedPeriod, setSelectedPeriod] = useState("30");

  const { data: orders } = useQuery({
    queryKey: ["/api/orders"],
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const { data: customers } = useQuery({
    queryKey: ["/api/customers"],
  });

  const { data: inventory } = useQuery({
    queryKey: ["/api/inventory"],
  });

  const { data: movements } = useQuery({
    queryKey: ["/api/inventory/movements"],
  });

  // Calculate metrics
  const totalRevenue = orders?.reduce((sum, order) => sum + parseFloat(order.total || '0'), 0) || 0;
  const totalOrders = orders?.length || 0;
  const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Sales by product type
  const salesByType = products?.reduce((acc, product) => {
    const productOrders = orders?.filter(order => 
      order.items?.some(item => item.productId === product.id)
    ) || [];
    
    const typeRevenue = productOrders.reduce((sum, order) => 
      sum + parseFloat(order.total || '0'), 0
    );
    
    acc[product.type] = (acc[product.type] || 0) + typeRevenue;
    return acc;
  }, {} as Record<string, number>) || {};

  // Top customers by value
  const customerStats = customers?.map(customer => {
    const customerOrders = orders?.filter(order => order.customerId === customer.id) || [];
    const totalValue = customerOrders.reduce((sum, order) => sum + parseFloat(order.total || '0'), 0);
    const orderCount = customerOrders.length;
    
    return {
      ...customer,
      totalValue,
      orderCount,
    };
  }).sort((a, b) => b.totalValue - a.totalValue).slice(0, 5) || [];

  // Inventory turnover
  const lowStockProducts = inventory?.filter(item => item.quantity <= item.minStock) || [];
  const totalStockValue = inventory?.reduce((sum, item) => {
    const product = products?.find(p => p.id === item.productId);
    return sum + (item.quantity * 10); // Assuming average cost of R$10 per unit
  }, 0) || 0;

  const handleExportReport = (reportType: string) => {
    // TODO: Implement report export functionality
    console.log(`Exporting ${reportType} report`);
  };

  return (
    <div className="flex-1">
      <Header title="Relatórios" subtitle="Análises e indicadores de performance" />
      
      <div className="p-6">
        {/* Period Selection */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center space-x-4">
            <label className="text-sm font-medium">Período:</label>
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-48" data-testid="select-report-period">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7">Últimos 7 dias</SelectItem>
                <SelectItem value="30">Últimos 30 dias</SelectItem>
                <SelectItem value="90">Últimos 90 dias</SelectItem>
                <SelectItem value="365">Último ano</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button data-testid="button-export-reports">
            <Download className="mr-2 h-4 w-4" />
            Exportar Relatórios
          </Button>
        </div>

        {/* Financial Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Receita Total</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-revenue">
                    R$ {totalRevenue.toFixed(2)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="text-chart-1" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Ticket Médio</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-average-order">
                    R$ {averageOrderValue.toFixed(2)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <BarChart3 className="text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Valor do Estoque</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-stock-value">
                    R$ {totalStockValue.toFixed(2)}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <Calendar className="text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Sales by Product Type */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Vendas por Categoria</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExportReport('sales-by-category')}
                  data-testid="button-export-sales-category"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {Object.entries(salesByType).map(([type, value]) => (
                  <div key={type} className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="w-3 h-3 bg-chart-1 rounded-full mr-3"></div>
                      <span className="text-sm font-medium capitalize">{type}</span>
                    </div>
                    <span className="text-sm font-bold">R$ {value.toFixed(2)}</span>
                  </div>
                ))}
                {Object.keys(salesByType).length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma venda registrada no período
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Top Customers */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Top Clientes</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExportReport('top-customers')}
                  data-testid="button-export-top-customers"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {customerStats.map((customer, index) => (
                  <div key={customer.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                    <div className="flex items-center">
                      <span className="w-6 h-6 bg-primary/10 text-primary rounded-full text-xs flex items-center justify-center mr-3">
                        {index + 1}
                      </span>
                      <div>
                        <p className="text-sm font-medium">{customer.name}</p>
                        <p className="text-xs text-muted-foreground">{customer.orderCount} pedidos</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold">R$ {customer.totalValue.toFixed(2)}</span>
                  </div>
                ))}
                {customerStats.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum cliente com vendas no período
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Inventory Alerts */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Alertas de Estoque</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExportReport('inventory-alerts')}
                  data-testid="button-export-inventory-alerts"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {lowStockProducts.slice(0, 5).map((item) => {
                  const product = products?.find(p => p.id === item.productId);
                  return (
                    <div key={item.id} className="flex items-center justify-between p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">{product?.name}</p>
                        <p className="text-xs text-muted-foreground">
                          Estoque: {item.quantity} (Mín: {item.minStock})
                        </p>
                      </div>
                      <span className="text-xs font-bold text-destructive">
                        {((item.quantity / item.minStock) * 100).toFixed(0)}%
                      </span>
                    </div>
                  );
                })}
                {lowStockProducts.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum alerta de estoque
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="font-serif">Atividade Recente</CardTitle>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => handleExportReport('recent-activity')}
                  data-testid="button-export-recent-activity"
                >
                  <Download className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {movements?.slice(0, 5).map((movement) => {
                  const product = products?.find(p => p.id === movement.productId);
                  return (
                    <div key={movement.id} className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
                      <div>
                        <p className="text-sm font-medium">
                          {movement.type === 'entrada' ? 'Entrada' : 'Saída'} - {movement.reason}
                        </p>
                        <p className="text-xs text-muted-foreground">{product?.name}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold">
                          {movement.type === 'entrada' ? '+' : '-'}{movement.quantity}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(movement.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                      </div>
                    </div>
                  );
                })}
                {!movements?.length && (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhuma atividade recente
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Export Options */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="font-serif">Exportar Relatórios</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                variant="outline" 
                className="flex flex-col items-center p-6 h-auto"
                onClick={() => handleExportReport('financial')}
                data-testid="button-export-financial"
              >
                <FileText className="h-8 w-8 mb-2" />
                <span>Relatório Financeiro</span>
                <span className="text-xs text-muted-foreground">PDF/Excel</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="flex flex-col items-center p-6 h-auto"
                onClick={() => handleExportReport('inventory')}
                data-testid="button-export-inventory"
              >
                <BarChart3 className="h-8 w-8 mb-2" />
                <span>Relatório de Estoque</span>
                <span className="text-xs text-muted-foreground">PDF/Excel</span>
              </Button>
              
              <Button 
                variant="outline" 
                className="flex flex-col items-center p-6 h-auto"
                onClick={() => handleExportReport('sales')}
                data-testid="button-export-sales"
              >
                <TrendingUp className="h-8 w-8 mb-2" />
                <span>Relatório de Vendas</span>
                <span className="text-xs text-muted-foreground">PDF/Excel</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
