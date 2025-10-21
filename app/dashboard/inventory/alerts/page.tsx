"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { AlertTriangle, Package, Clock, TrendingUp, RefreshCw, Filter } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface StockAlert {
  id: string
  type: 'low_stock' | 'out_of_stock' | 'expiring' | 'expired'
  materialId: string
  materialCode: string
  materialName: string
  category: string
  currentStock: number
  minStock?: number
  uom: string
  lotNumber?: string
  expiryDate?: string
  daysUntilExpiry?: number
  location?: string
  supplier?: string
  lastPurchaseDate?: string
  avgMonthlyUsage?: number
  priority: 'low' | 'medium' | 'high' | 'critical'
  createdAt: string
}

export default function InventoryAlertsPage() {
  const [alerts, setAlerts] = useState<StockAlert[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedType, setSelectedType] = useState<string>("all")
  const [selectedPriority, setSelectedPriority] = useState<string>("all")

  // Mock data - in real app, this would come from API
  useEffect(() => {
    const mockAlerts: StockAlert[] = [
      {
        id: "1",
        type: "out_of_stock",
        materialId: "5",
        materialCode: "RM005",
        materialName: "Nipasol Methylparaben",
        category: "preservative",
        currentStock: 0,
        minStock: 25,
        uom: "kg",
        location: "Warehouse A",
        supplier: "PT Bahan Baku Kosmetik",
        lastPurchaseDate: "2024-10-15",
        avgMonthlyUsage: 30,
        priority: "critical",
        createdAt: "2024-11-20",
      },
      {
        id: "2",
        type: "low_stock",
        materialId: "2",
        materialCode: "RM002",
        materialName: "Natrium Lauryl Sulfat",
        category: "active",
        currentStock: 85,
        minStock: 50,
        uom: "kg",
        location: "Warehouse A",
        supplier: "PT Bahan Baku Kosmetik",
        lastPurchaseDate: "2024-11-01",
        avgMonthlyUsage: 200,
        priority: "high",
        createdAt: "2024-11-18",
      },
      {
        id: "3",
        type: "expiring",
        materialId: "1",
        materialCode: "RM001",
        materialName: "Gliserin",
        category: "base",
        currentStock: 150,
        uom: "kg",
        lotNumber: "LOT-2024-001",
        expiryDate: "2024-12-15",
        daysUntilExpiry: 25,
        location: "Warehouse A",
        priority: "medium",
        createdAt: "2024-11-20",
      },
      {
        id: "4",
        type: "expired",
        materialId: "3",
        materialCode: "RM003",
        materialName: "Fragrance Lavender",
        category: "fragrance",
        currentStock: 10,
        uom: "l",
        lotNumber: "LOT-2024-002",
        expiryDate: "2024-11-01",
        daysUntilExpiry: -19,
        location: "Warehouse A",
        priority: "high",
        createdAt: "2024-11-02",
      },
      {
        id: "5",
        type: "low_stock",
        materialId: "4",
        materialCode: "RM004",
        materialName: "Parfum Botol 30ml",
        category: "packaging",
        currentStock: 550,
        minStock: 500,
        uom: "pcs",
        location: "Warehouse B",
        supplier: "CV Kemasan Plastik",
        lastPurchaseDate: "2024-11-10",
        avgMonthlyUsage: 1500,
        priority: "low",
        createdAt: "2024-11-19",
      },
    ]

    setTimeout(() => {
      setAlerts(mockAlerts)
      setLoading(false)
    }, 500)
  }, [])

  const filteredAlerts = alerts.filter(alert => {
    const matchesType = selectedType === "all" || alert.type === selectedType
    const matchesPriority = selectedPriority === "all" || alert.priority === selectedPriority
    return matchesType && matchesPriority
  })

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'out_of_stock':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      case 'low_stock':
        return <TrendingUp className="h-4 w-4 text-yellow-500" />
      case 'expiring':
        return <Clock className="h-4 w-4 text-orange-500" />
      case 'expired':
        return <AlertTriangle className="h-4 w-4 text-red-500" />
      default:
        return <Package className="h-4 w-4" />
    }
  }

  const getAlertTypeColor = (type: string) => {
    switch (type) {
      case 'out_of_stock':
        return 'bg-red-100 text-red-800'
      case 'low_stock':
        return 'bg-yellow-100 text-yellow-800'
      case 'expiring':
        return 'bg-orange-100 text-orange-800'
      case 'expired':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800'
      case 'high':
        return 'bg-orange-100 text-orange-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'low':
        return 'bg-blue-100 text-blue-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getAlertDescription = (alert: StockAlert) => {
    switch (alert.type) {
      case 'out_of_stock':
        return `Completely out of stock. Immediate reorder required.`
      case 'low_stock':
        return `Only ${alert.currentStock} ${alert.uom} left (min: ${alert.minStock} ${alert.uom})`
      case 'expiring':
        return `Expires in ${alert.daysUntilExpiry} days`
      case 'expired':
        return `Expired ${Math.abs(alert.daysUntilExpiry || 0)} days ago`
      default:
        return ''
    }
  }

  const getRecommendedAction = (alert: StockAlert) => {
    switch (alert.type) {
      case 'out_of_stock':
        return 'Create urgent purchase order'
      case 'low_stock':
        return `Reorder ${Math.max(alert.minStock! * 2 - alert.currentStock, alert.avgMonthlyUsage || 100)} ${alert.uom}`
      case 'expiring':
        return alert.daysUntilExpiry! < 15 ? 'Use immediately or return' : 'Use within 30 days'
      case 'expired':
        return 'Quarantine and dispose'
      default:
        return 'Review inventory'
    }
  }

  const alertTypes = [
    { value: "all", label: "All Alerts" },
    { value: "out_of_stock", label: "Out of Stock" },
    { value: "low_stock", label: "Low Stock" },
    { value: "expiring", label: "Expiring Soon" },
    { value: "expired", label: "Expired" },
  ]

  const priorityLevels = [
    { value: "all", label: "All Priorities" },
    { value: "critical", label: "Critical" },
    { value: "high", label: "High" },
    { value: "medium", label: "Medium" },
    { value: "low", label: "Low" },
  ]

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Inventory Alerts</h2>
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
        <h2 className="text-3xl font-bold tracking-tight">Inventory Alerts</h2>
        <div className="flex items-center space-x-2">
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
          >
            {alertTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
          >
            {priorityLevels.map(priority => (
              <option key={priority.value} value={priority.value}>
                {priority.label}
              </option>
            ))}
          </select>
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {alerts.filter(a => a.priority === 'critical').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Immediate attention required
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Out of Stock</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {alerts.filter(a => a.type === 'out_of_stock').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Items need immediate ordering
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <Clock className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {alerts.filter(a => a.type === 'expiring').length}
            </div>
            <p className="text-xs text-muted-foreground">
              Within 30 days
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{alerts.length}</div>
            <p className="text-xs text-muted-foreground">
              Active inventory alerts
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Alerts</CardTitle>
          <CardDescription>
            Inventory issues that require attention
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Material</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Recommended Action</TableHead>
                <TableHead>Created</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAlerts.map((alert) => (
                <TableRow key={alert.id}>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      {getAlertIcon(alert.type)}
                      <Badge className={getAlertTypeColor(alert.type)}>
                        {alert.type.replace('_', ' ')}
                      </Badge>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{alert.materialName}</div>
                      <div className="text-sm text-muted-foreground">
                        {alert.materialCode} • {alert.category}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>{getAlertDescription(alert)}</div>
                      {alert.lotNumber && (
                        <div className="text-muted-foreground">Lot: {alert.lotNumber}</div>
                      )}
                      {alert.currentStock > 0 && (
                        <div className="text-muted-foreground">
                          Stock: {alert.currentStock} {alert.uom}
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getPriorityColor(alert.priority)}>
                      {alert.priority}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm">
                    {alert.location}
                    {alert.supplier && (
                      <div className="text-muted-foreground">{alert.supplier}</div>
                    )}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="font-medium text-blue-600">
                      {getRecommendedAction(alert)}
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">
                    {new Date(alert.createdAt).toLocaleDateString('id-ID')}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <Filter className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                        {alert.type === 'out_of_stock' || alert.type === 'low_stock' ? (
                          <DropdownMenuItem>
                            Create Purchase Order
                          </DropdownMenuItem>
                        ) : null}
                        {alert.type === 'expiring' ? (
                          <DropdownMenuItem>
                            Reserve for Production
                          </DropdownMenuItem>
                        ) : null}
                        {alert.type === 'expired' ? (
                          <DropdownMenuItem>
                            Quarantine Lot
                          </DropdownMenuItem>
                        ) : null}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          View Material Details
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          View Stock History
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          Dismiss Alert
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