import { useQuery } from "@tanstack/react-query";
import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function StockAlerts() {
  const { data: lowStockItems, isLoading } = useQuery({
    queryKey: ["/api/inventory/low-stock"],
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="font-serif">Alertas de Estoque</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-16 bg-muted rounded-lg"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const alerts = lowStockItems?.slice(0, 5) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif">Alertas de Estoque</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {alerts.map((item) => (
            <div 
              key={item.id} 
              className="flex items-center justify-between p-4 bg-destructive/5 border border-destructive/20 rounded-lg"
              data-testid={`alert-product-${item.productId}`}
            >
              <div>
                <p className="font-medium text-foreground">{item.product?.name}</p>
                <p className="text-sm text-muted-foreground">
                  Estoque: {item.quantity} unidades (Mínimo: {item.minStock})
                </p>
              </div>
              <div className="text-destructive">
                <AlertTriangle className="h-5 w-5" />
              </div>
            </div>
          ))}
          
          {alerts.length === 0 && (
            <div className="text-center py-8">
              <AlertTriangle className="h-12 w-12 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">Nenhum alerta de estoque</p>
            </div>
          )}

          {alerts.length > 0 && (
            <Button 
              variant="ghost" 
              className="w-full mt-4 text-primary hover:text-primary/80"
              data-testid="button-view-all-alerts"
            >
              Ver todos os alertas
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
