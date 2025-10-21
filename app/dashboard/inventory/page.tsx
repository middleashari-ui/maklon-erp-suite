import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Package, Plus, AlertTriangle, TrendingUp, Box, Truck } from "lucide-react"
import Link from "next/link"

export default function InventoryPage() {
  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Inventory Management</h2>
        <div className="flex items-center space-x-2">
          <Button asChild>
            <Link href="/dashboard/inventory/purchase-orders/new">
              <Plus className="mr-2 h-4 w-4" />
              New Purchase Order
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/inventory/goods-receipt">
              <Package className="mr-2 h-4 w-4" />
              Goods Receipt
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Materials</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">47</div>
            <p className="text-xs text-muted-foreground">
              +2 from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">8</div>
            <p className="text-xs text-muted-foreground">
              Items need reordering
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">3</div>
            <p className="text-xs text-muted-foreground">
              Within 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending POs</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">
              Awaiting delivery
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Inventory Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { name: "Gliserin", code: "RM001", stock: 450, min: 100, status: "adequate" },
                { name: "Natrium Lauryl Sulfat", code: "RM002", stock: 85, min: 50, status: "low" },
                { name: "Fragrance Lavender", code: "RM003", stock: 48, min: 20, status: "adequate" },
                { name: "Parfum Botol 30ml", code: "RM004", stock: 1850, min: 500, status: "adequate" },
                { name: "Nipasol Methylparaben", code: "RM005", stock: 15, min: 25, status: "critical" },
              ].map((item, index) => (
                <div key={index} className="flex items-center space-x-4 rounded-md border p-4">
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {item.name}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {item.code} • Stock: {item.stock} • Min: {item.min}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="text-right">
                      <p className={`text-sm font-medium ${
                        item.status === 'critical' ? 'text-red-600' :
                        item.status === 'low' ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {item.status === 'critical' ? 'Critical' :
                         item.status === 'low' ? 'Low Stock' : 'Adequate'}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.stock < item.min ? `Need ${item.min - item.stock} more` : 'OK'}
                      </p>
                    </div>
                    <Button variant="outline" size="sm">Reorder</Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common inventory tasks
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/inventory/materials">
                <Package className="mr-2 h-4 w-4" />
                Raw Materials
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/inventory/suppliers">
                <Box className="mr-2 h-4 w-4" />
                Suppliers
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/inventory/purchase-orders">
                <Truck className="mr-2 h-4 w-4" />
                Purchase Orders
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/inventory/stock-movements">
                <TrendingUp className="mr-2 h-4 w-4" />
                Stock Movements
              </Link>
            </Button>
            <Button variant="outline" className="w-full justify-start" asChild>
              <Link href="/dashboard/inventory/reports">
                <Package className="mr-2 h-4 w-4" />
                Inventory Reports
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}