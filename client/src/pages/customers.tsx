import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Users, Search, Plus, Building, User } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import CustomerForm from "@/components/forms/customer-form";

export default function Customers() {
  const [showCustomerForm, setShowCustomerForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: customers, isLoading } = useQuery({
    queryKey: ["/api/customers"],
  });

  const filteredCustomers = customers?.filter(customer =>
    customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (customer.document && customer.document.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (customer.email && customer.email.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Clientes" subtitle="Gerenciar cadastro de clientes" />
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

  const totalCustomers = customers?.length || 0;
  const pjCustomers = customers?.filter(c => c.type === 'pj').length || 0;
  const pfCustomers = customers?.filter(c => c.type === 'pf').length || 0;

  return (
    <div className="flex-1">
      <Header title="Clientes" subtitle="Gerenciar cadastro de clientes" />
      
      <div className="p-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Total de Clientes</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-customers">
                    {totalCustomers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-1/10 rounded-lg flex items-center justify-center">
                  <Users className="text-chart-1" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Pessoa Jurídica</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-pj-customers">
                    {pjCustomers}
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
                  <p className="text-muted-foreground text-sm font-medium">Pessoa Física</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-pf-customers">
                    {pfCustomers}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center">
                  <User className="text-chart-3" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-muted-foreground text-sm font-medium">Limite Total</p>
                  <p className="text-2xl font-bold text-foreground" data-testid="text-total-credit">
                    R$ {customers?.reduce((sum, c) => sum + parseFloat(c.creditLimit || '0'), 0).toFixed(2) || '0,00'}
                  </p>
                </div>
                <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center">
                  <Users className="text-chart-4" />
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
              placeholder="Buscar clientes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-customers"
            />
          </div>
          <Button onClick={() => setShowCustomerForm(true)} data-testid="button-add-customer">
            <Plus className="mr-2 h-4 w-4" />
            Novo Cliente
          </Button>
        </div>

        {/* Customers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCustomers.map((customer) => (
            <Card key={customer.id} data-testid={`card-customer-${customer.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-serif">{customer.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{customer.document}</p>
                  </div>
                  <Badge variant={customer.type === 'pj' ? 'default' : 'secondary'}>
                    {customer.type === 'pj' ? 'Pessoa Jurídica' : 'Pessoa Física'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {customer.email && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="font-medium truncate ml-2">{customer.email}</span>
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Telefone:</span>
                      <span className="font-medium">{customer.phone}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Limite de Crédito:</span>
                    <span className="font-medium">R$ {parseFloat(customer.creditLimit || '0').toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Prazo:</span>
                    <span className="font-medium">{customer.paymentTerms} dias</span>
                  </div>
                  {customer.address && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Endereço:</span>
                      <p className="text-xs mt-1">
                        {customer.address.street}, {customer.address.number} - {customer.address.city}/{customer.address.state}
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="flex space-x-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1" data-testid={`button-edit-customer-${customer.id}`}>
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1" data-testid={`button-view-orders-${customer.id}`}>
                    Pedidos
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredCustomers.length === 0 && !isLoading && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm ? "Nenhum cliente encontrado" : "Nenhum cliente cadastrado"}
              </h3>
              <p className="text-muted-foreground mb-4 text-center">
                {searchTerm 
                  ? "Tente ajustar os termos de busca para encontrar clientes." 
                  : "Comece cadastrando o primeiro cliente."
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setShowCustomerForm(true)} data-testid="button-add-first-customer">
                  <Plus className="mr-2 h-4 w-4" />
                  Cadastrar Primeiro Cliente
                </Button>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      <Dialog open={showCustomerForm} onOpenChange={setShowCustomerForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Novo Cliente</DialogTitle>
          </DialogHeader>
          <CustomerForm onSuccess={() => setShowCustomerForm(false)} />
        </DialogContent>
      </Dialog>
    </div>
  );
}
