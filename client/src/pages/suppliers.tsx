import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Truck, Search, Plus, Building } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import SupplierForm from "@/components/forms/supplier-form";

export default function Suppliers() {
  const [showSupplierForm, setShowSupplierForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: suppliers, isLoading } = useQuery({
    queryKey: ["/api/suppliers"],
  });

  const { data: products } = useQuery({
    queryKey: ["/api/products"],
  });

  const filteredSuppliers = suppliers?.filter(supplier =>
    supplier.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (supplier.document && supplier.document.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (supplier.email && supplier.email.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Fornecedores" subtitle="Gerenciar cadastro de fornecedores" />
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i}>
                <CardContent className="p-6">
                  <div className="animate-pulse">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-2/3"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const totalSuppliers = suppliers?.length || 0;
  const averagePaymentTerms = suppliers?.length 
    ? Math.round(suppliers.reduce((sum, s) => sum + s.paymentTerms, 0) / suppliers.length)
    : 0;
  const totalProducts = products?.length || 0;

  return (
    <div className="flex-1">
      <Header title="Fornecedores" subtitle="Gerenciar cadastro de fornecedores" />
      
      <div className="p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Total de Fornecedores</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-suppliers">
                    {totalSuppliers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <Truck className="text-chart-1" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Produtos Fornecidos</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-products">
                    {totalProducts}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center">
                  <Building className="text-chart-2" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Prazo Médio</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-average-terms">
                    {averagePaymentTerms} dias
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <Truck className="text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Fornecedores Ativos</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-active-suppliers">
                    {totalSuppliers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                  <Building className="text-chart-4" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar fornecedores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-suppliers"
            />
          </div>
          <Button onClick={() => setShowSupplierForm(true)} data-testid="button-add-supplier">
            <Plus className="mr-2 h-4 w-4" />
            Novo Fornecedor
          </Button>
        </div>

        {/* Suppliers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredSuppliers.map((supplier) => {
            const supplierProducts = products?.filter(p => p.supplierId === supplier.id) || [];
            
            return (
              <Card key={supplier.id} data-testid={`card-supplier-${supplier.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg font-serif">{supplier.name}</CardTitle>
                      <p className="text-sm text-muted-foreground">{supplier.document}</p>
                    </div>
                    <Badge variant="default">
                      {supplierProducts.length} produtos
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {supplier.email && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Email:</span>
                        <span className="font-medium truncate ml-2">{supplier.email}</span>
                      </div>
                    )}
                    {supplier.phone && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Telefone:</span>
                        <span className="font-medium">{supplier.phone}</span>
                      </div>
                    )}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Prazo de Pagamento:</span>
                      <span className="font-medium">{supplier.paymentTerms} dias</span>
                    </div>
                    {supplier.fiscalData?.inscricaoEstadual && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">I.E.:</span>
                        <span className="font-medium">{supplier.fiscalData.inscricaoEstadual}</span>
                      </div>
                    )}
                    {supplier.address && (
                      <div className="text-sm">
                        <span className="text-muted-foreground">Endereço:</span>
                        <p className="text-xs mt-1">
                          {supplier.address.street}, {supplier.address.number} - {supplier.address.city}/{supplier.address.state}
                        </p>
                      </div>
                    )}
                    <div className="text-sm">
                      <span className="text-muted-foreground">Cadastrado em:</span>
                      <span className="ml-1 text-xs">
                        {new Date(supplier.createdAt).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2 mt-4">
                    <Button variant="outline" size="sm" className="flex-1" data-testid={`button-edit-supplier-${supplier.id}`}>
                      Editar
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1" data-testid={`button-view-products-${supplier.id}`}>
                      Produtos
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {filteredSuppliers.length === 0 && !isLoading && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Truck className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm ? "Nenhum fornecedor encontrado" : "Nenhum fornecedor cadastrado"}
              </h3>
              <p className="text-muted-foreground mb-4 text-center">
                {searchTerm 
                  ? "Tente ajustar os termos de busca para encontrar fornecedores." 
                  : "Comece cadastrando o primeiro fornecedor."
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setShowSupplierForm(true)} data-testid="button-add-first-supplier">
                  <Plus className="mr-2 h-4 w-4" />
                  Cadastrar Primeiro Fornecedor
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showSupplierForm} onOpenChange={setShowSupplierForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Fornecedor</DialogTitle>
          </DialogHeader>
          <SupplierForm onSuccess={() => setShowSupplierForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
