import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const supplierSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  document: z.string().min(1, "CNPJ é obrigatório"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  paymentTerms: z.number().min(1, "Prazo deve ser pelo menos 1 dia").default(30),
  // Address fields
  street: z.string().optional(),
  number: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  // Fiscal data fields
  inscricaoEstadual: z.string().optional(),
});

type SupplierFormData = z.infer<typeof supplierSchema>;

interface SupplierFormProps {
  onSuccess?: () => void;
}

export default function SupplierForm({ onSuccess }: SupplierFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<SupplierFormData>({
    resolver: zodResolver(supplierSchema),
    defaultValues: {
      name: "",
      document: "",
      email: "",
      phone: "",
      paymentTerms: 30,
      street: "",
      number: "",
      city: "",
      state: "",
      zipCode: "",
      inscricaoEstadual: "",
    },
  });

  const createSupplierMutation = useMutation({
    mutationFn: async (data: SupplierFormData) => {
      const supplierData = {
        name: data.name,
        document: data.document,
        email: data.email || null,
        phone: data.phone || null,
        paymentTerms: data.paymentTerms,
        address: data.street ? {
          street: data.street,
          number: data.number || "",
          city: data.city || "",
          state: data.state || "",
          zipCode: data.zipCode || "",
        } : null,
        fiscalData: {
          cnpj: data.document,
          inscricaoEstadual: data.inscricaoEstadual || undefined,
        },
      };
      return apiRequest("POST", "/api/suppliers", supplierData);
    },
    onSuccess: () => {
      toast({
        title: "Fornecedor cadastrado",
        description: "Fornecedor cadastrado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/suppliers"] });
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao cadastrar fornecedor",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: SupplierFormData) => {
    createSupplierMutation.mutate(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Razão Social</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Nome da empresa fornecedora" 
                    {...field}
                    data-testid="input-supplier-name"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="document"
            render={({ field }) => (
              <FormItem>
                <FormLabel>CNPJ</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="00.000.000/0000-00" 
                    {...field}
                    data-testid="input-supplier-cnpj"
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
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input 
                    type="email"
                    placeholder="contato@fornecedor.com" 
                    {...field}
                    data-testid="input-supplier-email"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="(11) 3000-0000" 
                    {...field}
                    data-testid="input-supplier-phone"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
          control={form.control}
          name="paymentTerms"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Prazo de Pagamento (dias)</FormLabel>
              <FormControl>
                <Input 
                  type="number"
                  min="1"
                  placeholder="30" 
                  {...field}
                  onChange={(e) => field.onChange(parseInt(e.target.value) || 30)}
                  data-testid="input-supplier-payment-terms"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Address Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Endereço</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="street"
              render={({ field }) => (
                <FormItem className="md:col-span-2">
                  <FormLabel>Logradouro</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Rua, Avenida, etc." 
                      {...field}
                      data-testid="input-supplier-street"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="number"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Número</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="123" 
                      {...field}
                      data-testid="input-supplier-number"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Cidade</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="São Paulo" 
                      {...field}
                      data-testid="input-supplier-city"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="state"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Estado</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="SP" 
                      {...field}
                      data-testid="input-supplier-state"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="zipCode"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>CEP</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="01234-567" 
                      {...field}
                      data-testid="input-supplier-zip"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Fiscal Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Dados Fiscais</h3>
          
          <FormField
            control={form.control}
            name="inscricaoEstadual"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Inscrição Estadual</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="000.000.000.000" 
                    {...field}
                    data-testid="input-supplier-ie"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => form.reset()}
            data-testid="button-cancel-supplier"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={createSupplierMutation.isPending}
            data-testid="button-submit-supplier"
          >
            {createSupplierMutation.isPending ? "Cadastrando..." : "Cadastrar Fornecedor"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
