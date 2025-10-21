"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Progress } from "@/components/ui/progress"
import { Plus, Search, Edit, Eye, AlertTriangle, Package, MoreHorizontal } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import Link from "next/link"

interface RawMaterial {
  id: string
  code: string
  name: string
  description: string
  category: string
  baseUom: string
  currentStock: number
  minStock: number
  maxStock: number
  averageCost: number
  lastPurchaseCost: number
  shelfLifeMonths: number
  storageCondition: string
  isActive: boolean
  lowStock: boolean
  stockPercentage: number
}

export default function RawMaterialsPage() {
  const [materials, setMaterials] = useState<RawMaterial[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  // Mock data - in real app, this would come from API
  useEffect(() => {
    const mockMaterials: RawMaterial[] = [
      {
        id: "1",
        code: "RM001",
        name: "Gliserin",
        description: "Glycerin USP grade for cosmetic formulations",
        category: "base",
        baseUom: "kg",
        currentStock: 450,
        minStock: 100,
        maxStock: 2000,
        averageCost: 15200,
        lastPurchaseCost: 15500,
        shelfLifeMonths: 36,
        storageCondition: "Cool, dry place away from light",
        isActive: true,
        lowStock: false,
        stockPercentage: 22.5,
      },
      {
        id: "2",
        code: "RM002",
        name: "Natrium Lauryl Sulfat",
        description: "Sodium Lauryl Sulfate surfactant",
        category: "active",
        baseUom: "kg",
        currentStock: 85,
        minStock: 50,
        maxStock: 1000,
        averageCost: 24800,
        lastPurchaseCost: 24500,
        shelfLifeMonths: 24,
        storageCondition: "Room temperature, dry",
        isActive: true,
        lowStock: true,
        stockPercentage: 8.9,
      },
      {
        id: "3",
        code: "RM003",
        name: "Fragrance Lavender",
        description: "Lavender essential oil fragrance",
        category: "fragrance",
        baseUom: "l",
        currentStock: 48,
        minStock: 20,
        maxStock: 200,
        averageCost: 148000,
        lastPurchaseCost: 152000,
        shelfLifeMonths: 48,
        storageCondition: "Cool, dark place",
        isActive: true,
        lowStock: false,
        stockPercentage: 26.7,
      },
      {
        id: "4",
        code: "RM004",
        name: "Parfum Botol 30ml",
        description: "Empty 30ml perfume bottle with pump",
        category: "packaging",
        baseUom: "pcs",
        currentStock: 1850,
        minStock: 500,
        maxStock: 10000,
        averageCost: 2450,
        lastPurchaseCost: 2400,
        shelfLifeMonths: 60,
        storageCondition: "Clean, dry storage",
        isActive: true,
        lowStock: false,
        stockPercentage: 15.6,
      },
      {
        id: "5",
        code: "RM005",
        name: "Nipasol Methylparaben",
        description: "Methylparaben preservative",
        category: "preservative",
        baseUom: "kg",
        currentStock: 15,
        minStock: 25,
        maxStock: 300,
        averageCost: 86000,
        lastPurchaseCost: 87000,
        shelfLifeMonths: 60,
        storageCondition: "Cool, dry place",
        isActive: true,
        lowStock: true,
        stockPercentage: 5.3,
      },
    ]

    setTimeout(() => {
      setMaterials(mockMaterials)
      setLoading(false)
    }, 500)
  }, [])

  const filteredMaterials = materials.filter(material => {
    const matchesSearch =
      material.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      material.category.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory = categoryFilter === "all" || material.category === categoryFilter
    const matchesStatus = statusFilter === "all" ||
      (statusFilter === "low" && material.lowStock) ||
      (statusFilter === "critical" && material.currentStock === 0) ||
      (statusFilter === "active" && material.isActive && !material.lowStock)

    return matchesSearch && matchesCategory && matchesStatus
  })

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount)
  }

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'active':
        return 'bg-blue-100 text-blue-800'
      case 'base':
        return 'bg-green-100 text-green-800'
      case 'additive':
        return 'bg-purple-100 text-purple-800'
      case 'preservative':
        return 'bg-yellow-100 text-yellow-800'
      case 'fragrance':
        return 'bg-pink-100 text-pink-800'
      case 'color':
        return 'bg-indigo-100 text-indigo-800'
      case 'packaging':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStockStatusColor = (material: RawMaterial) => {
    if (material.currentStock === 0) return 'text-red-600'
    if (material.lowStock) return 'text-yellow-600'
    return 'text-green-600'
  }

  const getStockProgressColor = (material: RawMaterial) => {
    if (material.stockPercentage <= 10) return 'bg-red-500'
    if (material.stockPercentage <= 30) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const categories = ["all", "active", "base", "additive", "preservative", "fragrance", "color", "packaging"]
  const statusOptions = ["all", "active", "low", "critical"]

  if (loading) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-bold tracking-tight">Raw Materials</h2>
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
        <h2 className="text-3xl font-bold tracking-tight">Raw Materials</h2>
        <div className="flex items-center space-x-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search materials..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 w-[300px]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === "all" ? "All Categories" : category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md bg-white text-sm"
          >
            {statusOptions.map(status => (
              <option key={status} value={status}>
                {status === "all" ? "All Status" : status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
          <Button asChild>
            <Link href="/dashboard/inventory/materials/new">
              <Plus className="mr-2 h-4 w-4" />
              New Material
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
            <div className="text-2xl font-bold">{materials.length}</div>
            <p className="text-xs text-muted-foreground">
              Active materials
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {materials.filter(m => m.lowStock).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Need reordering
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
              {materials.filter(m => m.currentStock === 0).length}
            </div>
            <p className="text-xs text-muted-foreground">
              Critical shortage
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(
                materials.reduce((sum, m) => sum + (m.currentStock * m.averageCost), 0)
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Inventory value
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Raw Materials Inventory</CardTitle>
          <CardDescription>
            Manage your raw material stock levels and specifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material Code</TableHead>
                <TableHead>Name & Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Stock Level</TableHead>
                <TableHead>Unit Cost</TableHead>
                <TableHead>Total Value</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMaterials.map((material) => (
                <TableRow key={material.id}>
                  <TableCell className="font-medium">{material.code}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{material.name}</div>
                      <div className="text-sm text-muted-foreground">{material.description}</div>
                      <div className="text-xs text-muted-foreground">
                        {material.baseUom} • Shelf life: {material.shelfLifeMonths} months
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge className={getCategoryColor(material.category)}>
                      {material.category}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className={getStockStatusColor(material)}>
                          {material.currentStock.toLocaleString('id-ID')} {material.baseUom}
                        </span>
                        <span className="text-muted-foreground">
                          Min: {material.minStock.toLocaleString('id-ID')}
                        </span>
                      </div>
                      <Progress
                        value={Math.min(material.stockPercentage, 100)}
                        className="h-2"
                      />
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="text-sm">
                      <div>Avg: {formatCurrency(material.averageCost)}</div>
                      <div className="text-muted-foreground">
                        Last: {formatCurrency(material.lastPurchaseCost)}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium">
                    {formatCurrency(material.currentStock * material.averageCost)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={material.currentStock === 0 ? "destructive" :
                              material.lowStock ? "secondary" : "default"}
                    >
                      {material.currentStock === 0 ? "Out of Stock" :
                       material.lowStock ? "Low Stock" : "In Stock"}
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
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/inventory/materials/${material.id}`}>
                            <Eye className="mr-2 h-4 w-4" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href={`/dashboard/inventory/materials/${material.id}/edit`}>
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Material
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem>
                          View Stock History
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          Create Purchase Order
                        </DropdownMenuItem>
                        <DropdownMenuItem>
                          Adjust Stock
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-red-600">
                          Deactivate Material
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