import PageHeader from "@/components/ui/page-header";
import ProductsTable, { Product } from "@/components/products-table";
import ActionButton from "@/components/ui/action-button";

export default async function Page() {
  const products: Product[] = [
    {
      id: "p1",
      name: "Susan Williams",
      product: "Medicine Two",
      category: "Category Three",
      qty: 1,
      price: "$ 152.00",
      expiry: "Apr 22, 2015 12:00 AM",
    },
    {
      id: "p2",
      name: "Julia Green",
      product: "Pain Relief",
      category: "Analgesic",
      qty: 3,
      price: "$ 89.00",
      expiry: "Jan 12, 2026 12:00 AM",
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Products"
        subtitle="Manage your product catalog"
        right={<ActionButton label="Add Product" event="app:create-product" />}
      />
      <ProductsTable products={products} />
    </div>
  );
}
