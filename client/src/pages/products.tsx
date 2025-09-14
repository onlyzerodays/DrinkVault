import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Package, Search, Plus } from "lucide-react";
import Header from "@/components/layout/header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import ProductForm from "@/components/forms/product-form";

export default function Products() {
  const [showProductForm, setShowProductForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: products, isLoading } = useQuery({
    queryKey: ["/api/products"],
  });

  const filteredProducts = products?.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.type.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  if (isLoading) {
    return (
      <div className="flex-1">
        <Header title="Produtos" subtitle="Gerenciar catálogo de bebidas" />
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

  return (
    <div className="flex-1">
      <Header title="Produtos" subtitle="Gerenciar catálogo de bebidas" />
      
      <div className="p-6">
        {/* Header Actions */}
        <div className="flex justify-between items-center mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Buscar produtos..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-products"
            />
          </div>
          <Button onClick={() => setShowProductForm(true)} data-testid="button-add-product">
            <Plus className="mr-2 h-4 w-4" />
            Novo Produto
          </Button>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product) => (
            <Card key={product.id} data-testid={`card-product-${product.id}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg font-serif">{product.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">{product.brand}</p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {product.type}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Volume:</span>
                    <span className="font-medium">{product.volume}</span>
                  </div>
                  {product.barcode && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Código:</span>
                      <span className="font-mono text-xs">{product.barcode}</span>
                    </div>
                  )}
                  {product.sku && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">SKU:</span>
                      <span className="font-mono text-xs">{product.sku}</span>
                    </div>
                  )}
                  {product.expiryDate && (
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Validade:</span>
                      <span className="text-xs">
                        {new Date(product.expiryDate).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Cadastrado:</span>
                    <span className="text-xs">
                      {new Date(product.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>
                
                <div className="flex space-x-2 mt-4">
                  <Button variant="outline" size="sm" className="flex-1">
                    Editar
                  </Button>
                  <Button variant="outline" size="sm" className="flex-1">
                    Estoque
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && !isLoading && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Package className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">
                {searchTerm ? "Nenhum produto encontrado" : "Nenhum produto cadastrado"}
              </h3>
              <p className="text-muted-foreground mb-4 text-center">
                {searchTerm 
                  ? "Tente ajustar os termos de busca para encontrar produtos." 
                  : "Comece cadastrando o primeiro produto do seu inventário."
                }
              </p>
              {!searchTerm && (
                <Button onClick={() => setShowProductForm(true)} data-testid="button-add-first-product">
                  <Plus className="mr-2 h-4 w-4" />
                  Cadastrar Primeiro Produto
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {/* Statistics */}
        {products && products.length > 0 && (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">{products.length}</p>
                  <p className="text-sm text-muted-foreground">Total de Produtos</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {[...new Set(products.map(p => p.type))].length}
                  </p>
                  <p className="text-sm text-muted-foreground">Categorias</p>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-foreground">
                    {[...new Set(products.map(p => p.brand))].length}
                  </p>
                  <p className="text-sm text-muted-foreground">Marcas</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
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
