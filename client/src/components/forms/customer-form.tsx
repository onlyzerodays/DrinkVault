import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Textarea } from "@/components/ui/textarea";

const customerSchema = z.object({
  name: z.string().min(1, "Nome é obrigatório"),
  type: z.enum(['pf', 'pj']),
  document: z.string().min(1, "Documento é obrigatório"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  creditLimit: z.string().optional(),
  paymentTerms: z.number().min(1, "Prazo deve ser pelo menos 1 dia").default(30),
  // Address fields
  street: z.string().optional(),
  number: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zipCode: z.string().optional(),
  country: z.string().optional(),
  // Fiscal data fields
  cnpj: z.string().optional(),
  inscricaoEstadual: z.string().optional(),
  inscricaoMunicipal: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  onSuccess?: () => void;
}

export default function CustomerForm({ onSuccess }: CustomerFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      type: "pf",
      document: "",
      email: "",
      phone: "",
      creditLimit: "0",
      paymentTerms: 30,
      street: "",
      number: "",
      city: "",
      state: "",
      zipCode: "",
      country: "Brasil",
      cnpj: "",
      inscricaoEstadual: "",
      inscricaoMunicipal: "",
    },
  });

  const customerType = form.watch("type");

  const createCustomerMutation = useMutation({
    mutationFn: async (data: CustomerFormData) => {
      const customerData = {
        name: data.name,
        type: data.type,
        document: data.document,
        email: data.email || null,
        phone: data.phone || null,
        creditLimit: data.creditLimit || "0",
        paymentTerms: data.paymentTerms,
        address: data.street ? {
          street: data.street,
          number: data.number || "",
          city: data.city || "",
          state: data.state || "",
          zipCode: data.zipCode || "",
          country: data.country || "Brasil",
        } : null,
        fiscalData: customerType === 'pj' && (data.cnpj || data.inscricaoEstadual || data.inscricaoMunicipal) ? {
          cnpj: data.cnpj || undefined,
          inscricaoEstadual: data.inscricaoEstadual || undefined,
          inscricaoMunicipal: data.inscricaoMunicipal || undefined,
        } : null,
      };
      return apiRequest("POST", "/api/customers", customerData);
    },
    onSuccess: () => {
      toast({
        title: "Cliente cadastrado",
        description: "Cliente cadastrado com sucesso!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/customers"] });
      form.reset();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({
        title: "Erro ao cadastrar cliente",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CustomerFormData) => {
    createCustomerMutation.mutate(data);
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
                <FormLabel>Nome/Razão Social</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="Nome do cliente ou empresa" 
                    {...field}
                    data-testid="input-customer-name"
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
                    <SelectTrigger data-testid="select-customer-type">
                      <SelectValue placeholder="Selecione o tipo" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem value="pf">Pessoa Física</SelectItem>
                    <SelectItem value="pj">Pessoa Jurídica</SelectItem>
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
            name="document"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{customerType === 'pj' ? 'CNPJ' : 'CPF'}</FormLabel>
                <FormControl>
                  <Input 
                    placeholder={customerType === 'pj' ? "00.000.000/0000-00" : "000.000.000-00"} 
                    {...field}
                    data-testid="input-customer-document"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input 
                    type="email"
                    placeholder="email@exemplo.com" 
                    {...field}
                    data-testid="input-customer-email"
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
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Telefone</FormLabel>
                <FormControl>
                  <Input 
                    placeholder="(11) 99999-9999" 
                    {...field}
                    data-testid="input-customer-phone"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="creditLimit"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Limite de Crédito (R$)</FormLabel>
                <FormControl>
                  <Input 
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0.00" 
                    {...field}
                    data-testid="input-customer-credit-limit"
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
                  data-testid="input-customer-payment-terms"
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
                      data-testid="input-customer-street"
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
                      data-testid="input-customer-number"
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
                      data-testid="input-customer-city"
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
                      data-testid="input-customer-state"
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
                      data-testid="input-customer-zip"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>

        {/* Fiscal Information for PJ */}
        {customerType === 'pj' && (
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Dados Fiscais</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                        data-testid="input-customer-ie"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="inscricaoMunicipal"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Inscrição Municipal</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="000000000" 
                        {...field}
                        data-testid="input-customer-im"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          <Button 
            type="button" 
            variant="outline" 
            onClick={() => form.reset()}
            data-testid="button-cancel-customer"
          >
            Cancelar
          </Button>
          <Button 
            type="submit" 
            disabled={createCustomerMutation.isPending}
            data-testid="button-submit-customer"
          >
            {createCustomerMutation.isPending ? "Cadastrando..." : "Cadastrar Cliente"}
          </Button>
        </div>
      </form>
    </Form>
  );
}
