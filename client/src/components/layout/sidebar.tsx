import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";
import { 
  BarChart3, 
  Package, 
  Warehouse, 
  Users, 
  Truck, 
  ShoppingCart, 
  ScanBarcode, 
  FileText,
  Wine
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: BarChart3 },
  { name: "Produtos", href: "/products", icon: Package },
  { name: "Estoque", href: "/inventory", icon: Warehouse },
  { name: "Clientes", href: "/customers", icon: Users },
  { name: "Fornecedores", href: "/suppliers", icon: Truck },
  { name: "Pedidos", href: "/orders", icon: ShoppingCart },
  { name: "PDV", href: "/pos", icon: ScanBarcode },
  { name: "Relatórios", href: "/reports", icon: FileText },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-card border-r border-border flex-shrink-0">
      <div className="p-6 border-b border-border">
        <h1 className="text-xl font-bold text-foreground font-serif flex items-center">
          <Wine className="text-primary mr-2" size={24} />
          Gestão Bebidas
        </h1>
      </div>
      
      <nav className="p-4 space-y-2">
        {navigation.map((item) => {
          const isActive = location === item.href || (item.href === "/dashboard" && location === "/");
          return (
            <Link
              key={item.name}
              href={item.href}
              data-testid={`nav-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
            >
              <a
                className={cn(
                  "flex items-center px-4 py-3 rounded-lg transition-colors",
                  isActive
                    ? "text-foreground bg-primary/10 border border-primary/20"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}
              >
                <item.icon className="w-5 h-5 mr-3" />
                {item.name}
              </a>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
