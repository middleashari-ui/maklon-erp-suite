"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Plus, Search, Edit, Trash2, Package, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface Product {
  id: string
  code: string
  name: string
  category: string
}

interface Customer {
  id: string
  code: string
  name: string
  type: string
}

interface MOQ {
  id: string
  productId: string
  productName: string
  productCode: string
  customerId?: string
  customerName?: string
  customerCode?: string
  minQuantity: number
  uom: string
  effectiveDate: string
  expiryDate?: string
  isActive: boolean
  isCustomerSpecific: boolean
}

export default function MOQPage() {
  const [moqs, setMOQs] = useState<MOQ[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [customers, setCustomers] = useState<Customer[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [showAddDialog, setShowAddDialog] = useState(false)
  const [editingMOQ, setEditingMOQ] = useState<MOQ | null>(null)

  const [formData, setFormData] = useState({
    productId: "",
    customerId: "", // empty for default MOQ
    minQuantity: "",
    uom: "pcs",
    effectiveDate: new Date().toISOString().split('T')[0],
    expiryDate: "",
    isActive: true,
  })

  // Mock data - in real app, this would come from API
  useEffect(() => {
    const mockProducts: Product[] = [
      {
        id: "1",
        code: "FP001",
        name: "Facial Wash Gentle",
        category: "skincare",
      },
      {
        id: "2",
        code: "FP002",
        name: "Body Lotion Lavender",
        category: "skincare",
      },
      {
        id: "3",
        code: "FP003",
        name: "Hand Cream 50ml",
        category: "skincare",
      },
    ]

    const mockCustomers: Customer[] = [
      {
        id: "1",
        code: "CUST0001",
        name: "CV Kosmetik Indah",
        type: "distributor",
      },
      {
        id: "2",
        code: "CUST0002",
        name: "PT Beauty Care Indonesia",
        type: "wholesale",
      },
      {
        id: "3",
        code: "CUST0003",
        name: "Personal Care Store",
        type: "retail",
      },
    ]

    const mockMOQs: MOQ[] = [
      {
        id: "1",
        productId: "1",
        productName: "Facial Wash Gentle",
        productCode: "FP001",
        minQuantity: 1000,
        uom: "ml",
        effectiveDate: "2024-01-01",
        isActive: true,
        isCustomerSpecific: false,
      },
      {
        id: "2",
        productId: "2",
        productName: "Body Lotion Lavender",
        productCode: "FP002",
        minQuantity: 500,
        uom: "ml",
        effectiveDate: "2024-01-01",
        isActive: true,
        isCustomerSpecific: false,
      },
      {
        id: "3",
        productId: "1",
        productName: "Facial Wash Gentle",
        productCode: "FP001",
        customerId: "1",
        customerName: "CV Kosmetik Indah",
        customerCode: "CUST0001",
        minQuantity: 5000,
        uom: "ml",
        effectiveDate: "2024-01-01",
        isActive: true,
        isCustomerSpecific: true,
      },
      {
        id: "4",
        productId: "3",
        productName: "Hand Cream 50ml",
        productCode: "FP003",
        minQuantity: 100,
        uom: "pcs",
        effectiveDate: "2024-01-01",
        isActive: true,
        isCustomerSpecific: false,
      },
    ]

    setTimeout(() => {
      setProducts(mockProducts)
      setCustomers(mockCustomers)
      setMOQs(mockMOQs)
      setLoading(false)
    }, 500)
  }, [])

  const filteredMOQs = moqs.filter(moq =>
    moq.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    moq.productCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
    moq.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    moq.customerCode?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const resetForm = () => {
    setFormData({
      productId: "",
      customerId: "",
      minQuantity: "",
      uom: "pcs",
      effectiveDate: new Date().toISOString().split('T')[0],
      expiryDate: "",
      isActive: true,
    })
    setEditingMOQ(null)
  }

  const handleEdit = (moq: MOQ) => {
    setEditingMOQ(moq)
    setFormData({
      productId: moq.productId,
      customerId: moq.customerId || "",
      minQuantity: moq.minQuantity.toString(),
      uom: moq.uom,
      effectiveDate: moq.effectiveDate,
      expiryDate: moq.expiryDate || "",
      isActive: moq.isActive,
    })
    setShowAddDialog(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (editingMOQ) {
      // Update existing MOQ
      const updatedMOQs = moqs.map(moq =>
        moq.id === editingMOQ.id
          ? {
              ...moq,
              productId: formData.productId,
              customerId: formData.customerId || undefined,
              minQuantity: parseFloat(formData.minQuantity),
              uom: formData.uom,
              effectiveDate: formData.effectiveDate,
              expiryDate: formData.expiryDate || undefined,
              isActive: formData.isActive,
              isCustomerSpecific: !!formData.customerId,
              productName: products.find(p => p.id === formData.productId)?.name || "",
              productCode: products.find(p => p.id === formData.productId)?.code || "",
              customerName: formData.customerId ? customers.find(c => c.id === formData.customerId)?.name : undefined,
              customerCode: formData.customerId ? customers.find(c => c.id === formData.customerId)?.code : undefined,
            }
          : moq
      )
      setMOQs(updatedMOQs)
    } else {
      // Add new MOQ
      const newMOQ: MOQ = {
        id: Date.now().toString(),
        productId: formData.productId,
        productName: products.find(p => p.id === formData.productId)?.name || "",
        productCode: products.find(p => p.id === formData.productId)?.code || "",
        customerId: formData.customerId || undefined,
        customerName: formData.customerId ? customers.find(c => c.id === formData.customerId)?.name : undefined,
        customerCode: formData.customerId ? customers.find(c => c.id === formData.customerId)?.code : undefined,
        minQuantity: parseFloat(formData.minQuantity),
        uom: formData.uom,
        effectiveDate: formData.effectiveDate,
        expiryDate: formData.expiryDate || undefined,
        isActive: formData.isActive,
        isCustomerSpecific: !!formData.customerId,
      }
      setMOQs([...moqs, newMOQ])
    }

    setShowAddDialog(false)
    resetForm()
  }

  const handleDelete = (moqId: string) => {
    if (confirm("Are you sure you want to delete this MOQ?")) {
      setMOQs(moqs.filter(moq => moq.id !== moqId))
    }
  }

  const selectedProduct = products.find(p => p.id === formData.productId)
  const isCustomerSpecific = !!formData.customerId

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">MOQ Configuration</h2>
        </div>
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-4">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">MOQ Configuration</h2>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search MOQs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-[300px]"
            />
          </div>
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                New MOQ
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
              <DialogHeader>
                <DialogTitle>
                  {editingMOQ ? "Edit MOQ" : "Add New MOQ"}
                </DialogTitle>
                <DialogDescription>
                  {editingMOQ ? "Update the minimum order quantity settings." : "Configure minimum order quantity for products."}
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="product" className="text-right">
                      Product
                    </Label>
                    <Select
                      value={formData.productId}
                      onValueChange={(value) => handleInputChange("productId", value)}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Select product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((product) => (
                          <SelectItem key={product.id} value={product.id}>
                            {product.code} - {product.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="customer" className="text-right">
                      Customer
                    </Label>
                    <Select
                      value={formData.customerId}
                      onValueChange={(value) => handleInputChange("customerId", value)}
                    >
                      <SelectTrigger className="col-span-3">
                        <SelectValue placeholder="Default (all customers)" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Default (all customers)</SelectItem>
                        {customers.map((customer) => (
                          <SelectItem key={customer.id} value={customer.id}>
                            {customer.code} - {customer.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {selectedProduct && (
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label className="text-right">Base UOM</Label>
                      <div className="col-span-3 text-sm text-muted-foreground">
                        {selectedProduct.baseUom || "pcs"}
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="minQuantity" className="text-right">
                      Min Quantity
                    </Label>
                    <Input
                      id="minQuantity"
                      type="number"
                      step="0.001"
                      value={formData.minQuantity}
                      onChange={(e) => handleInputChange("minQuantity", e.target.value)}
                      className="col-span-3"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="effectiveDate" className="text-right">
                      Effective Date
                    </Label>
                    <Input
                      id="effectiveDate"
                      type="date"
                      value={formData.effectiveDate}
                      onChange={(e) => handleInputChange("effectiveDate", e.target.value)}
                      className="col-span-3"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="expiryDate" className="text-right">
                      Expiry Date
                    </Label>
                    <Input
                      id="expiryDate"
                      type="date"
                      value={formData.expiryDate}
                      onChange={(e) => handleInputChange("expiryDate", e.target.value)}
                      className="col-span-3"
                    />
                  </div>

                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="isActive" className="text-right">
                      Active
                    </Label>
                    <div className="col-span-3 flex items-center space-x-2">
                      <Switch
                        id="isActive"
                        checked={formData.isActive}
                        onCheckedChange={(checked) => handleInputChange("isActive", checked)}
                      />
                      <Label htmlFor="isActive" className="text-sm">
                        {formData.isActive ? "MOQ is active" : "MOQ is inactive"}
                      </Label>
                    </div>
                  </div>
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowAddDialog(false)
                      resetForm()
                    }}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">
                    {editingMOQ ? "Update MOQ" : "Add MOQ"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total MOQs</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{moqs.length}</div>
            <p className="text-xs text-muted-foreground">
              Configured MOQs
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Default MOQs</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {moqs.filter(m => !m.isCustomerSpecific).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Apply to all customers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Customer Specific</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {moqs.filter(m => m.isCustomerSpecific).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Specific to customers
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {moqs.filter(m => m.isActive).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Currently active
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>MOQ Configuration</CardTitle>
          <CardDescription>
            Manage minimum order quantities for products
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Min Quantity</TableHead>
                <TableHead>Effective Period</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Type</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMOQs.map((moq) => (
                <TableRow key={moq.id}>
                  <TableCell>
                    <div>
                      <div className="font-medium">{moq.productName}</div>
                      <div className="text-sm text-muted-foreground">{moq.productCode}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {moq.customerName ? (
                      <div>
                        <div className="font-medium">{moq.customerName}</div>
                        <div className="text-sm text-muted-foreground">{moq.customerCode}</div>
                      </div>
                    ) : (
                      <Badge variant="outline">Default</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="font-medium">
                      {moq.minQuantity.toLocaleString('id-ID')} {moq.uom}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>From: {new Date(moq.effectiveDate).toLocaleDateString('id-ID')}</div>
                      {moq.expiryDate && (
                        <div>Until: {new Date(moq.expiryDate).toLocaleDateString('id-ID')}</div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant={moq.isActive ? "default" : "secondary"}>
                      {moq.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant={moq.isCustomerSpecific ? "default" : "secondary"}>
                      {moq.isCustomerSpecific ? "Customer Specific" : "Default"}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleEdit(moq)}>
                          <Edit className="mr-2 h-4 w-4" />
                          Edit MOQ
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => handleDelete(moq.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete MOQ
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}