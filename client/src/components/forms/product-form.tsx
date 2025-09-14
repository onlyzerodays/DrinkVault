import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Scan } from "lucide-react";

const productSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  type: z.enum(['cerveja', 'vinho', 'destilado', 'refrigerante', 'agua', 'outros']),
  brand: z.string().min(1, "Marca é obrigatória"),
  volume: z.string().min(1, "Volume é obrigatório"),
  barcode: z.string().optional(),
  sku: z.string().optional(),
  expiryDate: z.string().optional(),
  batch: z.string().optional(),
  supplierId: z.string().optional(),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  onSuccess?: () => void;
}

export default function ProductForm({ onSuccess }: ProductFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: suppliers } = useQuery({
    queryKey: ["/api/suppliers"],
  });

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      type: "cerveja",
      brand: "",
      volume: "",
      barcode: "",
      sku: "",
      expiryDate: "",
      batch: "",
      supplierId: "",
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductFormData) => {
      const productData = {
        ...data,
        expiryDate: data.expiryDate ? new Date(data.expiryDate).toISOString() : null,
        supplierId: data.supplierId || null,
      };
      return apiRequest("POST", "/api/products", productData);
    },
    onSuccess: () => {
      toast({
        title: "Produto cadastrado",
        description: "Produto cadastrado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/metrics"] });
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao cadastrar produto",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProductFormData) => {
    createProductMutation.mutate(data);
  };

  const handleScanBarcode = () => {
    // TODO: Implement barcode scanning functionality
    toast({
      title: "Scanner de código de barras",
      description: "Funcionalidade será implementada em breve",
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Nome da Bebida</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Ex: Cerveja Pilsen Premium" 
                    {...field}
                    data-testid="input-product-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="type"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Tipo</FormLabel>
                <Select onValueChange={field.onChange} defaultValue={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-product-type">
                      <SelectValue placeholder="Selecione o tipo..." />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="cerveja">Cerveja</SelectItem>
                    <SelectItem value="vinho">Vinho</SelectItem>
                    <SelectItem value="destilado">Destilado</SelectItem>
                    <SelectItem value="refrigerante">Refrigerante</SelectItem>
                    <SelectItem value="agua">Água</SelectItem>
                    <SelectItem value="outros">Outros</SelectItem>
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="brand"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Marca/Fornecedor</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Ex: Ambev" 
                    {...field}
                    data-testid="input-product-brand"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="volume"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Volume</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Ex: 355ml, 1L, Caixa 24un" 
                    {...field}
                    data-testid="input-product-volume"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="barcode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Código de Barras/SKU</FormLabel>
                <div className="flex">
                  <FormControl>
                    <Input 
                      placeholder="7891234567890" 
                      {...field}
                      className="rounded-r-none"
                      data-testid="input-product-barcode"
                    />
                  </FormControl>
                  <Button 
                    type="button" 
                    variant="outline" 
                    className="rounded-l-none border-l-0"
                    onClick={handleScanBarcode}
                    data-testid="button-scan-barcode"
                  >
                    <Scan className="h-4 w-4" />
                  </Button>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="expiryDate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Validade</FormLabel>
                <FormControl>
                  <Input 
                    type="date" 
                    {...field}
                    data-testid="input-product-expiry"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="sku"
            render={({ field }) => (
              <FormItem>
                <FormLabel>SKU</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Código interno do produto" 
                    {...field}
                    data-testid="input-product-sku"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="batch"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Lote</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Número do lote" 
                    {...field}
                    data-testid="input-product-batch"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="supplierId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Fornecedor</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger data-testid="select-product-supplier">
                    <SelectValue placeholder="Selecione um fornecedor (opcional)" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {suppliers?.map((supplier) => (
                    <SelectItem key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => form.reset()}
            data-testid="button-cancel-product"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={createProductMutation.isPending}
            data-testid="button-submit-product"
          >
            {createProductMutation.isPending ? "Cadastrando..." : "Cadastrar Produto"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
