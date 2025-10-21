"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Trash2, Save, Search } from "lucide-react"
import Link from "next/link"

interface Customer {
  id: string
  code: string
  name: string
  paymentTerms: number
  creditLimit: number
}

interface Product {
  id: string
  code: string
  name: string
  category: string
  sellingPrice: number
  baseUom: string
}

interface OrderItem {
  id: string
  productId: string
  productCode: string
  productName: string
  category: string
  quantity: number
  unitPrice: number
  totalPrice: number
  moq: number
  uom: string
}

export default function NewSalesOrderPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [customers, setCustomers] = useState<Customer[]>([])
  const [products, setProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [showProductSearch, setShowProductSearch] = useState(false)

  const [orderData, setOrderData] = useState({
    customerId: "",
    orderDate: new Date().toISOString().split('T')[0],
    deliveryDate: "",
    paymentTerms: "30",
    deliveryAddress: "",
    notes: "",
  })

  const [orderItems, setOrderItems] = useState<OrderItem[]>([])

  // Mock data - in real app, this would come from API
  useEffect(() => {
    const mockCustomers: Customer[] = [
      {
        id: "1",
        code: "CUST0001",
        name: "CV Kosmetik Indah",
        paymentTerms: 30,
        creditLimit: 50000000,
      },
      {
        id: "2",
        code: "CUST0002",
        name: "PT Beauty Care Indonesia",
        paymentTerms: 45,
        creditLimit: 100000000,
      },
      {
        id: "3",
        code: "CUST0003",
        name: "Personal Care Store",
        paymentTerms: 30,
        creditLimit: 20000000,
      },
    ]

    const mockProducts: Product[] = [
      {
        id: "1",
        code: "FP001",
        name: "Facial Wash Gentle",
        category: "skincare",
        sellingPrice: 25000,
        baseUom: "ml",
      },
      {
        id: "2",
        code: "FP002",
        name: "Body Lotion Lavender",
        category: "skincare",
        sellingPrice: 35000,
        baseUom: "ml",
      },
      {
        id: "3",
        code: "FP003",
        name: "Hand Cream 50ml",
        category: "skincare",
        sellingPrice: 22000,
        baseUom: "pcs",
      },
    ]

    setCustomers(mockCustomers)
    setProducts(mockProducts)
  }, [])

  const handleCustomerChange = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId)
    if (customer) {
      setSelectedCustomer(customer)
      setOrderData(prev => ({
        ...prev,
        customerId,
        paymentTerms: customer.paymentTerms.toString(),
      }))
    }
  }

  const addOrderItem = (product: Product) => {
    const existingItemIndex = orderItems.findIndex(item => item.productId === product.id)

    if (existingItemIndex >= 0) {
      // Update existing item
      const updatedItems = [...orderItems]
      updatedItems[existingItemIndex].quantity += 1
      updatedItems[existingItemIndex].totalPrice = updatedItems[existingItemIndex].quantity * product.sellingPrice
      setOrderItems(updatedItems)
    } else {
      // Add new item
      const newItem: OrderItem = {
        id: Date.now().toString(),
        productId: product.id,
        productCode: product.code,
        productName: product.name,
        category: product.category,
        quantity: 1,
        unitPrice: product.sellingPrice,
        totalPrice: product.sellingPrice,
        moq: 100, // Default MOQ - in real app, this would come from product MOQ settings
        uom: product.baseUom,
      }
      setOrderItems([...orderItems, newItem])
    }

    setShowProductSearch(false)
    setSearchTerm("")
  }

  const updateOrderItem = (itemId: string, field: keyof OrderItem, value: number) => {
    const updatedItems = orderItems.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value }
        if (field === 'quantity' || field === 'unitPrice') {
          updatedItem.totalPrice = updatedItem.quantity * updatedItem.unitPrice
        }
        return updatedItem
      }
      return item
    })
    setOrderItems(updatedItems)
  }

  const removeOrderItem = (itemId: string) => {
    setOrderItems(orderItems.filter(item => item.id !== itemId))
  }

  const calculateTotals = () => {
    const subtotal = orderItems.reduce((sum, item) => sum + item.totalPrice, 0)
    const taxAmount = subtotal * 0.11 // 11% tax
    const totalAmount = subtotal + taxAmount

    return { subtotal, taxAmount, totalAmount }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (orderItems.length === 0) {
      alert("Please add at least one product to the order")
      return
    }

    setLoading(true)

    try {
      const { subtotal, taxAmount, totalAmount } = calculateTotals()

      const orderPayload = {
        ...orderData,
        items: orderItems,
        subtotal,
        taxAmount,
        totalAmount,
        status: "draft",
      }

      console.log("Creating sales order:", orderPayload)

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Redirect to orders list after success
      router.push("/dashboard/sales/orders")
    } catch (error) {
      console.error("Error creating sales order:", error)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    product.category.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const { subtotal, taxAmount, totalAmount } = calculateTotals()

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/sales/orders">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">New Sales Order</h2>
          <p className="text-muted-foreground">
            Create a new customer order
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6">
          {/* Customer Information */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Information</CardTitle>
              <CardDescription>
                Select the customer for this order
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customer">Customer</Label>
                  <Select value={orderData.customerId} onValueChange={handleCustomerChange}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a customer" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.code} - {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paymentTerms">Payment Terms (days)</Label>
                  <Input
                    id="paymentTerms"
                    type="number"
                    value={orderData.paymentTerms}
                    onChange={(e) => setOrderData(prev => ({ ...prev, paymentTerms: e.target.value }))}
                    disabled={!!selectedCustomer}
                  />
                </div>
              </div>

              {selectedCustomer && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <h4 className="font-medium mb-2">Customer Details</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Code:</span> {selectedCustomer.code}
                    </div>
                    <div>
                      <span className="font-medium">Credit Limit:</span> Rp {selectedCustomer.creditLimit.toLocaleString('id-ID')}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Information */}
          <Card>
            <CardHeader>
              <CardTitle>Order Information</CardTitle>
              <CardDescription>
                Order dates and delivery details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="orderDate">Order Date</Label>
                  <Input
                    id="orderDate"
                    type="date"
                    value={orderData.orderDate}
                    onChange={(e) => setOrderData(prev => ({ ...prev, orderDate: e.target.value }))}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deliveryDate">Expected Delivery Date</Label>
                  <Input
                    id="deliveryDate"
                    type="date"
                    value={orderData.deliveryDate}
                    onChange={(e) => setOrderData(prev => ({ ...prev, deliveryDate: e.target.value }))}
                    required
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="deliveryAddress">Delivery Address</Label>
                <Textarea
                  id="deliveryAddress"
                  placeholder="Enter delivery address (leave blank to use customer's default address)"
                  value={orderData.deliveryAddress}
                  onChange={(e) => setOrderData(prev => ({ ...prev, deliveryAddress: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="notes">Order Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Additional notes for this order"
                  value={orderData.notes}
                  onChange={(e) => setOrderData(prev => ({ ...prev, notes: e.target.value }))}
                />
              </div>
            </CardContent>
          </Card>

          {/* Order Items */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Order Items</CardTitle>
                  <CardDescription>
                    Add products to this order
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowProductSearch(!showProductSearch)}
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add Product
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Product Search */}
              {showProductSearch && (
                <div className="p-4 border rounded-lg space-y-4">
                  <div className="relative">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search products..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>

                  <div className="grid gap-2 max-h-60 overflow-y-auto">
                    {filteredProducts.map((product) => (
                      <div
                        key={product.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 cursor-pointer"
                        onClick={() => addOrderItem(product)}
                      >
                        <div>
                          <div className="font-medium">{product.name}</div>
                          <div className="text-sm text-muted-foreground">
                            {product.code} • {product.category} • Rp {product.sellingPrice.toLocaleString('id-ID')}/{product.baseUom}
                          </div>
                        </div>
                        <Button size="sm" variant="outline">
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Order Items Table */}
              {orderItems.length > 0 && (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Quantity</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {orderItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.productName}</div>
                            <div className="text-sm text-muted-foreground">
                              {item.productCode} • MOQ: {item.moq} {item.uom}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={item.moq}
                            value={item.quantity}
                            onChange={(e) => updateOrderItem(item.id, 'quantity', parseInt(e.target.value) || 0)}
                            className="w-20"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) => updateOrderItem(item.id, 'unitPrice', parseInt(e.target.value) || 0)}
                            className="w-32"
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          Rp {item.totalPrice.toLocaleString('id-ID')}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeOrderItem(item.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}

              {orderItems.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <p>No items added to this order yet.</p>
                  <p>Click "Add Product" to start adding items.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Order Summary */}
          {orderItems.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-medium">Rp {subtotal.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Tax (11%):</span>
                    <span className="font-medium">Rp {taxAmount.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total Amount:</span>
                    <span>Rp {totalAmount.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button variant="outline" type="button" asChild>
              <Link href="/dashboard/sales/orders">Cancel</Link>
            </Button>
            <Button type="submit" disabled={loading || orderItems.length === 0}>
              <Save className="mr-2 h-4 w-4" />
              {loading ? "Creating..." : "Create Order"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}