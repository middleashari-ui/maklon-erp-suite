"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ArrowLeft, Plus, Search, Package, Check, AlertCircle } from "lucide-react"
import Link from "next/link"

interface PurchaseOrder {
  id: string
  orderNumber: string
  supplierName: string
  supplierCode: string
  orderDate: string
  status: string
  items: POItem[]
}

interface POItem {
  id: string
  rawMaterialId: string
  rawMaterialName: string
  rawMaterialCode: string
  quantity: number
  uom: string
  unitPrice: number
  expectedDeliveryDate?: string
}

interface ReceiptItem {
  poItemId: string
  rawMaterialId: string
  rawMaterialName: string
  rawMaterialCode: string
  orderedQuantity: number
  receivedQuantity: number
  uom: string
  unitCost: number
  lotNumber: string
  manufactureDate?: string
  expiryDate?: string
  location: string
  notes: string
}

export default function GoodsReceiptPage() {
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([])
  const [selectedPO, setSelectedPO] = useState<PurchaseOrder | null>(null)
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [currentDate] = useState(new Date().toISOString().split('T')[0])
  const [selectedLocation, setSelectedLocation] = useState("Warehouse A")

  // Mock data - in real app, this would come from API
  useEffect(() => {
    const mockPOs: PurchaseOrder[] = [
      {
        id: "1",
        orderNumber: "PO-2024-10001",
        supplierName: "PT Bahan Baku Kosmetik",
        supplierCode: "SUP0001",
        orderDate: "2024-11-15",
        status: "confirmed",
        items: [
          {
            id: "1",
            rawMaterialId: "1",
            rawMaterialName: "Gliserin",
            rawMaterialCode: "RM001",
            quantity: 100,
            uom: "kg",
            unitPrice: 15500,
            expectedDeliveryDate: "2024-11-25",
          },
          {
            id: "2",
            rawMaterialId: "2",
            rawMaterialName: "Natrium Lauryl Sulfat",
            rawMaterialCode: "RM002",
            quantity: 50,
            uom: "kg",
            unitPrice: 24500,
            expectedDeliveryDate: "2024-11-25",
          },
          {
            id: "3",
            rawMaterialId: "5",
            rawMaterialName: "Nipasol Methylparaben",
            rawMaterialCode: "RM005",
            quantity: 20,
            uom: "kg",
            unitPrice: 87000,
            expectedDeliveryDate: "2024-11-25",
          },
        ],
      },
      {
        id: "2",
        orderNumber: "PO-2024-10002",
        supplierName: "CV Kemasan Plastik",
        supplierCode: "SUP0002",
        orderDate: "2024-11-18",
        status: "shipped",
        items: [
          {
            id: "4",
            rawMaterialId: "4",
            rawMaterialName: "Parfum Botol 30ml",
            rawMaterialCode: "RM004",
            quantity: 2000,
            uom: "pcs",
            unitPrice: 2400,
            expectedDeliveryDate: "2024-11-28",
          },
        ],
      },
    ]

    setTimeout(() => {
      setPurchaseOrders(mockPOs)
      setLoading(false)
    }, 500)
  }, [])

  const filteredPOs = purchaseOrders.filter(po =>
    po.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.supplierName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    po.supplierCode.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'draft':
        return 'bg-gray-100 text-gray-800'
      case 'confirmed':
        return 'bg-blue-100 text-blue-800'
      case 'shipped':
        return 'bg-purple-100 text-purple-800'
      case 'delivered':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const handlePOSelect = (po: PurchaseOrder) => {
    setSelectedPO(po)
    const initialReceiptItems: ReceiptItem[] = po.items.map(item => ({
      poItemId: item.id,
      rawMaterialId: item.rawMaterialId,
      rawMaterialName: item.rawMaterialName,
      rawMaterialCode: item.rawMaterialCode,
      orderedQuantity: item.quantity,
      receivedQuantity: 0,
      uom: item.uom,
      unitCost: item.unitPrice,
      lotNumber: "",
      manufactureDate: currentDate,
      expiryDate: "",
      location: selectedLocation,
      notes: "",
    }))
    setReceiptItems(initialReceiptItems)
  }

  const updateReceiptItem = (index: number, field: keyof ReceiptItem, value: string | number) => {
    const updatedItems = [...receiptItems]
    updatedItems[index] = {
      ...updatedItems[index],
      [field]: value
    }
    setReceiptItems(updatedItems)
  }

  const generateLotNumber = (rawMaterialCode: string) => {
    const date = new Date()
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '')
    const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
    return `${rawMaterialCode}-${dateStr}-${random}`
  }

  const autoGenerateLotNumber = (index: number) => {
    const item = receiptItems[index]
    const lotNumber = generateLotNumber(item.rawMaterialCode)
    updateReceiptItem(index, 'lotNumber', lotNumber)
  }

  const calculateTotals = () => {
    const totalItems = receiptItems.reduce((sum, item) => sum + item.receivedQuantity, 0)
    const totalValue = receiptItems.reduce((sum, item) => sum + (item.receivedQuantity * item.unitCost), 0)
    return { totalItems, totalValue }
  }

  const handleSubmitReceipt = async () => {
    if (!selectedPO || receiptItems.some(item => item.receivedQuantity === 0)) {
      alert("Please select a purchase order and enter received quantities for all items")
      return
    }

    const { totalItems, totalValue } = calculateTotals()

    const receiptData = {
      purchaseOrderId: selectedPO.id,
      receiptDate: currentDate,
      location: selectedLocation,
      items: receiptItems,
      totalItems,
      totalValue,
    }

    console.log("Processing goods receipt:", receiptData)

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))

    alert(`Goods receipt processed successfully!\n\nTotal Items: ${totalItems}\nTotal Value: Rp ${totalValue.toLocaleString('id-ID')}`)

    // Reset form
    setSelectedPO(null)
    setReceiptItems([])
  }

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" asChild>
            <Link href="/dashboard/inventory">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <h2 className="text-3xl font-bold tracking-tight">Goods Receipt</h2>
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
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild>
          <Link href="/dashboard/inventory">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Goods Receipt</h2>
          <p className="text-muted-foreground">
            Receive materials from purchase orders with batch tracking
          </p>
        </div>
      </div>

      {!selectedPO ? (
        <Card>
          <CardHeader>
            <CardTitle>Select Purchase Order</CardTitle>
            <CardDescription>
              Choose a purchase order to receive goods from
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search purchase orders..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8"
              />
            </div>

            <div className="space-y-3">
              {filteredPOs.map((po) => (
                <div
                  key={po.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 cursor-pointer"
                  onClick={() => handlePOSelect(po)}
                >
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium">{po.orderNumber}</h4>
                      <Badge className={getStatusColor(po.status)}>
                        {po.status}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {po.supplierName} • {po.supplierCode}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Order Date: {new Date(po.orderDate).toLocaleDateString('id-ID')} •
                      Items: {po.items.length}
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Select
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Receiving: {selectedPO.orderNumber}</CardTitle>
                  <CardDescription>
                    {selectedPO.supplierName} • {selectedPO.supplierCode}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedPO(null)
                    setReceiptItems([])
                  }}
                >
                  Change PO
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="receiptDate">Receipt Date</Label>
                  <Input
                    id="receiptDate"
                    type="date"
                    value={currentDate}
                    readOnly
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Storage Location</Label>
                  <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Warehouse A">Warehouse A</SelectItem>
                      <SelectItem value="Warehouse B">Warehouse B</SelectItem>
                      <SelectItem value="Cold Storage">Cold Storage</SelectItem>
                      <SelectItem value="Quarantine">Quarantine</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Receipt Info</Label>
                  <div className="text-sm text-muted-foreground p-2 border rounded">
                    Items: {receiptItems.length}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Items to Receive</CardTitle>
              <CardDescription>
                Enter received quantities and batch information for each item
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Material</TableHead>
                    <TableHead>Ordered</TableHead>
                    <TableHead>Received</TableHead>
                    <TableHead>Lot Number</TableHead>
                    <TableHead>Manufacture Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Location</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Total Value</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {receiptItems.map((item, index) => (
                    <TableRow key={index}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.rawMaterialName}</div>
                          <div className="text-sm text-muted-foreground">{item.rawMaterialCode}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {item.orderedQuantity} {item.uom}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="number"
                          min="0"
                          max={item.orderedQuantity}
                          value={item.receivedQuantity}
                          onChange={(e) => updateReceiptItem(index, 'receivedQuantity', parseFloat(e.target.value) || 0)}
                          className="w-20"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Input
                            value={item.lotNumber}
                            onChange={(e) => updateReceiptItem(index, 'lotNumber', e.target.value)}
                            placeholder="Auto-generated"
                            className="w-32"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => autoGenerateLotNumber(index)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          value={item.manufactureDate}
                          onChange={(e) => updateReceiptItem(index, 'manufactureDate', e.target.value)}
                          className="w-36"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          type="date"
                          value={item.expiryDate}
                          onChange={(e) => updateReceiptItem(index, 'expiryDate', e.target.value)}
                          className="w-36"
                        />
                      </TableCell>
                      <TableCell>
                        <Input
                          value={item.location}
                          onChange={(e) => updateReceiptItem(index, 'location', e.target.value)}
                          className="w-28"
                        />
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">
                          Rp {item.unitCost.toLocaleString('id-ID')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm font-medium">
                          Rp {(item.receivedQuantity * item.unitCost).toLocaleString('id-ID')}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Receipt Summary</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Total Items Received:</span>
                  <span className="font-medium">{calculateTotals().totalItems}</span>
                </div>
                <div className="flex justify-between">
                  <span>Total Value:</span>
                  <span className="font-medium">
                    Rp {calculateTotals().totalValue.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedPO(null)
                setReceiptItems([])
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSubmitReceipt}>
              <Check className="mr-2 h-4 w-4" />
              Process Receipt
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}